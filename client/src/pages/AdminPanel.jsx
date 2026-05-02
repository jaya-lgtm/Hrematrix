import { useState, useEffect } from 'react';
import API from '../api/axios';

// ── helpers ──────────────────────────────────────────────────────────────────
const Spinner = () => (
  <div className="text-center py-14">
    <div className="animate-spin rounded-full h-9 w-9 border-b-2 border-blue-600 mx-auto" />
  </div>
);

const ROLE_COLORS = {
  admin:     'bg-purple-100 text-purple-800',
  recruiter: 'bg-blue-100   text-blue-800',
  applicant: 'bg-gray-100   text-gray-700',
};

const RoleBadge = ({ role }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${ROLE_COLORS[role] || ROLE_COLORS.applicant}`}>
    {role}
  </span>
);

const StatCard = ({ label, value, color, icon, sub }) => (
  <div className="card text-center hover:shadow-md transition-shadow">
    <div className="text-3xl mb-1">{icon}</div>
    <div className={`text-3xl font-bold ${color} mb-0.5`}>{value}</div>
    <div className="text-sm text-gray-500">{label}</div>
    {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
  </div>
);

// ════════════════════════════════════════════════════════════════════════════
const AdminPanel = () => {
  const [activeTab, setActiveTab]         = useState('users');
  const [users, setUsers]                 = useState([]);
  const [jobs,  setJobs]                  = useState([]);
  const [stats, setStats]                 = useState(null);
  const [loadingUsers, setLoadingUsers]   = useState(true);
  const [loadingJobs,  setLoadingJobs]    = useState(true);
  const [loadingStats, setLoadingStats]   = useState(true);

  // ── fetch data ────────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [uRes, jRes, sRes] = await Promise.all([
          API.get('/admin/users'),
          API.get('/admin/jobs'),
          API.get('/admin/stats'),
        ]);
        setUsers(uRes.data);
        setJobs(jRes.data);
        setStats(sRes.data);
      } catch { /* silently fail */ }
      finally {
        setLoadingUsers(false);
        setLoadingJobs(false);
        setLoadingStats(false);
      }
    };
    fetchAll();
  }, []);

  // ── delete user ───────────────────────────────────────────────────────────
  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    try {
      await API.delete(`/admin/users/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete user');
    }
  };

  // ── delete job ────────────────────────────────────────────────────────────
  const handleDeleteJob = async (id, title) => {
    if (!window.confirm(`Delete job "${title}"? This cannot be undone.`)) return;
    try {
      await API.delete(`/admin/jobs/${id}`);
      setJobs((prev) => prev.filter((j) => j._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete job');
    }
  };

  // ── computed role breakdown ───────────────────────────────────────────────
  const roleBreakdown = users.reduce((acc, u) => {
    acc[u.role] = (acc[u.role] || 0) + 1;
    return acc;
  }, {});

  // ════════════════════════════════════════════════════════════════════════
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
        <p className="text-gray-500 text-sm mt-1">Platform overview — manage users, jobs, and application pipeline.</p>
      </div>

      {/* Stats Grid */}
      {!loadingStats && stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <StatCard label="Total Users"        value={users.length}              color="text-purple-600"  icon="👥" sub={`${roleBreakdown.recruiter || 0} recruiters`} />
          <StatCard label="Total Jobs"         value={jobs.length}               color="text-blue-600"    icon="💼" />
          <StatCard label="Applications"       value={stats.totalApplications}   color="text-indigo-600"  icon="📋" />
          <StatCard label="Shortlisted"        value={stats.statsByStatus?.Shortlisted           || 0} color="text-green-600"   icon="✅" />
          <StatCard label="Interviews"         value={stats.statsByStatus?.['Interview Scheduled'] || 0} color="text-purple-600"  icon="🗓" />
          <StatCard label="Selected / Offered" value={(stats.statsByStatus?.Selected || 0) + (stats.statsByStatus?.Offered || 0)} color="text-emerald-600" icon="🎉" />
        </div>
      )}
      {loadingStats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card animate-pulse h-24 bg-gray-50" />
          ))}
        </div>
      )}

      {/* Tabs + Table */}
      <div className="card">
        <div className="flex border-b border-gray-200 mb-5">
          <button
            onClick={() => setActiveTab('users')}
            className={`pb-3 px-1 mr-6 text-sm font-medium border-b-2 transition-colors ${activeTab === 'users' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            All Users ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('jobs')}
            className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${activeTab === 'jobs' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            All Jobs ({jobs.length})
          </button>
        </div>

        {/* ── Users Table ───────────────────────────────────────────────────── */}
        {activeTab === 'users' && (
          loadingUsers ? <Spinner /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-3 pr-4 font-semibold text-gray-600">Name</th>
                    <th className="text-left py-3 pr-4 font-semibold text-gray-600">Email</th>
                    <th className="text-left py-3 pr-4 font-semibold text-gray-600">Phone</th>
                    <th className="text-left py-3 pr-4 font-semibold text-gray-600">Role</th>
                    <th className="text-left py-3 pr-4 font-semibold text-gray-600">Joined</th>
                    <th className="text-left py-3 font-semibold text-gray-600">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="py-3 pr-4 font-medium text-gray-900">{u.name}</td>
                      <td className="py-3 pr-4 text-gray-600">{u.email}</td>
                      <td className="py-3 pr-4 text-gray-600">{u.phone}</td>
                      <td className="py-3 pr-4"><RoleBadge role={u.role} /></td>
                      <td className="py-3 pr-4 text-gray-400 text-xs">
                        {new Date(u.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="py-3">
                        {u.role !== 'admin' && (
                          <button
                            id={`delete-user-${u._id}`}
                            onClick={() => handleDeleteUser(u._id, u.name)}
                            className="text-xs text-red-600 hover:text-red-800 font-medium hover:underline"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}

        {/* ── Jobs Table ────────────────────────────────────────────────────── */}
        {activeTab === 'jobs' && (
          loadingJobs ? <Spinner /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-3 pr-4 font-semibold text-gray-600">Title</th>
                    <th className="text-left py-3 pr-4 font-semibold text-gray-600">Company</th>
                    <th className="text-left py-3 pr-4 font-semibold text-gray-600">Location</th>
                    <th className="text-left py-3 pr-4 font-semibold text-gray-600">Posted By</th>
                    <th className="text-left py-3 pr-4 font-semibold text-gray-600">Deadline</th>
                    <th className="text-left py-3 font-semibold text-gray-600">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((j) => (
                    <tr key={j._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="py-3 pr-4 font-medium text-gray-900">{j.title}</td>
                      <td className="py-3 pr-4 text-gray-600">{j.company}</td>
                      <td className="py-3 pr-4 text-gray-600">{j.location}</td>
                      <td className="py-3 pr-4 text-gray-600">{j.createdBy?.name || 'N/A'}</td>
                      <td className="py-3 pr-4 text-xs text-gray-400">
                        {j.deadline
                          ? new Date(j.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                          : '—'}
                      </td>
                      <td className="py-3">
                        <button
                          id={`admin-delete-job-${j._id}`}
                          onClick={() => handleDeleteJob(j._id, j.title)}
                          className="text-xs text-red-600 hover:text-red-800 font-medium hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
