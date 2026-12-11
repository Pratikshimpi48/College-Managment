export default function AlertMessage({ alert, onClose }) {
  if (!alert || !alert.message) return null;

  const variant = alert.type === 'success' ? 'success' : 'danger';

  return (
    <div className={`alert alert-${variant} alert-dismissible fade show`} role="alert">
      <i
        className={`bi ${
          alert.type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-circle-fill'
        } me-2`}
      />
      {alert.message}
      {onClose && (
        <button type="button" className="btn-close" onClick={onClose} aria-label="Close" />
      )}
    </div>
  );
}
