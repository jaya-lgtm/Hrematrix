const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
    jobId:       { type: mongoose.Schema.Types.ObjectId, ref: 'Job',  required: true },
    applicantId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    resumeUrl:   { type: String, required: true },

    status: {
        type: String,
        enum: ['Applied', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Offered', 'Rejected'],
        default: 'Applied',
    },

    // Step 6 — Interview Scheduling
    interview: {
        scheduledAt: { type: Date },
        mode:        { type: String, enum: ['Online', 'In-Person', 'Phone'], default: 'Online' },
        location:    { type: String, default: '' },   // link or address
        notes:       { type: String, default: '' },
    },

    // Step 7 — Interview Evaluation
    feedback: {
        rating:      { type: Number, min: 1, max: 5 },
        comments:    { type: String, default: '' },
        evaluatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
        evaluatedAt: { type: Date },
    },

    appliedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Application', applicationSchema);
