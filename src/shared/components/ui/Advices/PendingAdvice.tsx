export default function PendingAdvice({ message }: { message: string }) {
  return (
    <div role="status" className="loading-state">
      <span className="loading-spinner" aria-hidden="true" />
      {message}
    </div>
  );
}
