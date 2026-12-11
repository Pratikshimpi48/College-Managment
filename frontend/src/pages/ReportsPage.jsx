import { useEffect, useState } from 'react';
import api from '../services/api';
import AlertMessage from '../components/AlertMessage';

function downloadCsv(filename, headers, rows) {
  const escapeCell = (value) => {
    const str = value === null || value === undefined ? '' : String(value);
    return `"${str.replace(/"/g, '""')}"`;
  };
  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ];
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const [reportData, setReportData] = useState({
    courseReport: [],
    counselingSummary: { total: 0, scheduled: 0, completed: 0, cancelled: 0 },
    documentSummary: { total: 0, pending: 0, verified: 0, rejected: 0 },
    admissionReport: [],
  });
  const [statusFilter, setStatusFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  async function fetchReports(status = statusFilter, from = fromDate, to = toDate) {
    setLoading(true);
    try {
      const params = {};
      if (status) params.status = status;
      if (from) params.from = from;
      if (to) params.to = to;

      const res = await api.get('/reports/summary', { params });
      setReportData(res.data);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to load reports.',
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchReports('', '', '');
  }, []);

  function handleExportCoursesCsv() {
    downloadCsv(
      'course-wise-report.csv',
      ['Course ID', 'Course Name', 'Duration', 'Fees', 'Students', 'Total Admissions', 'Approved', 'Pending', 'Rejected'],
      reportData.courseReport.map((c) => [
        c.course_id,
        c.course_name,
        c.duration,
        c.fees,
        c.total_students,
        c.total_admissions,
        c.approved_count,
        c.pending_count,
        c.rejected_count,
      ])
    );
  }

  function handleExportAdmissionsCsv() {
    downloadCsv(
      'admissions-report.csv',
      ['Application ID', 'Student ID', 'Student Name', 'Email', 'Phone', 'Course', 'Application Date', 'Status'],
      reportData.admissionReport.map((a) => [
        a.admission_id,
        a.student_id,
        a.student_name,
        a.student_email,
        a.student_phone,
        a.course_name || '-',
        a.application_date,
        a.status,
      ])
    );
  }

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h3 className="fw-bold mb-1">Reports Module</h3>
          <p className="text-muted mb-0">
            View course-wise enrollments, admission reports, and verification summaries
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline-secondary d-print-none"
          onClick={() => window.print()}
        >
          <i className="bi bi-printer me-2" />
          Print Report
        </button>
      </div>

      <AlertMessage alert={alert} onClose={() => setAlert(null)} />

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
          <p className="text-muted mt-2 mb-0">Generating reports...</p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-4">
          {/* Counseling & Document Summary Cards */}
          <div className="row g-3">
            <div className="col-md-6">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <h6 className="fw-semibold text-primary mb-3">
                    <i className="bi bi-chat-square-text me-2" />
                    Counseling Summary
                  </h6>
                  <div className="row text-center g-2">
                    <div className="col-3">
                      <div className="fs-4 fw-bold">{reportData.counselingSummary.total}</div>
                      <small className="text-muted">Total</small>
                    </div>
                    <div className="col-3">
                      <div className="fs-4 fw-bold text-warning">
                        {reportData.counselingSummary.scheduled}
                      </div>
                      <small className="text-muted">Scheduled</small>
                    </div>
                    <div className="col-3">
                      <div className="fs-4 fw-bold text-success">
                        {reportData.counselingSummary.completed}
                      </div>
                      <small className="text-muted">Completed</small>
                    </div>
                    <div className="col-3">
                      <div className="fs-4 fw-bold text-danger">
                        {reportData.counselingSummary.cancelled}
                      </div>
                      <small className="text-muted">Cancelled</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <h6 className="fw-semibold text-primary mb-3">
                    <i className="bi bi-folder2-open me-2" />
                    Document Verification Summary
                  </h6>
                  <div className="row text-center g-2">
                    <div className="col-3">
                      <div className="fs-4 fw-bold">{reportData.documentSummary.total}</div>
                      <small className="text-muted">Total</small>
                    </div>
                    <div className="col-3">
                      <div className="fs-4 fw-bold text-warning">
                        {reportData.documentSummary.pending}
                      </div>
                      <small className="text-muted">Pending</small>
                    </div>
                    <div className="col-3">
                      <div className="fs-4 fw-bold text-success">
                        {reportData.documentSummary.verified}
                      </div>
                      <small className="text-muted">Verified</small>
                    </div>
                    <div className="col-3">
                      <div className="fs-4 fw-bold text-danger">
                        {reportData.documentSummary.rejected}
                      </div>
                      <small className="text-muted">Rejected</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Course-wise Enrollment Report */}
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
              <h5 className="mb-0 fw-semibold">Course-Wise Enrollment &amp; Admissions</h5>
              <button
                type="button"
                className="btn btn-sm btn-outline-primary d-print-none"
                disabled={reportData.courseReport.length === 0}
                onClick={handleExportCoursesCsv}
              >
                <i className="bi bi-download me-1" />
                Export CSV
              </button>
            </div>
            <div className="card-body p-0">
              {reportData.courseReport.length === 0 ? (
                <div className="text-center py-4 text-muted">No courses available.</div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Course</th>
                        <th>Duration</th>
                        <th>Fees</th>
                        <th>Students</th>
                        <th>Total Applications</th>
                        <th>Approved</th>
                        <th>Pending</th>
                        <th>Rejected</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.courseReport.map((course) => (
                        <tr key={course.course_id}>
                          <td className="fw-medium">{course.course_name}</td>
                          <td>{course.duration}</td>
                          <td>{Number(course.fees).toLocaleString()}</td>
                          <td>{course.total_students}</td>
                          <td>{course.total_admissions}</td>
                          <td className="text-success fw-semibold">{course.approved_count}</td>
                          <td className="text-warning fw-semibold">{course.pending_count}</td>
                          <td className="text-danger fw-semibold">{course.rejected_count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Filterable Admissions Report */}
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
              <h5 className="mb-0 fw-semibold">Admission Applications Report</h5>
              <button
                type="button"
                className="btn btn-sm btn-outline-primary d-print-none"
                disabled={reportData.admissionReport.length === 0}
                onClick={handleExportAdmissionsCsv}
              >
                <i className="bi bi-download me-1" />
                Export CSV
              </button>
            </div>
            <div className="card-body border-bottom d-print-none">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  fetchReports(statusFilter, fromDate, toDate);
                }}
                className="row g-2 align-items-end"
              >
                <div className="col-md-3">
                  <label className="form-label small fw-medium mb-1">Status</label>
                  <select
                    className="form-select form-select-sm"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-medium mb-1">From Date</label>
                  <input
                    type="date"
                    className="form-control form-control-sm"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-medium mb-1">To Date</label>
                  <input
                    type="date"
                    className="form-control form-control-sm"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                  />
                </div>
                <div className="col-auto">
                  <button type="submit" className="btn btn-sm btn-primary">
                    Apply Filters
                  </button>
                </div>
                {(statusFilter || fromDate || toDate) && (
                  <div className="col-auto">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => {
                        setStatusFilter('');
                        setFromDate('');
                        setToDate('');
                        fetchReports('', '', '');
                      }}
                    >
                      Reset
                    </button>
                  </div>
                )}
              </form>
            </div>
            <div className="card-body p-0">
              {reportData.admissionReport.length === 0 ? (
                <div className="text-center py-4 text-muted">
                  No admission records match the selected filters.
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>App ID</th>
                        <th>Student ID</th>
                        <th>Student Name</th>
                        <th>Email</th>
                        <th>Course</th>
                        <th>Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.admissionReport.map((item) => (
                        <tr key={item.admission_id}>
                          <td>#{item.admission_id}</td>
                          <td>#{item.student_id}</td>
                          <td className="fw-medium">{item.student_name}</td>
                          <td>{item.student_email}</td>
                          <td>{item.course_name || '-'}</td>
                          <td>{item.application_date}</td>
                          <td>
                            <span
                              className={`badge ${
                                item.status === 'Approved'
                                  ? 'text-bg-success'
                                  : item.status === 'Rejected'
                                    ? 'text-bg-danger'
                                    : 'text-bg-warning'
                              }`}
                            >
                              {item.status}
                            </span>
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
      )}
    </div>
  );
}
