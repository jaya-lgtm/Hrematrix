const express=require('express');
const router=express.Router();
const protect=require('../middleware/authmiddleware');
const {getUserProfile,updateUserProfile}=require('../controllers/usercontrollers');
router.get('/profile',protect,getUserProfile);
router.put('/profile',protect,updateUserProfile);
module.exports=router;