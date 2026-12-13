const jwt=require("jsonwebtoken");
const dotenv=require("dotenv");
dotenv.config();
exports.adminmiddleware=(req,res,next)=>{
    try{
        const authorization = req.headers.authorization;
        const token = authorization?.startsWith("Bearer ") ? authorization.slice(7) : null;
        if(!token){
            return res.status(401).json({message:"Unauthorized access"})
        }
        const decoded=jwt.verify(token,process.env.JWT_SECRET_KEY);
        if (!decoded.adminid) {
            return res.status(403).json({ message: "Admin access required" });
        }
        req.adminId=decoded.adminid;
        next();

    }catch(err){
        res.status(401).json({ message: "Invalid or expired admin token" });
    }
}
