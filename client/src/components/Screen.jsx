// Every screen sits in this column: full width on a phone, a centred column of at
// most 480px on a desktop (UI/UX Specification, section 8).
export default function Screen({ children, className = '' }) {
  return (
    <main className={`mx-auto flex min-h-screen w-full max-w-[480px] flex-col px-4 py-6 ${className}`}>
      {children}
    </main>
  );
}