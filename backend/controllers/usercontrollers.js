const User = require('../models/user');

const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateUserProfile = async (req, res) => {
    try {
        const {
            name, email, phone,
            bio, location, skills,
            education, experience, links,
        } = req.body;

        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Basic fields
        if (name)  user.name  = name;
        if (email) user.email = email;
        if (phone) user.phone = phone;

        // Profile fields
        if (bio      !== undefined) user.bio      = bio;
        if (location !== undefined) user.location = location;
        if (skills   !== undefined) user.skills   = skills;
        if (education  !== undefined) user.education  = education;
        if (experience !== undefined) user.experience = experience;
        if (links      !== undefined) user.links      = { ...user.links, ...links };

        await user.save();

        const updatedUser = await User.findById(req.user.id).select('-password');
        res.json({ message: 'Profile updated successfully', user: updatedUser });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getUserProfile, updateUserProfile };