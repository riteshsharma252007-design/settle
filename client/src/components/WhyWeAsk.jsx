export default function WhyWeAsk({ children }) {
  return (
    <p className="rounded-xl bg-primary-100 p-3 text-sm">
      <strong>Why we ask:</strong> {children}
    </p>
  );
}