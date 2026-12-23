import AppLogo from './AppLogo.jsx';
import Screen from './Screen.jsx';

// Shown when the very first "who am I?" request could not reach the server.
export default function LoadFailedScreen({ onRetry }) {
  return (
    <Screen className="items-center justify-center gap-6 text-center">
      <AppLogo />
      <div role="alert">
        <p className="text-lg font-semibold">We could not reach Settle.</p>
        <p className="mt-1 text-ink-muted">Check your connection and try again.</p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="h-14 rounded-2xl bg-accent-500 px-8 text-[17px] font-bold text-white"
      >
        Try again
      </button>
    </Screen>
  );
}