import { Navigate, Outlet, useParams } from 'react-router-dom';
import LoadFailedScreen from '../components/LoadFailedScreen.jsx';
import LoadingScreen from '../components/LoadingScreen.jsx';
import { useAuth } from './AuthContext.jsx';

// Where a logged-in person belongs right now (App Flow, section 2).
function homeFor({ profileComplete, onboardingStep }) {
  return profileComplete ? '/discover' : `/onboarding/${onboardingStep}`;
}

// Where somebody who is NOT logged in is sent.
function loggedOutPath(auth) {
  return auth.sessionExpired ? '/login' : '/welcome';
}

// Wraps every screen: nothing renders until the first "who am I?" answer arrives.
export function AuthGate() {
  const { isLoading, loadError, retry } = useAuth();
  if (isLoading) return <LoadingScreen />;
  if (loadError) return <LoadFailedScreen onRetry={retry} />;
  return <Outlet />;
}

// /welcome and /login: pointless for someone already signed in.
export function PublicOnlyRoute() {
  const auth = useAuth();
  if (auth.user) return <Navigate to={homeFor(auth)} replace />;
  return <Outlet />;
}

// /onboarding/:step
export function OnboardingRoute() {
  const auth = useAuth();
  const { step } = useParams();

  if (!auth.user) return <Navigate to={loggedOutPath(auth)} replace />;
  if (auth.profileComplete) return <Navigate to="/discover" replace />;

  // Going back to an earlier step is fine; jumping ahead of the saved step is not.
  const requested = Number(step);
  const isValid = Number.isInteger(requested) && requested >= 1 && requested <= auth.onboardingStep;
  if (!isValid) return <Navigate to={`/onboarding/${auth.onboardingStep}`} replace />;

  return <Outlet />;
}

// Discover, Matches, Messages, Profile: logged in AND with a finished profile.
export function CompleteProfileRoute() {
  const auth = useAuth();
  if (!auth.user) return <Navigate to={loggedOutPath(auth)} replace />;
  if (!auth.profileComplete) return <Navigate to={`/onboarding/${auth.onboardingStep}`} replace />;
  return <Outlet />;
}