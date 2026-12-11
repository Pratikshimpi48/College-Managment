import { useEffect, useState } from 'react';
import api from '../services/api';
import AlertMessage from '../components/AlertMessage';
import ConfirmModal from '../components/ConfirmModal';

const EMPTY_FORM = {
  course_name: '',
  duration: '',
  fees: '',
  description: '',
};

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function fetchCourses() {
    setLoading(true);
    try {
      const response = await api.get('/courses');
      setCourses(response.data);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to load courses.',
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCourses();
  }, []);

  function openAddModal() {
    setEditingCourse(null);
    setFormData(EMPTY_FORM);
    setShowFormModal(true);
  }

  function openEditModal(course) {
    setEditingCourse(course);
    setFormData({
      course_name: course.course_name || '',
      duration: course.duration || '',
      fees: course.fees ?? '',
      description: course.description || '',
    });
    setShowFormModal(true);
  }

  function closeFormModal() {
    if (submitting) return;
    setShowFormModal(false);
    setEditingCourse(null);
    setFormData(EMPTY_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setAlert(null);

    if (!formData.course_name.trim() || !formData.duration.trim() || formData.fees === '') {
      setAlert({ type: 'error', message: 'Please fill in all required course fields.' });
      return;
    }

    setSubmitting(true);
    try {
      if (editingCourse) {
        const res = await api.put(`/courses/${editingCourse.course_id}`, formData);
        setAlert({ type: 'success', message: res.data.message || 'Course updated successfully.' });
      } else {
        const res = await api.post('/courses', formData);
        setAlert({ type: 'success', message: res.data.message || 'Course added successfully.' });
      }
      setShowFormModal(false);
      setEditingCourse(null);
      setFormData(EMPTY_FORM);
      await fetchCourses();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to save course.',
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
      const res = await api.delete(`/courses/${deleteTarget.course_id}`);
      setAlert({ type: 'success', message: res.data.message || 'Course deleted successfully.' });
      setDeleteTarget(null);
      await fetchCourses();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete course.',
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
          <h3 className="fw-bold mb-1">Course Management</h3>
          <p className="text-muted mb-0">Add, view, edit, and delete college courses</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <i className="bi bi-plus-lg me-2" />
          Add Course
        </button>
      </div>

      <AlertMessage alert={alert} onClose={() => setAlert(null)} />

      <div className="card border-0 shadow-sm">
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status" />
              <p className="text-muted mt-2 mb-0">Loading courses...</p>
            </div>
          ) : courses.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-book fs-1 d-block mb-2" />
              <p className="mb-0">No courses found. Click &quot;Add Course&quot; to create one.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Course ID</th>
                    <th>Course Name</th>
                    <th>Duration</th>
                    <th>Fees</th>
                    <th>Description</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((course) => (
                    <tr key={course.course_id}>
                      <td>#{course.course_id}</td>
                      <td className="fw-medium">{course.course_name}</td>
                      <td>{course.duration}</td>
                      <td>{Number(course.fees).toLocaleString()}</td>
                      <td className="text-muted" style={{ maxWidth: '280px' }}>
                        {course.description || '-'}
                      </td>
                      <td className="text-end text-nowrap">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary me-2"
                          onClick={() => openEditModal(course)}
                        >
                          <i className="bi bi-pencil me-1" />
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => setDeleteTarget(course)}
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

      {/* Add / Edit Course Modal */}
      {showFormModal && (
        <div className="modal d-block modal-backdrop-custom" tabIndex="-1" role="dialog" aria-modal="true">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow border-0">
              <form onSubmit={handleSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title">
                    {editingCourse ? 'Edit Course' : 'Add New Course'}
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
                  <div className="mb-3">
                    <label className="form-label fw-medium">Course Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. B.Sc. Computer Science"
                      value={formData.course_name}
                      onChange={(e) =>
                        setFormData({ ...formData, course_name: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Duration *</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. 3 Years"
                        value={formData.duration}
                        onChange={(e) =>
                          setFormData({ ...formData, duration: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Fees *</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className="form-control"
                        placeholder="e.g. 45000"
                        value={formData.fees}
                        onChange={(e) => setFormData({ ...formData, fees: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="mb-0">
                    <label className="form-label fw-medium">Description</label>
                    <textarea
                      rows="3"
                      className="form-control"
                      placeholder="Brief course description"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                    />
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
                      : editingCourse
                        ? 'Update Course'
                        : 'Save Course'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Delete Course"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.course_name}"?`
            : ''
        }
        isProcessing={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
