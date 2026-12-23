import { Link } from 'react-router-dom';
import AppLogo from '../components/AppLogo.jsx';
import Screen from '../components/Screen.jsx';

// TEMPORARY: replaced by the real login screen in the next step.
export default function LoginPage() {
  return (
    <Screen className="gap-4">
      <AppLogo />
      <h1 className="text-2xl font-bold">Log in</h1>
      <Link to="/welcome" className="font-semibold text-primary-700 underline">
        Back
      </Link>
    </Screen>
  );
}