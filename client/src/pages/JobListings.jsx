import { useState, useEffect } from 'react';
import JobCard from '../components/JobCard';
import API from '../api/axios';

const JobListings = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [appliedJobs, setAppliedJobs] = useState(new Set());
  const [applyModal, setApplyModal] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [applying, setApplying] = useState(false);
  const [toast, setToast] = useState('');

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (location) params.location = location;
      const { data } = await API.get('/jobs', { params });
      setJobs(data);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  };

  const fetchMyApplications = async () => {
    try {
      const { data } = await API.get('/applications/my');
      const ids = new Set(data.map((a) => a.jobId?._id));
      setAppliedJobs(ids);
    } catch {
      // silently fail
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchMyApplications();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleApply = async () => {
    if (!resumeFile) return;
    setApplying(true);
    try {
      const formData = new FormData();
      formData.append('jobId', applyModal._id);
      formData.append('resume', resumeFile);
      await API.post('/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setAppliedJobs((prev) => new Set([...prev, applyModal._id]));
      setToast('Application submitted successfully!');
      setApplyModal(null);
      setResumeFile(null);
      setTimeout(() => setToast(''), 3000);
    } catch (err) {
      setToast(err.response?.data?.message || 'Failed to apply');
      setTimeout(() => setToast(''), 3000);
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Toast */}
      {toast && (
        <div className="fixed top-20 right-4 z-50 bg-gray-900 text-white text-sm px-4 py-3 rounded-lg shadow-lg">
          {toast}
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Browse Jobs</h1>
        <p className="text-gray-500 text-sm">Find the perfect opportunity for you</p>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="card mb-6 flex flex-col sm:flex-row gap-3">
        <input
          id="job-search-input"
          type="text"
          placeholder="Search by title or company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field flex-1"
        />
        <input
          id="job-location-input"
          type="text"
          placeholder="Location..."
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="input-field sm:w-48"
        />
        <button id="job-search-btn" type="submit" className="btn-primary whitespace-nowrap">
          Search
        </button>
        <button
          type="button"
          onClick={() => { setSearch(''); setLocation(''); setTimeout(fetchJobs, 100); }}
          className="btn-secondary whitespace-nowrap"
        >
          Clear
        </button>
      </form>

      {/* Job Grid */}
      {loading ? (
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <div className="text-5xl mb-4">📭</div>
          <p className="font-medium">No jobs found matching your criteria.</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-4">{jobs.length} job{jobs.length !== 1 ? 's' : ''} found</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {jobs.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                applied={appliedJobs.has(job._id)}
                onApply={(j) => setApplyModal(j)}
              />
            ))}
          </div>
        </>
      )}

      {/* Apply Modal */}
      {applyModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-bold text-gray-900 mb-1">Apply for {applyModal.title}</h2>
            <p className="text-sm text-gray-500 mb-4">{applyModal.company} · {applyModal.location}</p>
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-2">Upload Resume (PDF only, max 5MB)</label>
              <input
                id="resume-upload-input"
                type="file"
                accept=".pdf"
                onChange={(e) => setResumeFile(e.target.files[0])}
                className="block w-full text-sm text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
              />
            </div>
            <div className="flex gap-3">
              <button
                id="apply-submit-btn"
                onClick={handleApply}
                disabled={!resumeFile || applying}
                className="btn-primary flex-1 text-sm py-2.5"
              >
                {applying ? 'Submitting...' : 'Submit Application'}
              </button>
              <button
                onClick={() => { setApplyModal(null); setResumeFile(null); }}
                className="btn-secondary flex-1 text-sm py-2.5"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobListings;
