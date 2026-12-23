import { Link } from 'react-router-dom';
import AppLogo from '../components/AppLogo.jsx';
import Screen from '../components/Screen.jsx';

export default function NotFoundPage() {
  return (
    <Screen className="items-center justify-center gap-6 text-center">
      <AppLogo />
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="text-ink-muted">That page does not exist or has moved.</p>
      <Link
        to="/discover"
        className="inline-flex h-14 items-center rounded-2xl bg-accent-500 px-8 text-[17px] font-bold text-white"
      >
        Go to Discover
      </Link>
    </Screen>
  );
}