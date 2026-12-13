const mongoose=require("mongoose");
  
const userSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true},
    email:{
        type:String,
        required:true,
        lowercase:true,
        trim:true},
    password:{
        type:String,
        select:false},
    emailVerified:{
        type:Boolean,
        default:false},
    otp: String,
    otpExpiry: Date,
},{timestamps:true})
module.exports=mongoose.model("User",userSchema)
