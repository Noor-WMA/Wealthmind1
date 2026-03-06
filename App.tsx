import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { AuthProvider } from "@/contexts/AuthContext";
import { GuestBanner } from "@/components/GuestBanner";
import { useGlobalShortcuts } from "@/hooks/useGlobalShortcuts";
import { KeyboardShortcutsOverlay } from "@/components/KeyboardShortcutsOverlay";
import { ThemeProvider } from "@/components/ThemeProvider";
import { DailyTips } from "@/components/DailyTips";
import { DidYouKnowPopup } from "@/components/DidYouKnowPopup";
import { AdminRoute } from "@/components/AdminRoute";
import Index from "./pages/Index";
import Welcome from "./pages/Welcome";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Mentor from "./pages/Mentor";
import Courses from "./pages/Courses";
import Course from "./pages/Course";
import Simulator from "./pages/Simulator";
import Leaderboard from "./pages/Leaderboard";
import CommunityHub from "./pages/CommunityHub";
import CommunityChat from "./pages/CommunityChat";
import Profile from "./pages/Profile";
import FAQ from "./pages/FAQ";
import HelpCenter from "./pages/HelpCenter";
import WorkSpace from "./pages/WorkSpace";
import CourseDocuments from "./pages/CourseDocuments";
import ContactUs from "./pages/ContactUs";
import SurveyMaker from "./pages/SurveyMaker";
import Achievements from "./pages/Achievements";
import WhatWouldYouDo from "./pages/WhatWouldYouDo";
import FlashCards from "./pages/FlashCards";
import SkillTree from "./pages/SkillTree";
import Overview from "./pages/Overview";
import CollegeSimulator from "./pages/CollegeSimulator";
import Shop from "./pages/Shop";
import ProgressDashboard from "./pages/ProgressDashboard";
import Friends from "./pages/Friends";
import NotFound from "./pages/NotFound";
import SeasonalEvents from "./pages/SeasonalEvents";
import ProgressInsights from "./pages/ProgressInsights";
import AdminDashboard from "./pages/AdminDashboard";
import AnalyticsDashboard from "./pages/AnalyticsDashboard";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import { SeasonalParticles } from "./components/SeasonalParticles";
import { XPToast } from "./components/XPToast";
import StartHere from "./pages/StartHere";

const queryClient = new QueryClient();

const AppContent = () => {
  useGlobalShortcuts();
  return null;
};

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Welcome />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/mentor" element={<Mentor />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/course/:id" element={<Course />} />
        <Route path="/simulator" element={<Simulator />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/community" element={<CommunityHub />} />
        <Route path="/community-chat" element={<CommunityChat />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/demo" element={<Index />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/help-center" element={<HelpCenter />} />
        <Route path="/workspace" element={<WorkSpace />} />
        <Route path="/course-documents" element={<CourseDocuments />} />
        <Route path="/contact-us" element={<ContactUs />} />
        <Route path="/survey-maker" element={<SurveyMaker />} />
        <Route path="/achievements" element={<Achievements />} />
        <Route path="/what-would-you-do" element={<WhatWouldYouDo />} />
        <Route path="/flashcards" element={<FlashCards />} />
        <Route path="/skill-tree" element={<SkillTree />} />
        <Route path="/overview" element={<Overview />} />
        <Route path="/college-simulator" element={<CollegeSimulator />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/progress" element={<ProgressDashboard />} />
        <Route path="/progress-insights" element={<ProgressInsights />} />
        <Route path="/friends" element={<Friends />} />
        <Route path="/seasonal-events" element={<SeasonalEvents />} />
        <Route path="/start-here" element={<StartHere />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/analytics-dashboard" element={<AdminRoute><AnalyticsDashboard /></AdminRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="system" storageKey="wealthmind-theme">
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <AppContent />
              <SeasonalParticles />
              <XPToast />
              <GuestBanner />
              <KeyboardShortcutsOverlay />
              <DailyTips />
              <DidYouKnowPopup />
              <AnimatedRoutes />
            </BrowserRouter>
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
