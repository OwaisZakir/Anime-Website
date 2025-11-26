# 🎬 AnimeStream - Full-Stack Anime Streaming Platform

A modern, feature-rich anime streaming platform with secure authentication, role-based access control, AI recommendations, and real-time analytics.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)
[![Built with Lovable](https://img.shields.io/badge/Built%20with-Lovable-ff69b4)](https://lovable.dev)

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Demo](#-demo)
- [Installation](#-installation)
- [Deployment](#-deployment)
- [User Roles](#-user-roles)
- [Project Structure](#-project-structure)
- [Contributing](#-contributing)

## ✨ Features

### 🎬 Core Features
- **Advanced Search**: Real-time search with auto-complete, voice search, typo correction, and synonym detection
- **Video Player**: Custom player with bookmarks, progress tracking, and keyboard shortcuts
- **AI Recommendations**: Personalized anime suggestions based on watch history and preferences
- **Analytics Dashboard**: Track watch time, completion rates, viewing patterns, and favorite genres
- **Chatbot Assistant**: AI-powered helper to find anime based on mood and preferences

### 👥 Authentication & Authorization
- **Secure Login**: Email/password authentication with JWT tokens
- **User Roles**: 4-tier role system (Super Admin, Admin, User, Guest)
- **Row Level Security**: Database-level security policies
- **Profile Management**: Custom profiles with avatars and preferences

### 📱 Responsive Design
- **Mobile-First**: Optimized for all screen sizes (320px - 2560px+)
- **Hamburger Menu**: Touch-friendly mobile navigation
- **Adaptive Layouts**: Content automatically adjusts to screen size
- **Touch Controls**: Swipe gestures and touch-optimized interactions

### 🎨 Themes
- **Dark Mode** (default)
- **Light Mode**
- **AMOLED Mode** (pure black for OLED screens)
- **Anime Mode** (vibrant anime-inspired theme)

### 📊 Admin Panel
- **Content Management**: Add, edit, and delete anime and episodes
- **User Management**: Promote/demote users, manage roles
- **Analytics**: View platform-wide statistics
- **Notifications**: Send updates to users

### 🔔 Real-Time Features
- **Notifications**: Live updates for new episodes and recommendations
- **Watch Progress**: Sync across devices
- **Live Updates**: Real-time content additions

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **State Management**: React Context + Custom Hooks
- **Routing**: React Router v6
- **Icons**: Lucide React
- **Animations**: Tailwind CSS + Framer Motion

### Backend (Lovable Cloud)
- **Database**: PostgreSQL with Row Level Security
- **Authentication**: Supabase Auth (JWT-based)
- **Storage**: File storage for avatars and media
- **Edge Functions**: Serverless functions for backend logic
- **Real-time**: WebSocket-based live updates

### DevOps
- **Version Control**: Git + GitHub
- **CI/CD**: GitHub Actions
- **Hosting**: Vercel
- **Monitoring**: Vercel Analytics + Lovable Cloud Analytics

## 🎯 Demo

**Live Demo**: [https://animestream.vercel.app](https://animestream.vercel.app)

### Test Accounts

**Super Admin**:
- Email: `admin@animestream.com`
- Password: `admin123`

**Regular User**:
- Sign up for free at `/signup`

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- npm or bun
- Git

### Local Development

1. **Clone the repository**:
```bash
git clone https://github.com/your-username/animestream.git
cd animestream
```

2. **Install dependencies**:
```bash
npm install
```

3. **Start development server**:
```bash
npm run dev
```

4. **Open in browser**:
```
http://localhost:5173
```

The app will use the pre-configured Lovable Cloud backend (no additional setup needed for development).

### Build for Production

```bash
npm run build
npm run preview
```

## 🚀 Deployment

### Quick Deploy to Vercel

1. Click the "Deploy with Vercel" button above
2. Connect your GitHub repository
3. Add environment variables (from Lovable Cloud → Settings → API)
4. Deploy!

### Manual Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions including:
- Setting up GitHub Actions CI/CD
- Configuring custom domains
- Environment variables
- Troubleshooting

### Environment Variables

Required for deployment:
```env
VITE_SUPABASE_URL=<your-supabase-url>
VITE_SUPABASE_PUBLISHABLE_KEY=<your-supabase-anon-key>
```

Get these from: **Lovable Cloud → Settings → API**

## 🔐 User Roles

### 🔱 Super Admin
- Full system control
- Manage all users and admins
- Promote/demote users
- Access to system-wide analytics
- Cannot be demoted by other admins

### 👑 Admin  
- Content management (anime, episodes)
- Moderate user content
- Send notifications
- View analytics
- Cannot manage other admins

### 👤 User
- Watch unlimited content
- Create watchlist and favorites
- Access AI recommendations
- View personal analytics
- Customize profile

### 👻 Guest
- Browse anime catalog
- View anime details
- Limited video streaming
- Must sign up for full access

## 📁 Project Structure

```
animestream/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions CI/CD
├── public/                      # Static assets
├── src/
│   ├── components/              # React components
│   │   ├── ui/                 # shadcn/ui components
│   │   ├── admin/              # Admin-only components
│   │   ├── Header.tsx          # Main navigation
│   │   ├── MobileNav.tsx       # Mobile menu
│   │   └── ...
│   ├── contexts/                # React contexts
│   │   ├── AuthContext.tsx     # Authentication state
│   │   ├── AnimeContext.tsx    # Anime data state
│   │   └── ThemeContext.tsx    # Theme management
│   ├── hooks/                   # Custom React hooks
│   │   ├── useProfile.ts       # Profile data
│   │   ├── useWatchlist.ts     # Watchlist management
│   │   └── useFavorites.ts     # Favorites management
│   ├── pages/                   # Route pages
│   │   ├── Home.tsx
│   │   ├── Browse.tsx
│   │   ├── AnimeDetails.tsx
│   │   ├── Watch.tsx
│   │   ├── Login.tsx
│   │   ├── Signup.tsx
│   │   ├── Profile.tsx
│   │   ├── Analytics.tsx
│   │   ├── Admin.tsx
│   │   └── ...
│   ├── integrations/
│   │   └── supabase/            # Supabase integration
│   ├── lib/                     # Utilities
│   ├── data/                    # Static data
│   ├── App.tsx                  # Main app component
│   ├── main.tsx                 # Entry point
│   └── index.css                # Global styles
├── vercel.json                  # Vercel configuration
├── DEPLOYMENT.md                # Deployment guide
├── tailwind.config.ts           # Tailwind configuration
├── vite.config.ts               # Vite configuration
└── package.json
```

## 🎨 Design System

### Color Tokens (HSL)
All colors use semantic tokens defined in `src/index.css`:
- `--background`, `--foreground`
- `--primary`, `--primary-foreground`
- `--secondary`, `--accent`
- `--muted`, `--destructive`
- `--border`, `--input`, `--ring`

### Typography
- **Display**: Orbitron (headings)
- **Body**: Inter (content)

### Responsive Breakpoints
```css
sm: 640px   /* Phones */
md: 768px   /* Tablets */
lg: 1024px  /* Laptops */
xl: 1280px  /* Desktops */
2xl: 1536px /* Large Screens */
```

## 🧪 Testing

### Manual Testing Checklist

- [ ] Sign up new user
- [ ] Login with credentials
- [ ] Add anime to watchlist
- [ ] Mark anime as favorite
- [ ] Watch video with progress tracking
- [ ] Test AI recommendations
- [ ] View analytics dashboard
- [ ] Admin panel access (if admin)
- [ ] Theme switching
- [ ] Mobile navigation
- [ ] Search functionality

## 🔧 Development

### Available Scripts

```bash
npm run dev         # Start dev server (http://localhost:5173)
npm run build       # Build for production
npm run preview     # Preview production build
npm run lint        # Run ESLint
npm run type-check  # Run TypeScript compiler
```

### Code Style

- **ESLint**: Enforces code quality
- **TypeScript**: Strict mode enabled
- **Prettier**: Code formatting (recommended)

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch**: 
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Commit your changes**: 
   ```bash
   git commit -m 'Add amazing feature'
   ```
4. **Push to the branch**: 
   ```bash
   git push origin feature/amazing-feature
   ```
5. **Open a Pull Request**

### Contribution Guidelines

- Follow the existing code style
- Write meaningful commit messages
- Test your changes thoroughly
- Update documentation as needed
- Add comments for complex logic

## 📝 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Built with**: [Lovable](https://lovable.dev) - AI-powered development platform
- **UI Components**: [shadcn/ui](https://ui.shadcn.com)
- **Icons**: [Lucide](https://lucide.dev)
- **Styling**: [Tailwind CSS](https://tailwindcss.com)
- **Backend**: [Supabase](https://supabase.com) via Lovable Cloud

## 📧 Support

- **Documentation**: [docs.lovable.dev](https://docs.lovable.dev)
- **Issues**: [GitHub Issues](https://github.com/your-username/animestream/issues)
- **Discord**: [Lovable Community](https://discord.gg/lovable)

## 🎯 Roadmap

### Upcoming Features
- [ ] Watch Parties (sync watching with friends)
- [ ] Anime Clubs (community discussions)
- [ ] Live Reactions (real-time comments during episodes)
- [ ] Smart Playlists (AI-curated based on mood)
- [ ] Anime News Hub (latest industry news)
- [ ] Download for Offline (save episodes locally)
- [ ] Group Watchlists (shared with friends)
- [ ] Advanced Charts (recharts integration)
- [ ] Manga Reader (read manga online)
- [ ] Social Features (follow friends, share reviews)

### Performance Improvements
- [ ] Service Worker for offline support
- [ ] Image optimization with CDN
- [ ] Code splitting per route
- [ ] Bundle size optimization
- [ ] Database query optimization

### Security Enhancements
- [ ] 2FA authentication
- [ ] Rate limiting on API endpoints
- [ ] CAPTCHA on signup
- [ ] Content Security Policy headers
- [ ] Automated security scanning

---

<div align="center">

**⭐ Star this repo if you find it useful!**

Made with ❤️ using [Lovable](https://lovable.dev)

[Live Demo](https://animestream.vercel.app) · [Report Bug](https://github.com/your-username/animestream/issues) · [Request Feature](https://github.com/your-username/animestream/issues)

</div>
