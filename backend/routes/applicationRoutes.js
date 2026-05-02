const express = require('express');
const router = express.Router();
const protect = require('../middleware/authmiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const upload = require('../middleware/uploadMiddleware');
const {
    applyJob, getMyApplications, getJobApplications,
    updateStatus, scheduleInterview, submitFeedback, getShortlistedApplications
} = require('../controllers/applicationcontrollers');

router.post('/',              protect, authorizeRoles('applicant'), upload.single('resume'), applyJob);
router.get('/my',             protect, authorizeRoles('applicant'), getMyApplications);
router.get('/shortlisted',    protect, authorizeRoles('hiring_manager'), getShortlistedApplications);
router.get('/job/:jobId',     protect, authorizeRoles('recruiter'), getJobApplications);
router.patch('/:id/status',   protect, authorizeRoles('recruiter'), updateStatus);
router.post('/:id/interview', protect, authorizeRoles('recruiter'), scheduleInterview);  // Step 6
router.post('/:id/feedback',  protect, authorizeRoles('recruiter', 'hiring_manager'), submitFeedback);     // Step 7 & 8

module.exports = router;

