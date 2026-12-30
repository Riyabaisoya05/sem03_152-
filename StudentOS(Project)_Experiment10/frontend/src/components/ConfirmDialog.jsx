import Modal from "./Modal";

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title = "Confirm delete", message, confirmLabel = "Delete", loading = false }) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth={420}>
    <p style={{ fontSize: 13.5, color: "var(--text-muted)", lineHeight: 1.6, marginBottom: 18 }}>
      {message}
    </p>
    <div className="modal-footer">
      <button type="button" className="btn btn-outline btn-sm" onClick={onClose} disabled={loading}>
        Cancel
      </button>
      <button type="button" className="btn btn-danger btn-sm" onClick={onConfirm} disabled={loading}>
        {loading ? "Deleting..." : confirmLabel}
      </button>
    </div>
  </Modal>
);

export default ConfirmDialog;
