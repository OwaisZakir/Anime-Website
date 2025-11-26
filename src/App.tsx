import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { AnimeProvider } from "./contexts/AnimeContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import AnimeList from "./pages/AnimeList";
import AnimeDetails from "./pages/AnimeDetails";
import Watch from "./pages/Watch";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Watchlist from "./pages/Watchlist";
import Favorites from "./pages/Favorites";
import Admin from "./pages/Admin";
import Genre from "./pages/Genre";
import Profile from "./pages/Profile";
import Recommendations from "./pages/Recommendations";
import Browse from "./pages/Browse";
import Analytics from "./pages/Analytics";
import Movies from "./pages/Movies";
import Cartoons from "./pages/Cartoons";
import Drama from "./pages/Drama";
import NotFound from "./pages/NotFound";
import { ChatbotAssistant } from "./components/ChatbotAssistant";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <AnimeProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/anime" element={<AnimeList />} />
                <Route path="/browse" element={<Browse />} />
                <Route path="/anime/:slug" element={<AnimeDetails />} />
                <Route path="/watch/:slug/:episodeNumber" element={<Watch />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/watchlist" element={<Watchlist />} />
                <Route path="/favorites" element={<Favorites />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/genre/:genre" element={<Genre />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/recommendations" element={<Recommendations />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/movies" element={<Movies />} />
                <Route path="/cartoons" element={<Cartoons />} />
                <Route path="/drama" element={<Drama />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
              <ChatbotAssistant />
            </BrowserRouter>
          </TooltipProvider>
        </AnimeProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
