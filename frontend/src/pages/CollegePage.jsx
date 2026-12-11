import { useEffect, useState } from 'react';
import api from '../services/api';
import AlertMessage from '../components/AlertMessage';
import ConfirmModal from '../components/ConfirmModal';

const EMPTY_PROFILE = {
  college_name: '',
  college_code: '',
  email: '',
  phone: '',
  address: '',
  website: '',
  established_year: '',
};

const EMPTY_DEPT = {
  department_name: '',
  department_code: '',
  hod_name: '',
  description: '',
};

export default function CollegePage() {
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [savingProfile, setSavingProfile] = useState(false);

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  const [showDeptModal, setShowDeptModal] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [deptForm, setDeptForm] = useState(EMPTY_DEPT);
  const [submittingDept, setSubmittingDept] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadCollegeData() {
    setLoading(true);
    try {
      const [profileRes, deptsRes] = await Promise.all([
        api.get('/college/profile'),
        api.get('/college/departments'),
      ]);
      if (profileRes.data) {
        setProfile({
          college_name: profileRes.data.college_name || '',
          college_code: profileRes.data.college_code || '',
          email: profileRes.data.email || '',
          phone: profileRes.data.phone || '',
          address: profileRes.data.address || '',
          website: profileRes.data.website || '',
          established_year: profileRes.data.established_year || '',
        });
      }
      setDepartments(deptsRes.data);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to load college details.',
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCollegeData();
  }, []);

  async function handleSaveProfile(e) {
    e.preventDefault();
    setAlert(null);

    if (
      !profile.college_name.trim() ||
      !profile.college_code.trim() ||
      !profile.email.trim() ||
      !profile.phone.trim() ||
      !profile.address.trim()
    ) {
      setAlert({ type: 'error', message: 'Please fill in all required college profile fields.' });
      return;
    }

    setSavingProfile(true);
    try {
      const res = await api.put('/college/profile', profile);
      setAlert({
        type: 'success',
        message: res.data.message || 'College profile updated successfully.',
      });
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update college profile.',
      });
    } finally {
      setSavingProfile(false);
    }
  }

  function openAddDeptModal() {
    setEditingDept(null);
    setDeptForm(EMPTY_DEPT);
    setShowDeptModal(true);
  }

  function openEditDeptModal(dept) {
    setEditingDept(dept);
    setDeptForm({
      department_name: dept.department_name || '',
      department_code: dept.department_code || '',
      hod_name: dept.hod_name || '',
      description: dept.description || '',
    });
    setShowDeptModal(true);
  }

  async function handleDeptSubmit(e) {
    e.preventDefault();
    setAlert(null);

    if (
      !deptForm.department_name.trim() ||
      !deptForm.department_code.trim() ||
      !deptForm.hod_name.trim()
    ) {
      setAlert({ type: 'error', message: 'Please fill in all required department fields.' });
      return;
    }

    setSubmittingDept(true);
    try {
      if (editingDept) {
        const res = await api.put(
          `/college/departments/${editingDept.department_id}`,
          deptForm
        );
        setAlert({
          type: 'success',
          message: res.data.message || 'Department updated successfully.',
        });
      } else {
        const res = await api.post('/college/departments', deptForm);
        setAlert({
          type: 'success',
          message: res.data.message || 'Department added successfully.',
        });
      }
      setShowDeptModal(false);
      setEditingDept(null);
      setDeptForm(EMPTY_DEPT);
      await loadCollegeData();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to save department.',
      });
    } finally {
      setSubmittingDept(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setAlert(null);

    try {
      const res = await api.delete(`/college/departments/${deleteTarget.department_id}`);
      setAlert({
        type: 'success',
        message: res.data.message || 'Department deleted successfully.',
      });
      setDeleteTarget(null);
      await loadCollegeData();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete department.',
      });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="mb-4">
        <h3 className="fw-bold mb-1">College Management</h3>
        <p className="text-muted mb-0">Manage college profile information and academic departments</p>
      </div>

      <AlertMessage alert={alert} onClose={() => setAlert(null)} />

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
          <p className="text-muted mt-2 mb-0">Loading college details...</p>
        </div>
      ) : (
        <div className="row g-4">
          {/* College Profile Card */}
          <div className="col-12">
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white py-3">
                <h5 className="mb-0 fw-semibold">
                  <i className="bi bi-building me-2 text-primary" />
                  College Profile
                </h5>
              </div>
              <div className="card-body">
                <form onSubmit={handleSaveProfile}>
                  <div className="row g-3">
                    <div className="col-md-5">
                      <label className="form-label fw-medium">College Name *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={profile.college_name}
                        onChange={(e) =>
                          setProfile({ ...profile, college_name: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label fw-medium">College Code *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={profile.college_code}
                        onChange={(e) =>
                          setProfile({ ...profile, college_code: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label fw-medium">Established Year</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. 1998"
                        value={profile.established_year}
                        onChange={(e) =>
                          setProfile({ ...profile, established_year: e.target.value })
                        }
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label fw-medium">Email *</label>
                      <input
                        type="email"
                        className="form-control"
                        value={profile.email}
                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label fw-medium">Phone *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={profile.phone}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label fw-medium">Website</label>
                      <input
                        type="text"
                        className="form-control"
                        value={profile.website}
                        onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-medium">Address *</label>
                      <textarea
                        rows="2"
                        className="form-control"
                        value={profile.address}
                        onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="mt-3 text-end">
                    <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                      {savingProfile ? 'Saving...' : 'Save College Profile'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* Departments Table Card */}
          <div className="col-12">
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                <h5 className="mb-0 fw-semibold">
                  <i className="bi bi-diagram-3 me-2 text-primary" />
                  Departments
                </h5>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={openAddDeptModal}
                >
                  <i className="bi bi-plus-lg me-1" />
                  Add Department
                </button>
              </div>
              <div className="card-body p-0">
                {departments.length === 0 ? (
                  <div className="text-center py-4 text-muted">
                    <p className="mb-0">No departments added yet.</p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Code</th>
                          <th>Department Name</th>
                          <th>HOD Name</th>
                          <th>Description</th>
                          <th className="text-end">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {departments.map((dept) => (
                          <tr key={dept.department_id}>
                            <td>
                              <span className="badge text-bg-light border text-dark">
                                {dept.department_code}
                              </span>
                            </td>
                            <td className="fw-medium">{dept.department_name}</td>
                            <td>{dept.hod_name}</td>
                            <td className="text-muted">{dept.description || '-'}</td>
                            <td className="text-end text-nowrap">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-primary me-2"
                                onClick={() => openEditDeptModal(dept)}
                              >
                                <i className="bi bi-pencil me-1" />
                                Edit
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => setDeleteTarget(dept)}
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
          </div>
        </div>
      )}

      {/* Add / Edit Department Modal */}
      {showDeptModal && (
        <div
          className="modal d-block modal-backdrop-custom"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow border-0">
              <form onSubmit={handleDeptSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title">
                    {editingDept ? 'Edit Department' : 'Add New Department'}
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => !submittingDept && setShowDeptModal(false)}
                    disabled={submittingDept}
                    aria-label="Close"
                  />
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label fw-medium">Department Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Computer Science"
                      value={deptForm.department_name}
                      onChange={(e) =>
                        setDeptForm({ ...deptForm, department_name: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="row g-3 mb-3">
                    <div className="col-md-5">
                      <label className="form-label fw-medium">Department Code *</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. CSE"
                        value={deptForm.department_code}
                        onChange={(e) =>
                          setDeptForm({ ...deptForm, department_code: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-md-7">
                      <label className="form-label fw-medium">HOD Name *</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. Dr. Alan Turing"
                        value={deptForm.hod_name}
                        onChange={(e) =>
                          setDeptForm({ ...deptForm, hod_name: e.target.value })
                        }
                        required
                      />
                    </div>
                  </div>
                  <div className="mb-0">
                    <label className="form-label fw-medium">Description</label>
                    <textarea
                      rows="3"
                      className="form-control"
                      placeholder="Brief department description"
                      value={deptForm.description}
                      onChange={(e) =>
                        setDeptForm({ ...deptForm, description: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowDeptModal(false)}
                    disabled={submittingDept}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={submittingDept}>
                    {submittingDept
                      ? 'Saving...'
                      : editingDept
                        ? 'Update Department'
                        : 'Save Department'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Delete Department"
        message={
          deleteTarget
            ? `Are you sure you want to delete department "${deleteTarget.department_name}"?`
            : ''
        }
        isProcessing={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
