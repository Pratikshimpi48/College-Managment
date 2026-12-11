import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import AlertMessage from '../components/AlertMessage';
import ConfirmModal from '../components/ConfirmModal';

const DOCUMENT_TYPES = [
  '10th Marksheet',
  '12th Marksheet',
  'Transfer Certificate',
  'Government ID Proof',
  'Passport Photo',
  'Migration Certificate',
  'Other',
];

function getTodayDateString() {
  return new Date().toISOString().slice(0, 10);
}

function getStatusBadgeClass(status) {
  if (status === 'Verified') return 'text-bg-success';
  if (status === 'Rejected') return 'text-bg-danger';
  return 'text-bg-warning';
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editingDoc, setEditingDoc] = useState(null);
  const [formData, setFormData] = useState({
    student_id: '',
    document_type: '10th Marksheet',
    document_number: '',
    submitted_date: getTodayDateString(),
    status: 'Pending',
    remarks: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function fetchDocuments(search = searchTerm, status = statusFilter) {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (status) params.status = status;

      const res = await api.get('/documents', { params });
      setDocuments(res.data);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to load document records.',
      });
    } finally {
      setLoading(false);
    }
  }

  async function fetchStudents() {
    try {
      const res = await api.get('/students');
      setStudents(res.data);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to load students.',
      });
    }
  }

  useEffect(() => {
    fetchDocuments('', '');
    fetchStudents();
  }, []);

  function openAddModal() {
    setEditingDoc(null);
    setFormData({
      student_id: students.length > 0 ? String(students[0].student_id) : '',
      document_type: '10th Marksheet',
      document_number: '',
      submitted_date: getTodayDateString(),
      status: 'Pending',
      remarks: '',
    });
    setShowModal(true);
  }

  function openEditModal(doc) {
    setEditingDoc(doc);
    setFormData({
      student_id: String(doc.student_id),
      document_type: doc.document_type || '10th Marksheet',
      document_number: doc.document_number || '',
      submitted_date: doc.submitted_date ? doc.submitted_date.slice(0, 10) : getTodayDateString(),
      status: doc.status || 'Pending',
      remarks: doc.remarks || '',
    });
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setAlert(null);

    if (!formData.student_id || !formData.document_type.trim() || !formData.submitted_date) {
      setAlert({ type: 'error', message: 'Please fill in all required document fields.' });
      return;
    }

    setSubmitting(true);
    try {
      if (editingDoc) {
        const res = await api.put(`/documents/${editingDoc.document_id}`, formData);
        setAlert({
          type: 'success',
          message: res.data.message || 'Document updated successfully.',
        });
      } else {
        const res = await api.post('/documents', formData);
        setAlert({
          type: 'success',
          message: res.data.message || 'Document record added successfully.',
        });
      }
      setShowModal(false);
      setEditingDoc(null);
      await fetchDocuments(searchTerm, statusFilter);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to save document record.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleQuickStatus(documentId, newStatus) {
    setAlert(null);
    try {
      const res = await api.put(`/documents/${documentId}`, { status: newStatus });
      setAlert({
        type: 'success',
        message: res.data.message || `Document marked as ${newStatus}.`,
      });
      await fetchDocuments(searchTerm, statusFilter);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update document status.',
      });
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setAlert(null);

    try {
      const res = await api.delete(`/documents/${deleteTarget.document_id}`);
      setAlert({
        type: 'success',
        message: res.data.message || 'Document record deleted successfully.',
      });
      setDeleteTarget(null);
      await fetchDocuments(searchTerm, statusFilter);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete document record.',
      });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h3 className="fw-bold mb-1">Document Management</h3>
          <p className="text-muted mb-0">
            Track and verify student admission documents and certificates
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <i className="bi bi-plus-lg me-2" />
          Add Document
        </button>
      </div>

      <AlertMessage alert={alert} onClose={() => setAlert(null)} />

      {students.length === 0 && !loading && (
        <div className="alert alert-warning">
          No students registered yet. Please <Link to="/students">add a student</Link> first.
        </div>
      )}

      {/* Search and Status Filter */}
      <div className="card border-0 shadow-sm mb-3">
        <div className="card-body">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchDocuments(searchTerm, statusFilter);
            }}
            className="row g-2 align-items-center"
          >
            <div className="col-md-5">
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <i className="bi bi-search text-muted" />
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by student, document type, or ref number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-3">
              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  fetchDocuments(searchTerm, e.target.value);
                }}
              >
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Verified">Verified</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
            <div className="col-auto">
              <button type="submit" className="btn btn-outline-primary">
                Search
              </button>
            </div>
            {(searchTerm || statusFilter) && (
              <div className="col-auto">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('');
                    fetchDocuments('', '');
                  }}
                >
                  Clear
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Documents Table */}
      <div className="card border-0 shadow-sm">
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status" />
              <p className="text-muted mt-2 mb-0">Loading documents...</p>
            </div>
          ) : documents.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-folder2-open fs-1 d-block mb-2" />
              <p className="mb-0">No document records found.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Doc ID</th>
                    <th>Student</th>
                    <th>Document Type</th>
                    <th>Reference / No.</th>
                    <th>Submitted Date</th>
                    <th>Status</th>
                    <th>Remarks</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map((doc) => (
                    <tr key={doc.document_id}>
                      <td>#{doc.document_id}</td>
                      <td className="fw-medium">
                        {doc.student_name} (#{doc.student_id})
                      </td>
                      <td>{doc.document_type}</td>
                      <td>{doc.document_number || '-'}</td>
                      <td>{doc.submitted_date}</td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(doc.status)}`}>
                          {doc.status}
                        </span>
                      </td>
                      <td className="text-muted" style={{ maxWidth: '200px' }}>
                        {doc.remarks || '-'}
                      </td>
                      <td className="text-end text-nowrap">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-success me-1"
                          disabled={doc.status === 'Verified'}
                          onClick={() => handleQuickStatus(doc.document_id, 'Verified')}
                        >
                          <i className="bi bi-check-lg me-1" />
                          Verify
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-warning me-1"
                          disabled={doc.status === 'Rejected'}
                          onClick={() => handleQuickStatus(doc.document_id, 'Rejected')}
                        >
                          <i className="bi bi-x-lg me-1" />
                          Reject
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary me-1"
                          onClick={() => openEditModal(doc)}
                        >
                          <i className="bi bi-pencil" />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => setDeleteTarget(doc)}
                        >
                          <i className="bi bi-trash" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Document Modal */}
      {showModal && (
        <div
          className="modal d-block modal-backdrop-custom"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow border-0">
              <form onSubmit={handleSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title">
                    {editingDoc ? 'Edit Document Record' : 'Add Student Document'}
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => !submitting && setShowModal(false)}
                    disabled={submitting}
                    aria-label="Close"
                  />
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label fw-medium">Student *</label>
                    <select
                      className="form-select"
                      value={formData.student_id}
                      onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
                      required
                    >
                      <option value="">Select a student</option>
                      {students.map((student) => (
                        <option key={student.student_id} value={student.student_id}>
                          #{student.student_id} - {student.full_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Document Type *</label>
                      <select
                        className="form-select"
                        value={formData.document_type}
                        onChange={(e) =>
                          setFormData({ ...formData, document_type: e.target.value })
                        }
                        required
                      >
                        {DOCUMENT_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Document / Ref Number</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. MS-2026-001"
                        value={formData.document_number}
                        onChange={(e) =>
                          setFormData({ ...formData, document_number: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Submitted Date *</label>
                      <input
                        type="date"
                        className="form-control"
                        value={formData.submitted_date}
                        onChange={(e) =>
                          setFormData({ ...formData, submitted_date: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Verification Status *</label>
                      <select
                        className="form-select"
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Verified">Verified</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-0">
                    <label className="form-label fw-medium">Remarks</label>
                    <textarea
                      rows="2"
                      className="form-control"
                      placeholder="Optional verification notes"
                      value={formData.remarks}
                      onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowModal(false)}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting
                      ? 'Saving...'
                      : editingDoc
                        ? 'Update Document'
                        : 'Save Document'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Delete Document Record"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.document_type}" for "${deleteTarget.student_name}"?`
            : ''
        }
        isProcessing={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
