import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import AlertMessage from '../components/AlertMessage';
import ConfirmModal from '../components/ConfirmModal';

const EMPTY_FORM = {
  full_name: '',
  email: '',
  phone: '',
  dob: '',
  gender: 'Male',
  address: '',
  course_id: '',
};

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function fetchStudents(query = searchTerm) {
    setLoading(true);
    try {
      const response = await api.get('/students', {
        params: query.trim() ? { search: query.trim() } : {},
      });
      setStudents(response.data);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to load students.',
      });
    } finally {
      setLoading(false);
    }
  }

  async function fetchCourses() {
    try {
      const response = await api.get('/courses');
      setCourses(response.data);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to load courses.',
      });
    }
  }

  useEffect(() => {
    fetchStudents('');
    fetchCourses();
  }, []);

  function handleSearchSubmit(e) {
    e.preventDefault();
    fetchStudents(searchTerm);
  }

  function handleClearSearch() {
    setSearchTerm('');
    fetchStudents('');
  }

  function openAddModal() {
    setEditingStudent(null);
    setFormData({
      ...EMPTY_FORM,
      course_id: courses.length > 0 ? String(courses[0].course_id) : '',
    });
    setShowFormModal(true);
  }

  function openEditModal(student) {
    setEditingStudent(student);
    setFormData({
      full_name: student.full_name || '',
      email: student.email || '',
      phone: student.phone || '',
      dob: student.dob ? student.dob.slice(0, 10) : '',
      gender: student.gender || 'Male',
      address: student.address || '',
      course_id: student.course_id ? String(student.course_id) : '',
    });
    setShowFormModal(true);
  }

  function closeFormModal() {
    if (submitting) return;
    setShowFormModal(false);
    setEditingStudent(null);
    setFormData(EMPTY_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setAlert(null);

    if (
      !formData.full_name.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.dob ||
      !formData.gender ||
      !formData.address.trim() ||
      !formData.course_id
    ) {
      setAlert({ type: 'error', message: 'Please fill in all required student fields.' });
      return;
    }

    setSubmitting(true);
    try {
      if (editingStudent) {
        const res = await api.put(`/students/${editingStudent.student_id}`, formData);
        setAlert({ type: 'success', message: res.data.message || 'Student updated successfully.' });
      } else {
        const res = await api.post('/students', formData);
        setAlert({ type: 'success', message: res.data.message || 'Student added successfully.' });
      }
      setShowFormModal(false);
      setEditingStudent(null);
      setFormData(EMPTY_FORM);
      await fetchStudents(searchTerm);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to save student.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setAlert(null);

    try {
      const res = await api.delete(`/students/${deleteTarget.student_id}`);
      setAlert({ type: 'success', message: res.data.message || 'Student deleted successfully.' });
      setDeleteTarget(null);
      await fetchStudents(searchTerm);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete student.',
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
          <h3 className="fw-bold mb-1">Student Management</h3>
          <p className="text-muted mb-0">Manage registered students and their enrolled courses</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <i className="bi bi-person-plus me-2" />
          Add Student
        </button>
      </div>

      <AlertMessage alert={alert} onClose={() => setAlert(null)} />

      {courses.length === 0 && !loading && (
        <div className="alert alert-warning">
          No courses exist yet. Please <Link to="/courses">add a course</Link> before adding
          students.
        </div>
      )}

      {/* Search Bar */}
      <div className="card border-0 shadow-sm mb-3">
        <div className="card-body">
          <form onSubmit={handleSearchSubmit} className="row g-2 align-items-center">
            <div className="col-md-6">
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <i className="bi bi-search text-muted" />
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by student name or student ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="col-auto">
              <button type="submit" className="btn btn-outline-primary">
                Search
              </button>
            </div>
            {searchTerm && (
              <div className="col-auto">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={handleClearSearch}
                >
                  Clear
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Students Table */}
      <div className="card border-0 shadow-sm">
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status" />
              <p className="text-muted mt-2 mb-0">Loading students...</p>
            </div>
          ) : students.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-people fs-1 d-block mb-2" />
              <p className="mb-0">No students found.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Student ID</th>
                    <th>Full Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>DOB</th>
                    <th>Gender</th>
                    <th>Course</th>
                    <th>Address</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.student_id}>
                      <td>#{student.student_id}</td>
                      <td className="fw-medium">{student.full_name}</td>
                      <td>{student.email}</td>
                      <td>{student.phone}</td>
                      <td>{student.dob}</td>
                      <td>{student.gender}</td>
                      <td>{student.course_name || '-'}</td>
                      <td className="text-muted" style={{ maxWidth: '200px' }}>
                        {student.address}
                      </td>
                      <td className="text-end text-nowrap">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary me-2"
                          onClick={() => openEditModal(student)}
                        >
                          <i className="bi bi-pencil me-1" />
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => setDeleteTarget(student)}
                        >
                          <i className="bi bi-trash me-1" />
                          Delete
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

      {/* Add / Edit Student Modal */}
      {showFormModal && (
        <div className="modal d-block modal-backdrop-custom" tabIndex="-1" role="dialog" aria-modal="true">
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content shadow border-0">
              <form onSubmit={handleSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title">
                    {editingStudent
                      ? `Edit Student (#${editingStudent.student_id})`
                      : 'Add New Student'}
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={closeFormModal}
                    disabled={submitting}
                    aria-label="Close"
                  />
                </div>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Full Name *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.full_name}
                        onChange={(e) =>
                          setFormData({ ...formData, full_name: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Email *</label>
                      <input
                        type="email"
                        className="form-control"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Phone Number *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Date of Birth *</label>
                      <input
                        type="date"
                        className="form-control"
                        value={formData.dob}
                        onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Gender *</label>
                      <select
                        className="form-select"
                        value={formData.gender}
                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                        required
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Course *</label>
                      <select
                        className="form-select"
                        value={formData.course_id}
                        onChange={(e) => setFormData({ ...formData, course_id: e.target.value })}
                        required
                      >
                        <option value="">Select a course</option>
                        {courses.map((course) => (
                          <option key={course.course_id} value={course.course_id}>
                            {course.course_name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-medium">Address *</label>
                      <textarea
                        rows="2"
                        className="form-control"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={closeFormModal}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting
                      ? 'Saving...'
                      : editingStudent
                        ? 'Update Student'
                        : 'Save Student'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Delete Student"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.full_name}" (#${deleteTarget.student_id})? This will also remove any associated admission applications.`
            : ''
        }
        isProcessing={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
