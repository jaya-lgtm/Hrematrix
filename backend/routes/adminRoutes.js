const express = require('express');
const router  = express.Router();
const protect        = require('../middleware/authmiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const {
    getAllUsers, deleteUser,
    getAllJobsAdmin, deleteJobAdmin,
    getStats,
} = require('../controllers/admincontrollers');

router.get('/stats',         protect, authorizeRoles('admin'), getStats);
router.get('/users',         protect, authorizeRoles('admin'), getAllUsers);
router.delete('/users/:id',  protect, authorizeRoles('admin'), deleteUser);
router.get('/jobs',          protect, authorizeRoles('admin'), getAllJobsAdmin);
router.delete('/jobs/:id',   protect, authorizeRoles('admin'), deleteJobAdmin);

module.exports = router;
