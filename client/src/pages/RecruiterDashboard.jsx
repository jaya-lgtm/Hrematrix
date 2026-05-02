import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

// ── helpers ─────────────────────────────────────────────────────────────────
const ALL_STATUSES = ['Applied', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Offered', 'Rejected'];

const STATUS_COLORS = {
  Applied:              'bg-blue-100 text-blue-800',
  Shortlisted:          'bg-green-100 text-green-800',
  'Interview Scheduled':'bg-purple-100 text-purple-800',
  Selected:             'bg-emerald-100 text-emerald-800',
  Offered:              'bg-yellow-100 text-yellow-800',
  Rejected:             'bg-red-100 text-red-800',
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

// ── Modal wrapper ────────────────────────────────────────────────────────────
const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 px-4">
    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 relative animate-in fade-in slide-in-from-bottom-4 duration-200">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 text-xl font-bold leading-none"
        aria-label="Close"
      >
        ✕
      </button>
      <h3 className="text-lg font-bold text-gray-900 mb-5">{title}</h3>
      {children}
    </div>
  </div>
);

// ════════════════════════════════════════════════════════════════════════════
const RecruiterDashboard = () => {
  const { user } = useAuth();

  // jobs state
  const [jobs, setJobs]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [form, setForm]         = useState({
    title: '', description: '', requirements: '', company: '', location: '', salary: '', deadline: ''
  });
  const [formError, setFormError]     = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [posting, setPosting]         = useState(false);

  // applicants state
  const [selectedJob, setSelectedJob]             = useState(null);
  const [applicants, setApplicants]               = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);
  const [activeTab, setActiveTab]                 = useState('jobs');

  // interview modal state
  const [interviewTarget, setInterviewTarget] = useState(null); // application obj
  const [interviewForm, setInterviewForm]     = useState({ scheduledAt: '', mode: 'Online', location: '', notes: '' });
  const [schedulingInterview, setSchedulingInterview] = useState(false);

  // feedback modal state
  const [feedbackTarget, setFeedbackTarget] = useState(null);
  const [feedbackForm, setFeedbackForm]     = useState({ rating: 5, comments: '', decision: 'Selected' });
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  // ── fetch recruiter's jobs ────────────────────────────────────────────────
  const fetchMyJobs = async () => {
    try {
      const { data } = await API.get('/jobs/my');
      setJobs(data);
    } catch { /* silently fail */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchMyJobs(); }, []);

  // ── post new job ──────────────────────────────────────────────────────────
  const handlePostJob = async (e) => {
    e.preventDefault();
    setFormError(''); setFormSuccess(''); setPosting(true);
    try {
      const { data } = await API.post('/jobs', form);
      setJobs((prev) => [data.job, ...prev]);
      setForm({ title: '', description: '', requirements: '', company: '', location: '', salary: '', deadline: '' });
      setFormSuccess('Job posted successfully!');
      setTimeout(() => setFormSuccess(''), 3500);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to post job');
    } finally { setPosting(false); }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // ── delete job ────────────────────────────────────────────────────────────
  const handleDeleteJob = async (id) => {
    if (!window.confirm('Delete this job posting?')) return;
    try {
      await API.delete(`/jobs/${id}`);
      setJobs((prev) => prev.filter((j) => j._id !== id));
      if (selectedJob?._id === id) { setSelectedJob(null); setActiveTab('jobs'); }
    } catch { alert('Failed to delete job'); }
  };

  // ── view applicants ───────────────────────────────────────────────────────
  const handleViewApplicants = async (job) => {
    setSelectedJob(job);
    setActiveTab('applicants');
    setLoadingApplicants(true);
    try {
      const { data } = await API.get(`/applications/job/${job._id}`);
      setApplicants(data);
    } catch { setApplicants([]); }
    finally { setLoadingApplicants(false); }
  };

  // ── quick status change ───────────────────────────────────────────────────
  const handleStatusChange = async (appId, status) => {
    try {
      await API.patch(`/applications/${appId}/status`, { status });
      setApplicants((prev) => prev.map((a) => a._id === appId ? { ...a, status } : a));
    } catch { alert('Failed to update status'); }
  };

  // ── schedule interview ────────────────────────────────────────────────────
  const openInterviewModal = (app) => {
    setInterviewTarget(app);
    const existing = app.interview || {};
    setInterviewForm({
      scheduledAt: existing.scheduledAt ? new Date(existing.scheduledAt).toISOString().slice(0, 16) : '',
      mode:     existing.mode     || 'Online',
      location: existing.location || '',
      notes:    existing.notes    || '',
    });
  };

  const handleScheduleInterview = async (e) => {
    e.preventDefault();
    setSchedulingInterview(true);
    try {
      const { data } = await API.post(`/applications/${interviewTarget._id}/interview`, interviewForm);
      setApplicants((prev) => prev.map((a) => a._id === interviewTarget._id ? data.application : a));
      setInterviewTarget(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to schedule interview');
    } finally { setSchedulingInterview(false); }
  };

  // ── computed stats ────────────────────────────────────────────────────────
  const appStats = {
    total:       applicants.length,
    shortlisted: applicants.filter(a => a.status === 'Shortlisted').length,
    interviews:  applicants.filter(a => a.status === 'Interview Scheduled').length,
    selected:    applicants.filter(a => ['Selected', 'Offered'].includes(a.status)).length,
  };

  // ════════════════════════════════════════════════════════════════════════
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Recruiter Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Welcome, {user?.name}! Manage your job postings here.</p>
        </div>
        <div className="flex gap-4 text-sm text-center">
          {[
            { label: 'Jobs Posted', value: jobs.length, color: 'text-blue-600' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl border border-gray-100 shadow-sm px-5 py-3 text-center">
              <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-gray-500 text-xs mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* ── Post Job Form ────────────────────────────────────────────── */}
        <div className="lg:col-span-1">
          <div className="card sticky top-20">
            <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <span className="text-blue-600">+</span> Post a New Job
            </h2>

            {formError   && <div className="bg-red-50   text-red-700   text-sm px-3 py-2 rounded-lg mb-3">{formError}</div>}
            {formSuccess && <div className="bg-green-50 text-green-700 text-sm px-3 py-2 rounded-lg mb-3">{formSuccess}</div>}

            <form onSubmit={handlePostJob} className="space-y-3">
              {[
                { name: 'title',   placeholder: 'Job Title *',      label: 'Job Title',    required: true },
                { name: 'company', placeholder: 'Company Name *',   label: 'Company',      required: true },
                { name: 'location',placeholder: 'Location *',       label: 'Location',     required: true },
                { name: 'salary',  placeholder: 'e.g. ₹4-6 LPA',   label: 'Salary Range', required: false },
              ].map((f) => (
                <div key={f.name}>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
                  <input
                    id={`post-job-${f.name}`}
                    type="text" name={f.name}
                    placeholder={f.placeholder}
                    value={form[f.name]}
                    onChange={handleChange}
                    required={f.required}
                    className="input-field text-sm"
                  />
                </div>
              ))}

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Application Deadline</label>
                <input
                  id="post-job-deadline"
                  type="date" name="deadline"
                  value={form.deadline}
                  onChange={handleChange}
                  min={new Date().toISOString().split('T')[0]}
                  className="input-field text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Job Description *</label>
                <textarea
                  id="post-job-description"
                  name="description" placeholder="Describe the role and responsibilities..."
                  value={form.description} onChange={handleChange}
                  required rows={3} className="input-field text-sm resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Requirements</label>
                <textarea
                  id="post-job-requirements"
                  name="requirements" placeholder="e.g. 2+ years React, Node.js, MongoDB..."
                  value={form.requirements} onChange={handleChange}
                  rows={2} className="input-field text-sm resize-none"
                />
              </div>

              <button
                id="post-job-btn" type="submit" disabled={posting}
                className="btn-primary w-full text-sm py-2.5"
              >
                {posting ? 'Posting…' : '+ Post Job'}
              </button>
            </form>
          </div>
        </div>

        {/* ── Right Panel: Jobs + Applicants ──────────────────────────── */}
        <div className="lg:col-span-2">
          <div className="card">
            {/* Tabs */}
            <div className="flex border-b border-gray-200 mb-5">
              <button
                onClick={() => setActiveTab('jobs')}
                className={`pb-3 px-1 mr-6 text-sm font-medium border-b-2 transition-colors ${activeTab === 'jobs' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
              >
                My Jobs ({jobs.length})
              </button>
              {selectedJob && (
                <button
                  onClick={() => setActiveTab('applicants')}
                  className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${activeTab === 'applicants' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                  Applicants — {selectedJob.title}
                </button>
              )}
            </div>

            {/* ── Jobs Tab ──────────────────────────────────────────────── */}
            {activeTab === 'jobs' && (
              loading ? <Spinner /> :
              jobs.length === 0 ? (
                <div className="text-center py-16 text-gray-400">
                  <div className="text-5xl mb-3">📝</div>
                  <p className="font-medium text-gray-500">No jobs posted yet.</p>
                  <p className="text-sm mt-1">Use the form to post your first job.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {jobs.map((job) => (
                    <div key={job._id} className="border border-gray-100 rounded-xl p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-gray-900 text-sm">{job.title}</h3>
                          <p className="text-xs text-gray-500 mt-0.5">{job.company} · {job.location}</p>
                          <div className="flex flex-wrap gap-3 mt-1.5">
                            {job.salary && (
                              <span className="text-xs text-green-600 font-medium">💰 {job.salary}</span>
                            )}
                            {job.deadline && (
                              <span className="text-xs text-orange-500 font-medium">
                                ⏰ Deadline: {new Date(job.deadline).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                          {job.requirements && (
                            <p className="text-xs text-gray-400 mt-1 line-clamp-1">📋 {job.requirements}</p>
                          )}
                        </div>
                        <div className="flex gap-2 flex-shrink-0">
                          <button
                            id={`view-applicants-${job._id}`}
                            onClick={() => handleViewApplicants(job)}
                            className="text-xs bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg hover:bg-blue-100 font-medium transition-colors"
                          >
                            Applicants
                          </button>
                          <button
                            id={`delete-job-${job._id}`}
                            onClick={() => handleDeleteJob(job._id)}
                            className="text-xs bg-red-50 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-100 font-medium transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}

            {/* ── Applicants Tab ────────────────────────────────────────── */}
            {activeTab === 'applicants' && (
              <>
                {/* mini stats bar */}
                {!loadingApplicants && applicants.length > 0 && (
                  <div className="grid grid-cols-4 gap-3 mb-5">
                    {[
                      { label: 'Total',       value: appStats.total,       color: 'text-blue-600' },
                      { label: 'Shortlisted', value: appStats.shortlisted, color: 'text-green-600' },
                      { label: 'Interviews',  value: appStats.interviews,  color: 'text-purple-600' },
                      { label: 'Selected',    value: appStats.selected,    color: 'text-emerald-600' },
                    ].map((s) => (
                      <div key={s.label} className="text-center bg-gray-50 rounded-xl py-2 px-1">
                        <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
                        <div className="text-xs text-gray-500">{s.label}</div>
                      </div>
                    ))}
                  </div>
                )}

                {loadingApplicants ? <Spinner /> :
                  applicants.length === 0 ? (
                    <div className="text-center py-16 text-gray-400">
                      <div className="text-5xl mb-3">👥</div>
                      <p className="font-medium text-gray-500">No applicants yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {applicants.map((app) => (
                        <div key={app._id} className="border border-gray-100 rounded-xl p-4">
                          <div className="flex items-start justify-between flex-wrap gap-3">
                            {/* applicant info */}
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-gray-900 text-sm">{app.applicantId?.name}</p>
                              <p className="text-xs text-gray-500">{app.applicantId?.email} · {app.applicantId?.phone}</p>
                              <div className="flex items-center gap-3 mt-2 flex-wrap">
                                <a
                                  href={`http://localhost:5000${app.resumeUrl}`}
                                  target="_blank" rel="noopener noreferrer"
                                  className="text-xs text-blue-600 hover:underline font-medium"
                                >
                                  📄 Resume
                                </a>
                                <Badge status={app.status} />
                                {app.feedback?.rating && (
                                  <span className="text-xs text-yellow-600 font-medium">
                                    ★ {app.feedback.rating}/5
                                  </span>
                                )}
                              </div>

                              {/* interview details */}
                              {app.interview?.scheduledAt && (
                                <div className="mt-2 text-xs text-purple-700 bg-purple-50 rounded-lg px-3 py-1.5 inline-block">
                                  🗓 {new Date(app.interview.scheduledAt).toLocaleString()} ·{' '}
                                  {app.interview.mode}
                                  {app.interview.location && ` · ${app.interview.location}`}
                                </div>
                              )}

                              {/* feedback comments */}
                              {app.feedback?.comments && (
                                <p className="mt-1.5 text-xs text-gray-500 italic">
                                  "{app.feedback.comments}"
                                </p>
                              )}
                            </div>

                            {/* actions */}
                            <div className="flex flex-col gap-2 items-end flex-shrink-0">
                              {/* status quick-select */}
                              {['Selected', 'Offered'].includes(app.status) ? (
                                <div className="text-right">
                                  <span className="text-xs text-gray-500 font-medium mr-2">Decision:</span>
                                  <Badge status={app.status} />
                                </div>
                              ) : (
                                <select
                                  id={`status-select-${app._id}`}
                                  value={app.status}
                                  onChange={(e) => handleStatusChange(app._id, e.target.value)}
                                  className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                                >
                                  {['Applied', 'Shortlisted', 'Interview Scheduled', 'Rejected'].map(s => (
                                    <option key={s} value={s}>{s}</option>
                                  ))}
                                </select>
                              )}

                              {/* Step 6 — Schedule Interview */}
                              {/* Step 6 — Schedule Interview */}
                              {['Shortlisted', 'Interview Scheduled'].includes(app.status) && (
                                <button
                                  id={`schedule-interview-${app._id}`}
                                  onClick={() => openInterviewModal(app)}
                                  className="text-xs bg-purple-50 text-purple-700 px-3 py-1.5 rounded-lg hover:bg-purple-100 font-medium transition-colors"
                                >
                                  🗓 {app.interview?.scheduledAt ? 'Edit Interview' : 'Schedule Interview'}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                }
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Interview Scheduling Modal (Step 6) ──────────────────────────────── */}
      {interviewTarget && (
        <Modal
          title={`Schedule Interview — ${interviewTarget.applicantId?.name}`}
          onClose={() => setInterviewTarget(null)}
        >
          <form onSubmit={handleScheduleInterview} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time *</label>
              <input
                id="interview-datetime"
                type="datetime-local"
                value={interviewForm.scheduledAt}
                onChange={(e) => setInterviewForm({ ...interviewForm, scheduledAt: e.target.value })}
                required
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mode</label>
              <select
                id="interview-mode"
                value={interviewForm.mode}
                onChange={(e) => setInterviewForm({ ...interviewForm, mode: e.target.value })}
                className="input-field"
              >
                <option value="Online">Online</option>
                <option value="In-Person">In-Person</option>
                <option value="Phone">Phone</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {interviewForm.mode === 'Online' ? 'Meeting Link' : 'Location / Address'}
              </label>
              <input
                id="interview-location"
                type="text"
                placeholder={interviewForm.mode === 'Online' ? 'https://meet.google.com/...' : 'Office address'}
                value={interviewForm.location}
                onChange={(e) => setInterviewForm({ ...interviewForm, location: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes for Candidate</label>
              <textarea
                id="interview-notes"
                rows={2}
                placeholder="Preparation tips, topics to cover..."
                value={interviewForm.notes}
                onChange={(e) => setInterviewForm({ ...interviewForm, notes: e.target.value })}
                className="input-field resize-none"
              />
            </div>
            <div className="flex gap-3 pt-1">
              <button
                id="confirm-schedule-btn"
                type="submit" disabled={schedulingInterview}
                className="btn-primary flex-1"
              >
                {schedulingInterview ? 'Scheduling…' : '✓ Confirm Schedule'}
              </button>
              <button type="button" onClick={() => setInterviewTarget(null)} className="btn-secondary flex-1">
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

    </div>
  );
};

export default RecruiterDashboard;
