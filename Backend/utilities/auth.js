import jwt from 'jsonwebtoken';

export function requireAuth (req, res, next){
    const access_token = req.headers.authorization?.split(" ")[1];
    if (!access_token){
        return res.status(401).json({
            message: "Access token is required"
        })
    }
    try {
        const decoded = jwt.verify(access_token, process.env.JWT_SECRET);
        // Attach full user info for controllers
        req.user = { id: decoded.user_id, role: decoded.role };
        next();
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired access token"
        })
        
    }
}

export function requireRole (allowedRoles){
    return function (req, res, next){
    const access_token= req.headers.authorization?.split(" ")[1]
    if (!access_token){
        return res.status(401).json({
            message: "Unauthorized access"
        })
    }
    try {
        const decoded= jwt.verify(access_token, process.env.JWT_SECRET);
        // Handle both single role string and array of roles
        const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
        const roleExists= roles.includes(decoded.role);
        if (!roleExists){
            return res.status(403).json({
                message: "Forbidden access"
            })
        }
        req.user = { id: decoded.user_id, role: decoded.role };
        next();
    } catch (error) {
        return res.status(401).json({
            message: "Unauthorized access"
        })
    }
    }
} 