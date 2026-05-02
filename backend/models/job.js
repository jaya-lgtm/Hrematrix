const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
    title:        { type: String, required: true },
    description:  { type: String, required: true },
    requirements: { type: String, default: '' },   // Step 3: job requirements
    company:      { type: String, required: true },
    location:     { type: String, required: true },
    salary:       { type: String },
    deadline:     { type: Date },                  // Step 3: application deadline
    createdBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Job', jobSchema);
