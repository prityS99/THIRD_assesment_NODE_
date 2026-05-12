const jwt = require("jsonwebtoken");


const authCheck = async (req, res, next) => {

  try {

    let token =
      req.cookies?.token ||
      req.body?.token ||
      req.query?.token ||
      req.headers["x-access-token"] ||
      req.headers["authorization"];

    if (!token) {

      req.flash("error", "Please login first");

      return res.status(401).json({
        success: false,
        message: "Token is required",
      });
    }

    if (token.startsWith("Bearer ")) {
      token = token.split(" ")[1];
    }
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET_KEY
    );

    req.user = decoded;
    next();

  } catch (error) {

    console.log(error);

    req.flash("error", "Invalid or expired token");

    return res.status(401).json({
      success: false,
      message: "Invalid token",
    });
  }
};

module.exports = authCheck;



// const jwt=require('jsonwebtoken');


// const authCheck=async(req,res,next)=>{
//     const token=req.body?.token||req.query?.token||req.headers['x-access-token']||req.headers['authorization'];
//     if(!token){
//         return res.status(400).json({
//             status:false,
//             message:'Token is required for access this page'
//         })
//     }
//     try{
//         const decoded=jwt.verify(token,process.env.JWT_SECRET_KEY);
//         req.user=decoded;
//         //console.log('afterlogin user',req.user);
//     }catch(err){
//         return res.status(400).json({
//             status:false,
//             message:"invalid token"
//         })
//     }
//     return next();


// }


// module.exports= authCheck