import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import AlertMessage from '../components/AlertMessage';
import ConfirmModal from '../components/ConfirmModal';

function getTodayDateString() {
  return new Date().toISOString().slice(0, 10);
}

function getStatusBadgeClass(status) {
  if (status === 'Approved') return 'text-bg-success';
  if (status === 'Rejected') return 'text-bg-danger';
  return 'text-bg-warning';
}

export default function AdmissionsPage() {
  const [admissions, setAdmissions] = useState([]);
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    student_id: '',
    application_date: getTodayDateString(),
    status: 'Pending',
  });
  const [submitting, setSubmitting] = useState(false);

  const [selectedApplication, setSelectedApplication] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function fetchAdmissions(search = searchTerm, status = statusFilter) {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (status) params.status = status;

      const response = await api.get('/admissions', { params });
      setAdmissions(response.data);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to load admission applications.',
      });
    } finally {
      setLoading(false);
    }
  }

  async function fetchStudents() {
    try {
      const response = await api.get('/students');
      setStudents(response.data);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to load students.',
      });
    }
  }

  useEffect(() => {
    fetchAdmissions('', '');
    fetchStudents();
  }, []);

  function handleSearchSubmit(e) {
    e.preventDefault();
    fetchAdmissions(searchTerm, statusFilter);
  }

  function handleStatusFilterChange(newStatus) {
    setStatusFilter(newStatus);
    fetchAdmissions(searchTerm, newStatus);
  }

  function handleClearFilters() {
    setSearchTerm('');
    setStatusFilter('');
    fetchAdmissions('', '');
  }

  function openAddModal() {
    setFormData({
      student_id: students.length > 0 ? String(students[0].student_id) : '',
      application_date: getTodayDateString(),
      status: 'Pending',
    });
    setShowAddModal(true);
  }

  const selectedFormStudent = students.find(
    (s) => String(s.student_id) === String(formData.student_id)
  );

  async function handleAddSubmit(e) {
    e.preventDefault();
    setAlert(null);

    if (!formData.student_id || !formData.application_date) {
      setAlert({ type: 'error', message: 'Please select a student and application date.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/admissions', formData);
      setAlert({
        type: 'success',
        message: res.data.message || 'Admission application created successfully.',
      });
      setShowAddModal(false);
      await fetchAdmissions(searchTerm, statusFilter);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to create admission application.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleViewDetails(admissionId) {
    setLoadingDetails(true);
    setAlert(null);
    try {
      const res = await api.get(`/admissions/${admissionId}`);
      setSelectedApplication(res.data);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to load application details.',
      });
    } finally {
      setLoadingDetails(false);
    }
  }

  async function handleStatusUpdate(admissionId, newStatus) {
    setAlert(null);
    try {
      const res = await api.put(`/admissions/${admissionId}`, { status: newStatus });
      setAlert({
        type: 'success',
        message: res.data.message || `Admission ${newStatus.toLowerCase()} successfully.`,
      });
      if (selectedApplication && selectedApplication.admission_id === admissionId) {
        setSelectedApplication(res.data.admission);
      }
      await fetchAdmissions(searchTerm, statusFilter);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update admission status.',
      });
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setAlert(null);

    try {
      const res = await api.delete(`/admissions/${deleteTarget.admission_id}`);
      setAlert({
        type: 'success',
        message: res.data.message || 'Admission application deleted successfully.',
      });
      setDeleteTarget(null);
      await fetchAdmissions(searchTerm, statusFilter);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete admission application.',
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
          <h3 className="fw-bold mb-1">Admission Management</h3>
          <p className="text-muted mb-0">
            Review, approve, reject, and track student admission applications
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <i className="bi bi-plus-lg me-2" />
          New Admission
        </button>
      </div>

      <AlertMessage alert={alert} onClose={() => setAlert(null)} />

      {students.length === 0 && !loading && (
        <div className="alert alert-warning">
          No students registered yet. Please <Link to="/students">add a student</Link> before
          creating an admission application.
        </div>
      )}

      {/* Search and Status Filter */}
      <div className="card border-0 shadow-sm mb-3">
        <div className="card-body">
          <form onSubmit={handleSearchSubmit} className="row g-2 align-items-center">
            <div className="col-md-5">
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <i className="bi bi-search text-muted" />
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by Application ID, Student ID, name, or course..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-3">
              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) => handleStatusFilterChange(e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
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
                  onClick={handleClearFilters}
                >
                  Clear
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Admissions Table */}
      <div className="card border-0 shadow-sm">
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status" />
              <p className="text-muted mt-2 mb-0">Loading admission applications...</p>
            </div>
          ) : admissions.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-file-earmark-text fs-1 d-block mb-2" />
              <p className="mb-0">No admission applications found.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Application ID</th>
                    <th>Student ID</th>
                    <th>Student Name</th>
                    <th>Course</th>
                    <th>Application Date</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {admissions.map((admission) => (
                    <tr key={admission.admission_id}>
                      <td>#{admission.admission_id}</td>
                      <td>#{admission.student_id}</td>
                      <td className="fw-medium">{admission.student_name}</td>
                      <td>{admission.course_name || '-'}</td>
                      <td>{admission.application_date}</td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(admission.status)}`}>
                          {admission.status}
                        </span>
                      </td>
                      <td className="text-end text-nowrap">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary me-1"
                          onClick={() => handleViewDetails(admission.admission_id)}
                          disabled={loadingDetails}
                        >
                          <i className="bi bi-eye me-1" />
                          View
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-success me-1"
                          disabled={admission.status === 'Approved'}
                          onClick={() => handleStatusUpdate(admission.admission_id, 'Approved')}
                        >
                          <i className="bi bi-check-lg me-1" />
                          Approve
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-warning me-1"
                          disabled={admission.status === 'Rejected'}
                          onClick={() => handleStatusUpdate(admission.admission_id, 'Rejected')}
                        >
                          <i className="bi bi-x-lg me-1" />
                          Reject
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => setDeleteTarget(admission)}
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

      {/* Add Admission Modal */}
      {showAddModal && (
        <div className="modal d-block modal-backdrop-custom" tabIndex="-1" role="dialog" aria-modal="true">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow border-0">
              <form onSubmit={handleAddSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title">New Admission Application</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => !submitting && setShowAddModal(false)}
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
                    <label className="form-label fw-medium">Course</label>
                    <input
                      type="text"
                      className="form-control bg-light"
                      value={selectedFormStudent?.course_name || 'Select a student to view course'}
                      readOnly
                    />
                  </div>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Application Date *</label>
                      <input
                        type="date"
                        className="form-control"
                        value={formData.application_date}
                        onChange={(e) =>
                          setFormData({ ...formData, application_date: e.target.value })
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
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowAddModal(false)}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Create Application'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* View Individual Application Details Modal */}
      {selectedApplication && (
        <div className="modal d-block modal-backdrop-custom" tabIndex="-1" role="dialog" aria-modal="true">
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content shadow border-0">
              <div className="modal-header">
                <h5 className="modal-title">
                  Application Details (#{selectedApplication.admission_id})
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setSelectedApplication(null)}
                  aria-label="Close"
                />
              </div>
              <div className="modal-body">
                <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                  <div>
                    <span className="text-muted small d-block">Application Status</span>
                    <span className={`badge ${getStatusBadgeClass(selectedApplication.status)}`}>
                      {selectedApplication.status}
                    </span>
                  </div>
                  <div className="text-end">
                    <span className="text-muted small d-block">Application Date</span>
                    <strong>{selectedApplication.application_date}</strong>
                  </div>
                </div>

                <h6 className="fw-semibold text-primary mb-2">Student Information</h6>
                <div className="row g-2 mb-3 small">
                  <div className="col-sm-6">
                    <strong>Student ID:</strong> #{selectedApplication.student_id}
                  </div>
                  <div className="col-sm-6">
                    <strong>Full Name:</strong> {selectedApplication.student_name}
                  </div>
                  <div className="col-sm-6">
                    <strong>Email:</strong> {selectedApplication.student_email}
                  </div>
                  <div className="col-sm-6">
                    <strong>Phone:</strong> {selectedApplication.student_phone}
                  </div>
                  <div className="col-sm-6">
                    <strong>Gender:</strong> {selectedApplication.student_gender}
                  </div>
                  <div className="col-sm-6">
                    <strong>Date of Birth:</strong> {selectedApplication.student_dob}
                  </div>
                  <div className="col-12">
                    <strong>Address:</strong> {selectedApplication.student_address}
                  </div>
                </div>

                <h6 className="fw-semibold text-primary mb-2">Course Information</h6>
                <div className="row g-2 small">
                  <div className="col-sm-6">
                    <strong>Course:</strong> {selectedApplication.course_name || '-'}
                  </div>
                  <div className="col-sm-6">
                    <strong>Duration:</strong> {selectedApplication.course_duration || '-'}
                  </div>
                  <div className="col-sm-6">
                    <strong>Fees:</strong>{' '}
                    {selectedApplication.course_fees !== null &&
                    selectedApplication.course_fees !== undefined
                      ? Number(selectedApplication.course_fees).toLocaleString()
                      : '-'}
                  </div>
                </div>
              </div>
              <div className="modal-footer justify-content-between">
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-success btn-sm"
                    disabled={selectedApplication.status === 'Approved'}
                    onClick={() =>
                      handleStatusUpdate(selectedApplication.admission_id, 'Approved')
                    }
                  >
                    <i className="bi bi-check-lg me-1" />
                    Approve
                  </button>
                  <button
                    type="button"
                    className="btn btn-warning btn-sm"
                    disabled={selectedApplication.status === 'Rejected'}
                    onClick={() =>
                      handleStatusUpdate(selectedApplication.admission_id, 'Rejected')
                    }
                  >
                    <i className="bi bi-x-lg me-1" />
                    Reject
                  </button>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSelectedApplication(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Delete Admission Application"
        message={
          deleteTarget
            ? `Are you sure you want to delete application #${deleteTarget.admission_id} for "${deleteTarget.student_name}"?`
            : ''
        }
        isProcessing={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
