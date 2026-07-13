const User=require("../models/User");

const bcrypt=require("bcryptjs");

const jwt=require("jsonwebtoken");

exports.register=async(req,res)=>{

try{

const {username,email,password}=req.body;

const exist=await User.findOne({email});

if(exist){

return res.status(400).json({

message:"User already exists"

});

}

const hash=await bcrypt.hash(password,10);

const user=new User({

username,

email,

password:hash

});

await user.save();

res.json({

message:"Registration Successful"

});

}

catch(err){

res.status(500).json({

error:err.message

});

}

}

exports.login=async(req,res)=>{

const {email,password}=req.body;

const user=await User.findOne({email});

if(!user){

return res.status(400).json({

message:"User not found"

});

}

const match=await bcrypt.compare(

password,

user.password

);

if(!match){

return res.status(400).json({

message:"Wrong Password"

});

}

const token=jwt.sign(

{

id:user._id

},

process.env.JWT_SECRET,

{

expiresIn:"7d"

}

);

res.json({

token,

userId:user._id,

username:user.username

});

}