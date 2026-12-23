import { Link } from 'react-router-dom';
import AppLogo from '../components/AppLogo.jsx';
import Screen from '../components/Screen.jsx';

// TEMPORARY: replaced by the real sign-up screen in the next step.
export default function WelcomePage() {
  return (
    <Screen className="gap-4">
      <AppLogo />
      <h1 className="text-2xl font-bold">Welcome</h1>
      <Link to="/login" className="font-semibold text-primary-700 underline">
        Log in
      </Link>
    </Screen>
  );
}