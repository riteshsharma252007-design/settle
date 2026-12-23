import AppLogo from './AppLogo.jsx';
import Screen from './Screen.jsx';

// Shown while the app asks the server who is logged in, so the login page
// never flashes up for someone who is already signed in.
export default function LoadingScreen() {
  return (
    <Screen className="items-center justify-center gap-6">
      <AppLogo />
      <div role="status" className="flex items-center gap-3 text-ink-muted">
        <span
          aria-hidden="true"
          className="h-5 w-5 animate-spin rounded-full border-2 border-primary-100 border-t-primary-700 motion-reduce:animate-none"
        />
        <span>Loading...</span>
      </div>
    </Screen>
  );
}