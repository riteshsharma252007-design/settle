import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AuthGate, CompleteProfileRoute, OnboardingRoute, PublicOnlyRoute } from './auth/guards.jsx';
import DiscoverPlaceholderPage from './pages/DiscoverPlaceholderPage.jsx';
import LegalPage from './pages/LegalPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import OnboardingPage from './pages/onboarding/OnboardingPage.jsx';
import WelcomePage from './pages/WelcomePage.jsx';

// The route map from App Flow section 1, wrapped in the guards from section 2.
export const router = createBrowserRouter([
  {
    element: <AuthGate />,
    children: [
      { path: '/', element: <Navigate to="/discover" replace /> },

      {
        element: <PublicOnlyRoute />,
        children: [
          { path: '/welcome', element: <WelcomePage /> },
          { path: '/login', element: <LoginPage /> },
        ],
      },

      {
        path: '/onboarding/:step',
        element: <OnboardingRoute />,
        children: [{ index: true, element: <OnboardingPage /> }],
      },

      {
        element: <CompleteProfileRoute />,
        children: [{ path: '/discover', element: <DiscoverPlaceholderPage /> }],
      },

      { path: '/legal/terms', element: <LegalPage title="Terms of Service" /> },
      { path: '/legal/privacy', element: <LegalPage title="Privacy Policy" /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);