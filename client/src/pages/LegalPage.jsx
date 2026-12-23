import { Link } from 'react-router-dom';
import AppLogo from '../components/AppLogo.jsx';
import Screen from '../components/Screen.jsx';

// Placeholder text until a lawyer reviews the real documents (PRD assumption A14).
export default function LegalPage({ title }) {
  return (
    <Screen className="gap-4">
      <AppLogo />
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-ink-muted">This page holds placeholder text until it has been reviewed.</p>
      <Link to="/welcome" className="font-semibold text-primary-700 underline">
        Back
      </Link>
    </Screen>
  );
}