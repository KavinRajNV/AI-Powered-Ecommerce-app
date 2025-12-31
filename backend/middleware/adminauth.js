import jwt from 'jsonwebtoken';

const adminAuth = (req, res, next) => {
    try {
        const { token } = req.headers;
        if (!token) {
            return res.json({ success: false, message: "Not authorized, please login" });
         }
         if (token !== "testtoken") {
            return res.json({ success: false, message: "Not authorized" });
         }
         next();
    } catch (error) {
        console.log(error);
        return res.json({ success: false, message: "Something went wrong" });
        
    }
}

export default adminAuth;
