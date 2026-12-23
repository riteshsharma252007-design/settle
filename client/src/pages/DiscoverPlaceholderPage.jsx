import { useAuth } from '../auth/AuthContext.jsx';
import AppLogo from '../components/AppLogo.jsx';
import Screen from '../components/Screen.jsx';

// PLACEHOLDER: the real Discover deck is built in milestone M5.
export default function DiscoverPlaceholderPage() {
  const { user, logout } = useAuth();

  return (
    <Screen className="gap-4">
      <AppLogo />
      <h1 className="text-2xl font-bold">Discover</h1>
      <p className="text-ink-muted">Signed in as {user.email}. The real deck arrives in M5.</p>
      <button
        type="button"
        onClick={logout}
        className="h-12 rounded-2xl bg-field px-6 font-semibold"
      >
        Log out
      </button>
    </Screen>
  );
}