const jwt=require("jsonwebtoken");
const dotenv=require("dotenv");
dotenv.config();
exports.emailMiddleware=(req,res,next)=>{
    try{
        const authorization = req.headers.authorization;
        const token = authorization?.startsWith("Bearer ") ? authorization.slice(7) : null;
        if(!token){
            return res.status(401).json({message:"Unauthorized access"})
        }
        const decoded=jwt.verify(token,process.env.JWT_SECRET_KEY);
        req.userId=decoded._id;
        req.useremail=decoded.email;
        next();

    }catch(err){
        res.status(500).json({ message: err.message });
    }
}
