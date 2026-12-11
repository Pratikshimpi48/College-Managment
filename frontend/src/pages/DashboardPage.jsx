import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import AlertMessage from '../components/AlertMessage';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalAdmissions: 0,
    pendingAdmissions: 0,
    approvedAdmissions: 0,
    rejectedAdmissions: 0,
  });
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await api.get('/dashboard/stats');
        setStats(response.data);
      } catch (err) {
        setAlert({
          type: 'error',
          message: err.response?.data?.message || 'Failed to load dashboard statistics.',
        });
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  const cards = [
    {
      title: 'Total Students',
      value: stats.totalStudents,
      icon: 'bi-people-fill',
      bg: 'bg-primary-subtle text-primary',
    },
    {
      title: 'Total Admissions',
      value: stats.totalAdmissions,
      icon: 'bi-file-earmark-text-fill',
      bg: 'bg-info-subtle text-info',
    },
    {
      title: 'Pending Admissions',
      value: stats.pendingAdmissions,
      icon: 'bi-hourglass-split',
      bg: 'bg-warning-subtle text-warning',
    },
    {
      title: 'Approved Admissions',
      value: stats.approvedAdmissions,
      icon: 'bi-check-circle-fill',
      bg: 'bg-success-subtle text-success',
    },
    {
      title: 'Rejected Admissions',
      value: stats.rejectedAdmissions,
      icon: 'bi-x-circle-fill',
      bg: 'bg-danger-subtle text-danger',
    },
  ];

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h3 className="fw-bold mb-1">Admin Dashboard</h3>
          <p className="text-muted mb-0">Overview of students and admission applications</p>
        </div>
      </div>

      <AlertMessage alert={alert} onClose={() => setAlert(null)} />

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
          <p className="text-muted mt-2 mb-0">Loading statistics...</p>
        </div>
      ) : (
        <>
          <div className="row g-3 mb-4">
            {cards.map((card) => (
              <div className="col-12 col-sm-6 col-xl-4" key={card.title}>
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body d-flex align-items-center justify-content-between p-4">
                    <div>
                      <div className="text-muted small fw-medium mb-1">{card.title}</div>
                      <div className="fs-2 fw-bold">{card.value}</div>
                    </div>
                    <div className={`stat-card-icon ${card.bg}`}>
                      <i className={`bi ${card.icon}`} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h5 className="fw-semibold mb-3">Quick Navigation</h5>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/courses" className="btn btn-outline-primary">
                  <i className="bi bi-book me-2" />
                  Manage Courses
                </Link>
                <Link to="/students" className="btn btn-outline-primary">
                  <i className="bi bi-people me-2" />
                  Manage Students
                </Link>
                <Link to="/admissions" className="btn btn-outline-primary">
                  <i className="bi bi-file-earmark-text me-2" />
                  Manage Admissions
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
