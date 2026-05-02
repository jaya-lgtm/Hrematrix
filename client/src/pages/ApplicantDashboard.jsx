import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

// ── helpers ──────────────────────────────────────────────────────────────────
const STATUS_COLORS = {
  Applied:               'bg-blue-100   text-blue-800',
  Shortlisted:           'bg-green-100  text-green-800',
  'Interview Scheduled': 'bg-purple-100 text-purple-800',
  Selected:              'bg-emerald-100 text-emerald-800',
  Offered:               'bg-yellow-100 text-yellow-800',
  Rejected:              'bg-red-100    text-red-800',
};

const Badge = ({ status }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_COLORS[status] || 'bg-gray-100 text-gray-700'}`}>
    {status}
  </span>
);

const Spinner = () => (
  <div className="text-center py-14">
    <div className="animate-spin rounded-full h-9 w-9 border-b-2 border-blue-600 mx-auto" />
  </div>
);

// ── stat card ────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, color, icon }) => (
  <div className="card text-center hover:shadow-md transition-shadow">
    <div className="text-3xl mb-1">{icon}</div>
    <div className={`text-3xl font-bold ${color} mb-1`}>{value}</div>
    <div className="text-sm text-gray-500">{label}</div>
  </div>
);

// ════════════════════════════════════════════════════════════════════════════
const ApplicantDashboard = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [activeTab, setActiveTab]       = useState('all');

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const { data } = await API.get('/applications/my');
        setApplications(data);
      } catch { /* silently fail */ }
      finally { setLoading(false); }
    };
    fetchApplications();
  }, []);

  // ── computed stats ────────────────────────────────────────────────────────
  const stats = {
    total:       applications.length,
    shortlisted: applications.filter(a => a.status === 'Shortlisted').length,
    interviews:  applications.filter(a => a.status === 'Interview Scheduled').length,
    selected:    applications.filter(a => ['Selected', 'Offered'].includes(a.status)).length,
    rejected:    applications.filter(a => a.status === 'Rejected').length,
  };

  // ── tab filter ────────────────────────────────────────────────────────────
  const TAB_FILTERS = {
    all:       () => true,
    active:    (a) => ['Applied', 'Shortlisted', 'Interview Scheduled'].includes(a.status),
    selected:  (a) => ['Selected', 'Offered'].includes(a.status),
    rejected:  (a) => a.status === 'Rejected',
  };

  const filtered = applications.filter(TAB_FILTERS[activeTab] || (() => true));

  // ── timeline step helper ──────────────────────────────────────────────────
  // 4-step bar; both 'Selected' and 'Offered' fully fill the bar
  const STEPS = ['Applied', 'Shortlisted', 'Interview Scheduled', 'Selected / Offered'];
  const stepIndex = (status) => {
    if (status === 'Selected' || status === 'Offered') return STEPS.length - 1;
    const idx = STEPS.indexOf(status);
    return idx === -1 ? 0 : idx;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="mb-8 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">
            Welcome back, <span className="font-medium text-gray-700">{user?.name}</span>! Track all your applications here.
          </p>
        </div>
        <Link to="/jobs" className="btn-primary text-sm">Browse Jobs →</Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        <StatCard label="Total Applied"  value={stats.total}       color="text-blue-600"    icon="📋" />
        <StatCard label="Shortlisted"    value={stats.shortlisted} color="text-green-600"   icon="✅" />
        <StatCard label="Interviews"     value={stats.interviews}  color="text-purple-600"  icon="🗓" />
        <StatCard label="Selected"       value={stats.selected}    color="text-emerald-600" icon="🎉" />
        <StatCard label="Rejected"       value={stats.rejected}    color="text-red-500"     icon="❌" />
      </div>

      {/* Application list card */}
      <div className="card">
        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-5 overflow-x-auto">
          {[
            { key: 'all',      label: `All (${stats.total})` },
            { key: 'active',   label: `Active (${stats.total - stats.rejected - stats.selected})` },
            { key: 'selected', label: `Selected (${stats.selected})` },
            { key: 'rejected', label: `Rejected (${stats.rejected})` },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`pb-3 px-1 mr-6 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                activeTab === t.key
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? <Spinner /> :
          applications.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <div className="text-5xl mb-4">📭</div>
              <p className="font-medium text-gray-500">No applications yet.</p>
              <p className="text-sm mt-1">
                <Link to="/jobs" className="text-blue-600 hover:underline">Browse jobs</Link> and apply today!
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-10 text-gray-400 text-sm">No applications in this category.</div>
          ) : (
            <div className="space-y-4">
              {filtered.map((app) => (
                <div
                  key={app._id}
                  className="border border-gray-100 rounded-xl p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between flex-wrap gap-3">
                    {/* job info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-gray-900 text-sm">{app.jobId?.title || 'N/A'}</h3>
                        <Badge status={app.status} />
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {app.jobId?.company || 'N/A'} · {app.jobId?.location || 'N/A'}
                        {app.jobId?.salary && ` · ${app.jobId.salary}`}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        Applied {new Date(app.appliedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>

                      {/* Progress timeline (only for non-rejected) */}
                      {app.status !== 'Rejected' && (
                        <div className="mt-3 flex items-center gap-0 max-w-sm">
                          {STEPS.map((step, i) => {
                            const done    = i <= stepIndex(app.status);
                            const current = step === app.status;
                            return (
                              <div key={step} className="flex items-center flex-1 last:flex-none">
                                <div
                                  title={step}
                                  className={`w-2.5 h-2.5 rounded-full flex-shrink-0 border-2 transition-all ${
                                    current ? 'border-blue-600 bg-blue-600 scale-125' :
                                    done    ? 'border-blue-500 bg-blue-400' :
                                              'border-gray-300 bg-white'
                                  }`}
                                />
                                {i < STEPS.length - 1 && (
                                  <div className={`h-0.5 flex-1 ${done && stepIndex(app.status) > i ? 'bg-blue-400' : 'bg-gray-200'}`} />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Interview Details (Step 6) */}
                      {app.interview?.scheduledAt && (
                        <div className="mt-3 bg-purple-50 border border-purple-100 rounded-lg px-3 py-2 text-xs">
                          <p className="font-semibold text-purple-800 mb-1">🗓 Interview Scheduled</p>
                          <div className="text-purple-700 space-y-0.5">
                            <p>📅 {new Date(app.interview.scheduledAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                            <p>📌 Mode: {app.interview.mode}</p>
                            {app.interview.location && (
                              <p>
                                {app.interview.mode === 'Online' ? '🔗' : '📍'}{' '}
                                {app.interview.mode === 'Online'
                                  ? <a href={app.interview.location} target="_blank" rel="noopener noreferrer" className="underline text-purple-700">{app.interview.location}</a>
                                  : app.interview.location
                                }
                              </p>
                            )}
                            {app.interview.notes && <p>📝 {app.interview.notes}</p>}
                          </div>
                        </div>
                      )}

                      {/* Feedback (Step 7) */}
                      {app.feedback?.rating && (
                        <div className="mt-2 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2 text-xs">
                          <p className="font-semibold text-emerald-800 mb-0.5">
                            📝 Evaluation: {'★'.repeat(app.feedback.rating)}{'☆'.repeat(5 - app.feedback.rating)} ({app.feedback.rating}/5)
                          </p>
                          {app.feedback.comments && (
                            <p className="text-emerald-700 italic">"{app.feedback.comments}"</p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Resume link */}
                    <a
                      href={`http://localhost:5000${app.resumeUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-600 hover:underline font-medium flex-shrink-0"
                    >
                      📄 Resume
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )
        }
      </div>
    </div>
  );
};

export default ApplicantDashboard;
