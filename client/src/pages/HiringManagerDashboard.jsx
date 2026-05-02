import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

const STATUS_COLORS = {
  Shortlisted:           'bg-green-100  text-green-800 border border-green-200',
  'Interview Scheduled': 'bg-purple-100 text-purple-800 border border-purple-200',
  Selected:              'bg-emerald-100 text-emerald-800 border border-emerald-200',
  Offered:               'bg-yellow-100 text-yellow-800 border border-yellow-200',
  Rejected:              'bg-red-100    text-red-800    border border-red-200',
};

const Badge = ({ status }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_COLORS[status] || 'bg-gray-100 text-gray-700'}`}>
    {status}
  </span>
);

const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 px-4">
    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 relative animate-in">
      <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 text-xl font-bold">✕</button>
      <h3 className="text-lg font-bold text-gray-900 mb-5">{title}</h3>
      {children}
    </div>
  </div>
);

const HiringManagerDashboard = () => {
  const { user } = useAuth();
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Feedback modal state
  const [feedbackTarget, setFeedbackTarget] = useState(null);
  const [feedbackForm, setFeedbackForm] = useState({ rating: 5, comments: '', decision: 'Selected' });
  const [submitting, setSubmitting] = useState(false);

  const fetchShortlisted = async () => {
    try {
      const { data } = await API.get('/applications/shortlisted');
      setCandidates(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShortlisted();
  }, []);

  const openFeedbackModal = (app) => {
    setFeedbackTarget(app);
    setFeedbackForm({
      rating: app.feedback?.rating || 5,
      comments: app.feedback?.comments || '',
      decision: app.status === 'Interview Scheduled' ? 'Selected' : app.status,
    });
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await API.post(`/applications/${feedbackTarget._id}/feedback`, feedbackForm);
      setCandidates((prev) => prev.map((c) => c._id === feedbackTarget._id ? data.application : c));
      setFeedbackTarget(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Hiring Manager Workspace</h1>
          <p className="text-gray-500 text-sm mt-1">Reviewing shortlisted talent for HireMatrix.</p>
        </div>
        <div className="hidden sm:flex items-center gap-3">
          <div className="text-right">
            <div className="text-sm font-semibold text-gray-900">{user?.name}</div>
            <div className="text-xs text-blue-600 font-medium">Hiring Manager</div>
          </div>
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-900">1. View Shortlisted Candidates</h2>
          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Step 2 of Flow</span>
        </div>
        
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-sm text-gray-400 mt-4">Loading candidate pipeline...</p>
          </div>
        ) : candidates.length === 0 ? (
          <div className="text-center py-24 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
            <div className="text-6xl mb-4">📂</div>
            <p className="font-semibold text-gray-600 text-lg">No candidates for review yet</p>
            <p className="text-sm text-gray-400 mt-1 max-w-sm mx-auto">
              Once recruiters shortlist candidates and schedule interviews, they will appear here for your evaluation.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {candidates.map((app) => (
              <div key={app._id} className="group border border-gray-100 rounded-2xl p-5 hover:border-blue-200 hover:shadow-md transition-all bg-white">
                <div className="flex items-start justify-between flex-wrap gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-bold text-gray-900 text-base">{app.applicantId?.name}</h3>
                      <Badge status={app.status} />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-y-1 gap-x-6 text-sm text-gray-500 mb-4">
                      <div className="flex items-center gap-2">📧 {app.applicantId?.email}</div>
                      <div className="flex items-center gap-2">📞 {app.applicantId?.phone}</div>
                      <div className="flex items-center gap-2 col-span-full">💼 <span className="font-medium text-gray-700">{app.jobId?.title}</span> · {app.jobId?.company}</div>
                    </div>
                    
                    <div className="flex flex-wrap gap-3">
                      {app.interview?.scheduledAt && (
                        <div className="text-xs text-purple-700 bg-purple-50 rounded-xl px-4 py-2 border border-purple-100 font-medium">
                          📅 2. Conduct Interview: {new Date(app.interview.scheduledAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })} ({app.interview.mode})
                        </div>
                      )}
                      
                      {app.feedback?.rating && (
                        <div className="text-xs text-emerald-700 bg-emerald-50 rounded-xl px-4 py-2 border border-emerald-100 font-medium">
                          📝 3. Feedback Given: {'★'.repeat(app.feedback.rating)}{'☆'.repeat(5-app.feedback.rating)}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-3 items-end">
                    <a 
                      href={`http://localhost:5000${app.resumeUrl}`} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="btn-secondary text-xs flex items-center gap-2 py-2"
                    >
                      <span>📄 View Resume</span>
                    </a>
                    <button
                      onClick={() => openFeedbackModal(app)}
                      className="bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors text-sm font-semibold shadow-sm hover:shadow shadow-blue-200"
                    >
                      {app.feedback?.rating ? 'Update Feedback' : '3. Provide Feedback'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Feedback Modal */}
      {feedbackTarget && (
        <Modal
          title={`Provide Feedback — ${feedbackTarget.applicantId?.name}`}
          onClose={() => setFeedbackTarget(null)}
        >
          <form onSubmit={handleSubmitFeedback} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Interview Rating (1-5)</label>
              <input
                type="number"
                min="1" max="5"
                value={feedbackForm.rating}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, rating: Number(e.target.value) })}
                required
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Final Decision</label>
              <select
                value={feedbackForm.decision}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, decision: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Selected">Selected</option>
                <option value="Offered">Offered</option>
                <option value="Rejected">Rejected</option>
                <option value="Interview Scheduled">Keep as Interview Scheduled</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Interview Comments</label>
              <textarea
                rows={3}
                placeholder="Strengths, weaknesses, overall impression..."
                value={feedbackForm.comments}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, comments: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="submit" disabled={submitting}
                className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
              >
                {submitting ? 'Submitting...' : 'Submit Feedback'}
              </button>
              <button
                type="button" onClick={() => setFeedbackTarget(null)}
                className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-lg text-sm font-semibold hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default HiringManagerDashboard;
