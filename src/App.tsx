// src/App.tsx
import React from 'react';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import Home from './pages/Home';
import ReportAnimal from './pages/ReportAnimal';
import AdoptionListings from './pages/AdoptionListings';
import AnimalProfile from './pages/AnimalProfile';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import NGODashboard from './pages/NGODashboard';
import FavoritesPage from './pages/FavoritesPage';
import LiveMap from './pages/LiveMap';
import Login from './pages/Login';
import Register from './pages/Register';
import AdoptionGuide from './pages/AdoptionGuide';
import NotFound from './pages/NotFound';
import { ThemeProvider } from 'next-themes';
import ErrorBoundary from '@/components/ErrorBoundary';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import AdoptionForm from "./pages/AdoptionForm";
import ContactShelters from "./pages/ContactShelters";
import DonationPage from "./pages/DonationPage";
import ThankYou from "./pages/ThankYou";

// Import fonts
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';

const queryClient = new QueryClient();

// Initialize Stripe
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '');

const App: React.FC = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Elements stripe={stripePromise}>
            <div className="min-h-screen bg-background font-inter">
              <Navigation />
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/report" element={<ReportAnimal />} />
                <Route path="/adopt" element={<AdoptionListings />} />
                <Route path="/adopt/:id" element={<AdoptionForm />} />
                <Route path="/adoption-guides" element={<AdoptionGuide />} />
                <Route path="/animal/:id" element={<AnimalProfile />} />
                <Route path="/live-map" element={<LiveMap />} />
                <Route path="/favorites" element={<FavoritesPage />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/ngo-dashboard" element={<NGODashboard />} />
                <Route path="/contact-shelters" element={<ContactShelters />} />
                <Route path="/donate" element={<DonationPage />} />
                <Route path="/thank-you" element={<ThankYou />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </Elements>
        </ThemeProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;