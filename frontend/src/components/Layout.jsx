import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  const navItems = [
    { to: '/', label: 'Dashboard', icon: 'bi-speedometer2', end: true },
    { to: '/college', label: 'College', icon: 'bi-building' },
    { to: '/courses', label: 'Courses', icon: 'bi-book' },
    { to: '/students', label: 'Students', icon: 'bi-people' },
    { to: '/admissions', label: 'Admissions', icon: 'bi-file-earmark-text' },
    { to: '/counseling', label: 'Counseling', icon: 'bi-chat-square-text' },
    { to: '/documents', label: 'Documents', icon: 'bi-folder2-open' },
    { to: '/reports', label: 'Reports', icon: 'bi-bar-chart-line' },
  ];

  function renderNavLinks(onItemClick) {
    return (
      <ul className="nav flex-column flex-grow-1">
        {navItems.map((item) => (
          <li className="nav-item" key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              onClick={onItemClick}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <i className={`bi ${item.icon}`} />
              <span>{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="app-wrapper d-flex flex-column flex-lg-row">
      {/* Mobile Top Navbar */}
      <header className="d-lg-none bg-dark text-white px-3 py-2 d-flex align-items-center justify-content-between">
        <div className="d-flex align-items-center gap-2">
          <div className="college-logo-box" style={{ width: 34, height: 34, fontSize: '0.95rem' }}>
            CM
          </div>
          <span className="fw-semibold">Springfield College</span>
        </div>
        <button
          type="button"
          className="btn btn-outline-light btn-sm"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation"
        >
          <i className={`bi ${mobileMenuOpen ? 'bi-x-lg' : 'bi-list'}`} />
        </button>
      </header>

      {/* Mobile Collapsible Sidebar */}
      {mobileMenuOpen && (
        <div className="d-lg-none bg-dark text-white p-3 border-top border-secondary">
          {renderNavLinks(() => setMobileMenuOpen(false))}
          <hr className="border-secondary" />
          <button
            type="button"
            className="btn btn-outline-danger btn-sm w-100 d-flex align-items-center justify-content-center gap-2"
            onClick={handleLogout}
          >
            <i className="bi bi-box-arrow-right" />
            <span>Logout</span>
          </button>
        </div>
      )}

      {/* Desktop Left Sidebar */}
      <aside className="sidebar d-none d-lg-flex flex-column p-3">
        <div className="d-flex align-items-center gap-2 pb-3 mb-3 border-bottom border-secondary">
          <div className="college-logo-box">SC</div>
          <div>
            <div className="fw-bold lh-sm">Springfield College</div>
            <small className="text-secondary">Admin Portal</small>
          </div>
        </div>

        {renderNavLinks()}

        <div className="pt-3 mt-auto border-top border-secondary">
          <div className="small text-secondary mb-2 px-2">
            Signed in as <strong className="text-white">{user?.name || 'Admin'}</strong>
          </div>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm w-100 d-flex align-items-center justify-content-center gap-2"
            onClick={handleLogout}
          >
            <i className="bi bi-box-arrow-right" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="main-content d-flex flex-column">
        <nav className="bg-white border-bottom px-4 py-3 d-none d-lg-flex align-items-center justify-content-between">
          <span className="text-muted fw-medium">College Admission &amp; Management System</span>
          <span className="badge text-bg-light border text-dark">
            <i className="bi bi-person-circle me-1" />
            {user?.email || 'Admin'}
          </span>
        </nav>

        <main className="p-3 p-md-4 flex-grow-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
