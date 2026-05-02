const express = require('express');
const router = express.Router();
const protect = require('../middleware/authmiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const { getAllJobs, createJob, getMyJobs, deleteJob } = require('../controllers/jobcontrollers');

router.get('/', getAllJobs);
router.post('/', protect, authorizeRoles('recruiter'), createJob);
router.get('/my', protect, authorizeRoles('recruiter'), getMyJobs);
router.delete('/:id', protect, authorizeRoles('recruiter'), deleteJob);

module.exports = router;
