const mongoose = require('mongoose');

const educationSchema = new mongoose.Schema({
    degree:      { type: String },
    institution: { type: String },
    startYear:   { type: String },
    endYear:     { type: String },
    grade:       { type: String },
}, { _id: true });

const experienceSchema = new mongoose.Schema({
    title:       { type: String },
    company:     { type: String },
    startDate:   { type: String },
    endDate:     { type: String },
    description: { type: String },
}, { _id: true });

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    phone: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ['applicant', 'recruiter', 'admin', 'hiring_manager'],
        default: 'applicant',
    },

    // ── Profile fields (applicant) ─────────────────────────
    bio:            { type: String, default: '' },
    location:       { type: String, default: '' },
    skills:         { type: [String], default: [] },
    education:      { type: [educationSchema], default: [] },
    experience:     { type: [experienceSchema], default: [] },
    links: {
        linkedin:   { type: String, default: '' },
        github:     { type: String, default: '' },
        portfolio:  { type: String, default: '' },
    },
}, { timestamps: true });

module.exports = mongoose.model('user', userSchema);