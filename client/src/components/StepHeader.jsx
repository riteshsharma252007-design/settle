import { ArrowLeft } from 'lucide-react';

export default function StepHeader({ step, name, onBack,onSaveExit }) {
  return (
    <header className="space-y-3">
      <div className="flex items-center gap-3">
        {onBack && (
          <button type="button" onClick={onBack} aria-label="Back" className="flex h-11 w-11 items-center justify-center">
            <ArrowLeft aria-hidden="true" className="h-5 w-5" />
          </button>
        )}
        <span className="rounded-full bg-primary-100 px-3 py-1 text-xs font-bold text-primary-700">
          STEP {step} OF 5
        </span>
        <span className="text-sm font-semibold">{name}</span>
                {onSaveExit && (
          <button
            type="button"
            onClick={onSaveExit}
            className="ml-auto h-11 text-sm font-semibold text-primary-700 underline"
          >
            Save &amp; Exit
          </button>
        )}
      </div>
      <div className="flex gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((segment) => (
          <span
            key={segment}
            className={`h-1.5 flex-1 rounded-full ${segment <= step ? 'bg-primary-700' : 'bg-field'}`}
          />
        ))}
      </div>
    </header>
  );
}