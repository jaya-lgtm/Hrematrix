const User   = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');

const registerUser = async (req, res) => {
    try {
        const { name, email, password, phone, role } = req.body;

        // ── Security: admin can never be registered via this endpoint ──
        if (role === 'admin') {
            return res.status(403).json({
                message: 'Admin accounts cannot be created via registration.',
            });
        }

        // Only allow known roles; default to 'applicant' for anything else
        let safeRole = 'applicant';
        if (role === 'recruiter') safeRole = 'recruiter';
        if (role === 'hiring_manager') safeRole = 'hiring_manager';

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            phone,
            role: safeRole,
        });

        res.status(201).json({ message: 'User registered successfully.', newUser });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


const loginUser=async(req,res)=>{
    try{
        const{email,password}=req.body;
        const user=await User.findOne({email});
        if(!user){
            return res.status(400).json({message:"user not found"});

        }
        const ismatch=await bcrypt.compare(password,user.password);
        if(!ismatch){
            return res.status(400).json({message:"invalid credentials"});
        }

       const token = jwt.sign(
  { id: user._id, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: "1d" }
);
        res.json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    }catch(error){
        res.status(500).json({message:error.message});
    }
    
}
module.exports={registerUser,loginUser};