/**
 * seedAdmin.js
 * Run ONCE to create the pre-registered admin account:
 *   node seedAdmin.js
 *
 * Uses ADMIN_* credentials from .env.
 * Safe to run again — it will skip if admin already exists.
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const User     = require('./models/user');

const seed = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        const adminEmail = process.env.ADMIN_EMAIL;
        const existing   = await User.findOne({ email: adminEmail });

        if (existing) {
            console.log(`⚠️  Admin account already exists: ${adminEmail}`);
            process.exit(0);
        }

        const hashed = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);

        await User.create({
            name:     process.env.ADMIN_NAME,
            email:    adminEmail,
            password: hashed,
            phone:    process.env.ADMIN_PHONE,
            role:     'admin',
        });

        console.log('🎉 Admin account created successfully!');
        console.log(`   Email    : ${adminEmail}`);
        console.log(`   Password : ${process.env.ADMIN_PASSWORD}`);
        console.log('\n⚠️  Change the password in .env and re-run if needed.');
    } catch (err) {
        console.error('❌ Seed failed:', err.message);
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
};

seed();
