export function Alert({ message, type = 'warning' }) {
  if (!message) return null;
  return <div className={`alert alert-${type}`}>{message}</div>;
}
