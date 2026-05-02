const User        = require('../models/user');
const Job         = require('../models/job');
const Application = require('../models/application');

// ── Get all users ───────────────────────────────────────
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── Delete a user (cannot delete self) ──────────────────
const deleteUser = async (req, res) => {
    try {
        if (req.params.id === req.user.id) {
            return res.status(400).json({ message: 'You cannot delete your own account' });
        }
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── Get all jobs ─────────────────────────────────────────
const getAllJobsAdmin = async (req, res) => {
    try {
        const jobs = await Job.find()
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 });
        res.json(jobs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── Delete any job ───────────────────────────────────────
const deleteJobAdmin = async (req, res) => {
    try {
        const job = await Job.findByIdAndDelete(req.params.id);
        if (!job) return res.status(404).json({ message: 'Job not found' });
        res.json({ message: 'Job deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── Platform-wide stats ──────────────────────────────────
const getStats = async (req, res) => {
    try {
        const [totalUsers, totalJobs, totalApplications, statusCounts] = await Promise.all([
            User.countDocuments(),
            Job.countDocuments(),
            Application.countDocuments(),
            Application.aggregate([
                { $group: { _id: '$status', count: { $sum: 1 } } }
            ]),
        ]);
        const statsByStatus = {};
        statusCounts.forEach(({ _id, count }) => { statsByStatus[_id] = count; });

        res.json({ totalUsers, totalJobs, totalApplications, statsByStatus });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getAllUsers, deleteUser, getAllJobsAdmin, deleteJobAdmin, getStats };
