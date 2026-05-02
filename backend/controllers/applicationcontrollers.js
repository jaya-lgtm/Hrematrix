const Application = require('../models/application');
const Job = require('../models/job');

// ── Step 4: Apply for a job ──────────────────────────────
const applyJob = async (req, res) => {
    try {
        const { jobId } = req.body;
        const job = await Job.findById(jobId);
        if (!job) return res.status(404).json({ message: 'Job not found' });

        const existingApp = await Application.findOne({ jobId, applicantId: req.user.id });
        if (existingApp) return res.status(400).json({ message: 'You have already applied for this job' });

        const resumeUrl = req.file ? `/uploads/${req.file.filename}` : null;
        if (!resumeUrl) return res.status(400).json({ message: 'Resume (PDF) is required' });

        const application = await Application.create({
            jobId,
            applicantId: req.user.id,
            resumeUrl,
            status: 'Applied',
        });
        res.status(201).json({ message: 'Application submitted successfully', application });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── Applicant: get my applications ──────────────────────
const getMyApplications = async (req, res) => {
    try {
        const applications = await Application.find({ applicantId: req.user.id })
            .populate('jobId', 'title company location salary')
            .sort({ appliedAt: -1 });
        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── Recruiter: get all applications for a job ────────────
const getJobApplications = async (req, res) => {
    try {
        const { jobId } = req.params;
        const job = await Job.findOne({ _id: jobId, createdBy: req.user.id });
        if (!job) return res.status(403).json({ message: 'Not authorized or job not found' });

        const applications = await Application.find({ jobId })
            .populate('applicantId', 'name email phone')
            .sort({ appliedAt: -1 });
        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── Step 5: Recruiter updates application status ─────────
const updateStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['Applied', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Offered', 'Rejected'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status value' });
        }
        const application = await Application.findById(req.params.id);
        if (!application) return res.status(404).json({ message: 'Application not found' });

        const job = await Job.findOne({ _id: application.jobId, createdBy: req.user.id });
        if (!job) return res.status(403).json({ message: 'Not authorized to update this application' });

        application.status = status;
        await application.save();
        res.json({ message: 'Status updated successfully', application });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── Step 6: Recruiter schedules an interview ─────────────
const scheduleInterview = async (req, res) => {
    try {
        const { scheduledAt, mode, location, notes } = req.body;
        if (!scheduledAt) return res.status(400).json({ message: 'Interview date/time is required' });

        const application = await Application.findById(req.params.id);
        if (!application) return res.status(404).json({ message: 'Application not found' });

        const job = await Job.findOne({ _id: application.jobId, createdBy: req.user.id });
        if (!job) return res.status(403).json({ message: 'Not authorized' });

        application.interview = { scheduledAt, mode: mode || 'Online', location: location || '', notes: notes || '' };
        application.status = 'Interview Scheduled';
        await application.save();

        res.json({ message: 'Interview scheduled successfully', application });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── Hiring Manager: get all shortlisted/scheduled applications ──────
const getShortlistedApplications = async (req, res) => {
    try {
        const applications = await Application.find({ 
            status: { $in: ['Shortlisted', 'Interview Scheduled', 'Selected', 'Offered'] } 
        })
            .populate('applicantId', 'name email phone')
            .populate('jobId', 'title company location salary')
            .sort({ appliedAt: -1 });
        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── Step 7: Recruiter or Hiring Manager submits feedback ──────────
const submitFeedback = async (req, res) => {
    try {
        const { rating, comments, decision } = req.body;
        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ message: 'Rating must be between 1 and 5' });
        }

        const application = await Application.findById(req.params.id);
        if (!application) return res.status(404).json({ message: 'Application not found' });

        // Authorization: Recruiter who created job OR any Hiring Manager
        if (req.user.role !== 'hiring_manager') {
            const job = await Job.findOne({ _id: application.jobId, createdBy: req.user.id });
            if (!job) return res.status(403).json({ message: 'Not authorized' });
        }

        application.feedback = {
            rating,
            comments: comments || '',
            evaluatedBy: req.user.id,
            evaluatedAt: new Date(),
        };

        const validDecisions = ['Selected', 'Offered', 'Rejected'];
        if (decision && validDecisions.includes(decision)) {
            application.status = decision;
        } else {
            application.status = 'Selected';
        }

        await application.save();
        res.json({ message: 'Feedback submitted successfully', application });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { applyJob, getMyApplications, getJobApplications, updateStatus, scheduleInterview, submitFeedback, getShortlistedApplications };

