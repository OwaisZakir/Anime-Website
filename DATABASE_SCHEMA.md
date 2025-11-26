# 🗄️ Database Schema Documentation

Complete database schema for AnimeStream with tables, relationships, and security policies.

## 📊 Tables Overview

### Core Tables
1. **profiles** - User profile information
2. **user_roles** - Role-based access control
3. **watchlist** - User watchlists
4. **favorites** - User favorites

### Enums
- **app_role** - User role types: `super_admin`, `admin`, `user`, `guest`

---

## 📋 Table Schemas

### profiles

Stores user profile information linked to authentication.

```sql
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Columns:**
- `id`: UUID (Primary Key, Foreign Key to auth.users)
- `name`: User's display name
- `email`: User's email address
- `avatar_url`: URL to user's avatar image (optional)
- `created_at`: Account creation timestamp
- `updated_at`: Last profile update timestamp

**Indexes:**
- Primary Key on `id`

**Triggers:**
- `update_profiles_updated_at`: Auto-updates `updated_at` on row modification

---

### user_roles

Implements role-based access control with support for multiple roles per user.

```sql
CREATE TYPE public.app_role AS ENUM (
  'super_admin', 
  'admin', 
  'user', 
  'guest'
);

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, role)
);
```

**Columns:**
- `id`: UUID (Primary Key)
- `user_id`: Reference to user in auth.users
- `role`: User's role (enum type)
- `created_at`: Role assignment timestamp

**Constraints:**
- Unique constraint on `(user_id, role)` - prevents duplicate role assignments

**Indexes:**
- Primary Key on `id`
- Unique index on `(user_id, role)`

---

### watchlist

Tracks anime in users' watchlists.

```sql
CREATE TABLE public.watchlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  anime_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, anime_id)
);
```

**Columns:**
- `id`: UUID (Primary Key)
- `user_id`: Reference to user
- `anime_id`: ID of the anime (from JSON data)
- `created_at`: When anime was added to watchlist

**Constraints:**
- Unique constraint on `(user_id, anime_id)` - prevents duplicate entries

**Indexes:**
- Primary Key on `id`
- Unique index on `(user_id, anime_id)`

---

### favorites

Tracks users' favorite anime.

```sql
CREATE TABLE public.favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  anime_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, anime_id)
);
```

**Columns:**
- `id`: UUID (Primary Key)
- `user_id`: Reference to user
- `anime_id`: ID of the anime (from JSON data)
- `created_at`: When anime was favorited

**Constraints:**
- Unique constraint on `(user_id, anime_id)` - prevents duplicate entries

**Indexes:**
- Primary Key on `id`
- Unique index on `(user_id, anime_id)`

---

## 🔒 Row Level Security (RLS) Policies

### profiles

```sql
-- Anyone can view profiles
CREATE POLICY "Users can view all profiles"
  ON public.profiles FOR SELECT
  USING (true);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Users can insert their own profile
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);
```

**Security Notes:**
- All profiles are publicly viewable (for user discovery)
- Users can only modify their own profile
- Profile creation is tied to authenticated user

---

### user_roles

```sql
-- Anyone can view roles (needed for role checks)
CREATE POLICY "Anyone can view roles"
  ON public.user_roles FOR SELECT
  USING (true);

-- Only super admins can manage roles
CREATE POLICY "Super admins can manage all roles"
  ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'super_admin'));
```

**Security Notes:**
- Roles are publicly readable (needed for UI role checks)
- Only super admins can assign/modify/delete roles
- Prevents privilege escalation attacks

---

### watchlist

```sql
-- Users can view their own watchlist
CREATE POLICY "Users can view own watchlist"
  ON public.watchlist FOR SELECT
  USING (auth.uid() = user_id);

-- Users can manage their own watchlist
CREATE POLICY "Users can manage own watchlist"
  ON public.watchlist FOR ALL
  USING (auth.uid() = user_id);
```

**Security Notes:**
- Users can only access their own watchlist
- Full CRUD operations restricted to owner

---

### favorites

```sql
-- Users can view their own favorites
CREATE POLICY "Users can view own favorites"
  ON public.favorites FOR SELECT
  USING (auth.uid() = user_id);

-- Users can manage their own favorites
CREATE POLICY "Users can manage own favorites"
  ON public.favorites FOR ALL
  USING (auth.uid() = user_id);
```

**Security Notes:**
- Users can only access their own favorites
- Full CRUD operations restricted to owner

---

## 🔧 Database Functions

### has_role()

Checks if a user has a specific role. Uses `SECURITY DEFINER` to bypass RLS.

```sql
CREATE OR REPLACE FUNCTION public.has_role(
  _user_id UUID, 
  _role app_role
)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
    AND role = _role
  )
$$;
```

**Usage:**
```sql
-- Check if user is admin
SELECT public.has_role(auth.uid(), 'admin');

