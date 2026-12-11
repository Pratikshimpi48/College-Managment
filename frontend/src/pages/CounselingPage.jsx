import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import AlertMessage from '../components/AlertMessage';
import ConfirmModal from '../components/ConfirmModal';

function getTodayDateString() {
  return new Date().toISOString().slice(0, 10);
}

function getStatusBadgeClass(status) {
  if (status === 'Completed') return 'text-bg-success';
  if (status === 'Cancelled') return 'text-bg-danger';
  return 'text-bg-warning';
}

export default function CounselingPage() {
  const [sessions, setSessions] = useState([]);
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [formData, setFormData] = useState({
    student_id: '',
    counselor_name: '',
    session_date: getTodayDateString(),
    status: 'Scheduled',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function fetchSessions(search = searchTerm, status = statusFilter) {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (status) params.status = status;

      const res = await api.get('/counseling', { params });
      setSessions(res.data);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to load counseling sessions.',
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
    fetchSessions('', '');
    fetchStudents();
  }, []);

  function openAddModal() {
    setEditingSession(null);
    setFormData({
      student_id: students.length > 0 ? String(students[0].student_id) : '',
      counselor_name: '',
      session_date: getTodayDateString(),
      status: 'Scheduled',
      notes: '',
    });
    setShowModal(true);
  }

  function openEditModal(session) {
    setEditingSession(session);
    setFormData({
      student_id: String(session.student_id),
      counselor_name: session.counselor_name || '',
      session_date: session.session_date ? session.session_date.slice(0, 10) : getTodayDateString(),
      status: session.status || 'Scheduled',
      notes: session.notes || '',
    });
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setAlert(null);

    if (!formData.student_id || !formData.counselor_name.trim() || !formData.session_date) {
      setAlert({ type: 'error', message: 'Please fill in all required counseling fields.' });
      return;
    }

    setSubmitting(true);
    try {
      if (editingSession) {
        const res = await api.put(`/counseling/${editingSession.counseling_id}`, formData);
        setAlert({
          type: 'success',
          message: res.data.message || 'Counseling session updated successfully.',
        });
      } else {
        const res = await api.post('/counseling', formData);
        setAlert({
          type: 'success',
          message: res.data.message || 'Counseling session created successfully.',
        });
      }
      setShowModal(false);
      setEditingSession(null);
      await fetchSessions(searchTerm, statusFilter);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to save counseling session.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleQuickStatus(counselingId, newStatus) {
    setAlert(null);
    try {
      const res = await api.put(`/counseling/${counselingId}`, { status: newStatus });
      setAlert({
        type: 'success',
        message: res.data.message || `Marked as ${newStatus}.`,
      });
      await fetchSessions(searchTerm, statusFilter);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update session status.',
      });
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setAlert(null);

    try {
      const res = await api.delete(`/counseling/${deleteTarget.counseling_id}`);
      setAlert({
        type: 'success',
        message: res.data.message || 'Counseling session deleted successfully.',
      });
      setDeleteTarget(null);
      await fetchSessions(searchTerm, statusFilter);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete counseling session.',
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
          <h3 className="fw-bold mb-1">Counseling Module</h3>
          <p className="text-muted mb-0">Schedule and track student admission counseling sessions</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <i className="bi bi-plus-lg me-2" />
          Schedule Session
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
              fetchSessions(searchTerm, statusFilter);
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
                  placeholder="Search by student name, ID, or counselor..."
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
                  fetchSessions(searchTerm, e.target.value);
                }}
              >
                <option value="">All Statuses</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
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
                    fetchSessions('', '');
                  }}
                >
                  Clear
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Sessions Table */}
      <div className="card border-0 shadow-sm">
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status" />
              <p className="text-muted mt-2 mb-0">Loading counseling sessions...</p>
            </div>
          ) : sessions.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-chat-square-text fs-1 d-block mb-2" />
              <p className="mb-0">No counseling sessions found.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Counselor</th>
                    <th>Session Date</th>
                    <th>Status</th>
                    <th>Notes</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map((session) => (
                    <tr key={session.counseling_id}>
                      <td>#{session.counseling_id}</td>
                      <td className="fw-medium">
                        {session.student_name} (#{session.student_id})
                      </td>
                      <td>{session.course_name || '-'}</td>
                      <td>{session.counselor_name}</td>
                      <td>{session.session_date}</td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(session.status)}`}>
                          {session.status}
                        </span>
                      </td>
                      <td className="text-muted" style={{ maxWidth: '220px' }}>
                        {session.notes || '-'}
                      </td>
                      <td className="text-end text-nowrap">
                        {session.status !== 'Completed' && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-success me-1"
                            onClick={() => handleQuickStatus(session.counseling_id, 'Completed')}
                          >
                            <i className="bi bi-check-lg me-1" />
                            Complete
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary me-1"
                          onClick={() => openEditModal(session)}
                        >
                          <i className="bi bi-pencil" />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => setDeleteTarget(session)}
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

      {/* Add / Edit Counseling Modal */}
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
                    {editingSession ? 'Edit Counseling Session' : 'Schedule Counseling Session'}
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

                  <div className="mb-3">
                    <label className="form-label fw-medium">Counselor Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Prof. Meera Sharma"
                      value={formData.counselor_name}
                      onChange={(e) =>
                        setFormData({ ...formData, counselor_name: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Session Date *</label>
                      <input
                        type="date"
                        className="form-control"
                        value={formData.session_date}
                        onChange={(e) =>
                          setFormData({ ...formData, session_date: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Status *</label>
                      <select
                        className="form-select"
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      >
                        <option value="Scheduled">Scheduled</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-0">
                    <label className="form-label fw-medium">Counseling Notes</label>
                    <textarea
                      rows="3"
                      className="form-control"
                      placeholder="Discussion summary, course guidance, or remarks"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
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
                      : editingSession
                        ? 'Update Session'
                        : 'Save Session'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Delete Counseling Session"
        message={
          deleteTarget
            ? `Are you sure you want to delete counseling session #${deleteTarget.counseling_id} for "${deleteTarget.student_name}"?`
            : ''
        }
        isProcessing={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
