import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ChatBot from './components/ChatBot';

// Original pages
const Dashboard        = lazy(() => import('./pages/Dashboard'));
const TouristFlow      = lazy(() => import('./pages/TouristFlow'));
const DemandPredictor  = lazy(() => import('./pages/DemandPredictor'));
const Directions       = lazy(() => import('./pages/Directions'));
const Analytics        = lazy(() => import('./pages/Analytics'));
const Destinations     = lazy(() => import('./pages/Destinations'));
const Forecast         = lazy(() => import('./pages/Forecast'));
const MapPage          = lazy(() => import('./pages/MapPage'));
const Login            = lazy(() => import('./pages/Login'));
const Signup           = lazy(() => import('./pages/Signup'));

// TourSphere AI modules
const AIPlanner        = lazy(() => import('./pages/AIPlanner'));
const HotelIntelligence= lazy(() => import('./pages/HotelIntelligence'));
const HiddenGems       = lazy(() => import('./pages/HiddenGems'));
const CrowdPredictor   = lazy(() => import('./pages/CrowdPredictor'));
const SafetyAssistant  = lazy(() => import('./pages/SafetyAssistant'));
const Marketplace      = lazy(() => import('./pages/Marketplace'));
const Sustainability   = lazy(() => import('./pages/Sustainability'));
const GovDashboard     = lazy(() => import('./pages/GovDashboard'));

const Loader = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
    <div className="spinner" />
  </div>
);

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Suspense fallback={<Loader />}>
          <Routes>
            {/* Home */}
            <Route path="/"                  element={<Dashboard />} />

            {/* Auth */}
            <Route path="/login"             element={<Login />} />
            <Route path="/signup"            element={<Signup />} />

            {/* Original modules */}
            <Route path="/tourist-flow"      element={<TouristFlow />} />
            <Route path="/demand-predictor"  element={<DemandPredictor />} />
            <Route path="/directions"        element={<Directions />} />
            <Route path="/analytics"         element={<Analytics />} />
            <Route path="/destinations"      element={<Destinations />} />
            <Route path="/forecast"          element={<Forecast />} />
            <Route path="/map"               element={<MapPage />} />

            {/* TourSphere AI modules */}
            <Route path="/planner"           element={<AIPlanner />} />
            <Route path="/hotel-intel"       element={<HotelIntelligence />} />
            <Route path="/hidden-gems"       element={<HiddenGems />} />
            <Route path="/crowd"             element={<CrowdPredictor />} />
            <Route path="/safety"            element={<SafetyAssistant />} />
            <Route path="/marketplace"       element={<Marketplace />} />
            <Route path="/sustainability"    element={<Sustainability />} />
            <Route path="/gov-dashboard"     element={<GovDashboard />} />
          </Routes>
        </Suspense>
        <ChatBot />
      </BrowserRouter>
    </AuthProvider>
  );
}