-- Use in RLS policy
CREATE POLICY "Admins only"
  ON some_table
  USING (public.has_role(auth.uid(), 'admin'));
```

---

### get_user_role()

Returns the highest priority role for a user.

```sql
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.user_roles
  WHERE user_id = _user_id
  ORDER BY 
    CASE role
      WHEN 'super_admin' THEN 1
      WHEN 'admin' THEN 2
      WHEN 'user' THEN 3
      WHEN 'guest' THEN 4
    END
  LIMIT 1
$$;
```

**Usage:**
```sql
-- Get user's primary role
SELECT public.get_user_role(auth.uid());
```

**Priority Order:**
1. super_admin (highest)
2. admin
3. user
4. guest (lowest)

---

### handle_new_user()

Trigger function that runs after user signup. Creates profile and assigns default role.

```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Insert profile
  INSERT INTO public.profiles (id, name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'User'),
    NEW.email
  );
  
  -- Assign default 'user' role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');
  
  RETURN NEW;
END;
$$;
```

**Trigger:**
```sql
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
```

**Behavior:**
- Automatically creates profile on signup
- Assigns 'user' role by default
- Extracts name from signup metadata

---

## 🔄 Relationships Diagram

```
auth.users (Supabase Auth)
    │
    ├──[1:1]──> profiles
    │              │
    │              └── Columns: id, name, email, avatar_url
    │
    ├──[1:*]──> user_roles
    │              │
    │              └── Columns: user_id, role (enum)
    │
    ├──[1:*]──> watchlist
    │              │
    │              └── Columns: user_id, anime_id
    │
    └──[1:*]──> favorites
                   │
                   └── Columns: user_id, anime_id
```

---

## 📝 Common Queries

### User Management

```sql
-- Get user profile with role
SELECT 
  p.id,
  p.name,
  p.email,
  p.avatar_url,
  public.get_user_role(p.id) as role
FROM profiles p
WHERE p.id = auth.uid();

-- Promote user to admin
INSERT INTO user_roles (user_id, role)
VALUES ('user-uuid-here', 'admin');

-- Check if user is admin
SELECT public.has_role(auth.uid(), 'admin');
```

### Watchlist & Favorites

```sql
-- Get user's watchlist
SELECT anime_id
FROM watchlist
WHERE user_id = auth.uid();

-- Add to watchlist
INSERT INTO watchlist (user_id, anime_id)
VALUES (auth.uid(), 'anime-123');

-- Remove from watchlist
DELETE FROM watchlist
WHERE user_id = auth.uid()
AND anime_id = 'anime-123';

-- Get user's favorites
SELECT anime_id
FROM favorites
WHERE user_id = auth.uid();
```

---

## 🚨 Security Best Practices

### ✅ DO:
- Use `SECURITY DEFINER` functions for complex RLS checks
- Set `search_path = public` on all functions
- Store roles in separate table (not on user table)
- Use unique constraints to prevent duplicates
- Enable RLS on all user-facing tables
- Use `auth.uid()` in RLS policies

### ❌ DON'T:
- Store sensitive data in profiles table
- Check roles using client-side logic only
- Disable RLS without good reason
- Use string interpolation in SQL (SQL injection risk)
- Reference `auth.users` directly in foreign keys for managed columns

---

## 🔄 Migration History

All migrations are tracked in:
```
supabase/migrations/
├── 00000000000000_init.sql
└── ... (timestamped migrations)
```

To view migration status:
- Go to Lovable Cloud → Database → Migrations

---

## 📊 Database Monitoring

### View Logs

In Lovable Cloud:
1. Go to **Cloud** tab
2. Click **Analytics**
3. Select **Database Logs**

### Common Queries

```sql
-- Check table sizes
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Count records per table
SELECT 'profiles' as table_name, COUNT(*) as count FROM profiles
UNION ALL
SELECT 'user_roles', COUNT(*) FROM user_roles
UNION ALL
SELECT 'watchlist', COUNT(*) FROM watchlist
UNION ALL
SELECT 'favorites', COUNT(*) FROM favorites;
```

---

## 🛠️ Maintenance

### Backup

Lovable Cloud automatically backs up your database daily.

To export manually:
1. Go to **Cloud** → **Database** → **Tables**
2. Select table
3. Click **Export** button

### Reset Database (Development Only)

⚠️ **WARNING**: This will delete all data!

```sql
-- Drop all tables (cascade)
DROP TABLE IF EXISTS favorites CASCADE;
DROP TABLE IF EXISTS watchlist CASCADE;
DROP TABLE IF EXISTS user_roles CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;
DROP TYPE IF EXISTS app_role CASCADE;

-- Re-run migrations
-- (Run migration files in order)
```

---

## 📚 Additional Resources

- [Supabase Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [PostgreSQL Security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
- [Lovable Cloud Documentation](https://docs.lovable.dev/features/cloud)
