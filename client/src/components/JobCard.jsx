const JobCard = ({ job, onApply, applied }) => {
  const isExpired = job.deadline && new Date(job.deadline) < new Date();

  return (
    <div className={`card hover:shadow-md transition-all duration-200 flex flex-col ${isExpired ? 'opacity-70' : ''}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0 pr-2">
          <h3 className="text-base font-semibold text-gray-900 leading-snug">{job.title}</h3>
          <p className="text-sm text-blue-600 font-medium mt-0.5">{job.company}</p>
        </div>
        {job.salary && (
          <span className="text-xs font-semibold text-green-700 bg-green-50 border border-green-100 px-2.5 py-1 rounded-lg flex-shrink-0">
            💰 {job.salary}
          </span>
        )}
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-3">
        <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
          📍 {job.location}
        </span>
        {job.createdBy && (
          <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
            👤 {job.createdBy.name}
          </span>
        )}
        {job.deadline && (
          <span className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full ${
            isExpired ? 'bg-red-100 text-red-600' : 'bg-orange-50 text-orange-600'
          }`}>
            ⏰ {isExpired ? 'Closed' : `Deadline: ${new Date(job.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}
          </span>
        )}
      </div>

      {/* Description */}
      <p className="text-sm text-gray-600 mb-3 line-clamp-2 flex-1">{job.description}</p>

      {/* Requirements (if any) */}
      {job.requirements && (
        <p className="text-xs text-gray-400 mb-3 line-clamp-1">
          <span className="font-medium text-gray-500">Requirements:</span> {job.requirements}
        </p>
      )}

      {/* Apply Button */}
      {onApply && (
        <button
          id={`apply-job-${job._id}`}
          onClick={() => onApply(job)}
          disabled={applied || isExpired}
          className={`w-full py-2 rounded-lg text-sm font-medium transition-colors mt-auto ${
            applied
              ? 'bg-green-50 text-green-700 border border-green-200 cursor-not-allowed'
              : isExpired
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800'
          }`}
        >
          {applied ? '✓ Applied' : isExpired ? 'Closed' : 'Apply Now'}
        </button>
      )}
    </div>
  );
};

export default JobCard;
