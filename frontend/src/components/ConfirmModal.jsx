export default function ConfirmModal({
  show,
  title = 'Confirm Delete',
  message = 'Are you sure you want to delete this record?',
  confirmText = 'Delete',
  isProcessing = false,
  onConfirm,
  onCancel,
}) {
  if (!show) return null;

  return (
    <div className="modal d-block modal-backdrop-custom" tabIndex="-1" role="dialog" aria-modal="true">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content shadow border-0">
          <div className="modal-header">
            <h5 className="modal-title text-danger">
              <i className="bi bi-exclamation-triangle me-2" />
              {title}
            </h5>
            <button
              type="button"
              className="btn-close"
              onClick={onCancel}
              disabled={isProcessing}
              aria-label="Close"
            />
          </div>
          <div className="modal-body">
            <p className="mb-0">{message}</p>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
              disabled={isProcessing}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={onConfirm}
              disabled={isProcessing}
            >
              {isProcessing ? 'Deleting...' : confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
