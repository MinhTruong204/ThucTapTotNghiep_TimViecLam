const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    // Basic placeholder for check auth token
    const token = req.headers.authorization?.split(' ')[1]; // Format: Bearer <token>
    
    if (!token) {
        return res.status(401).json({ message: 'Không được phép truy cập, vui lòng đăng nhập.' });
    }

    try {
        const secret = process.env.JWT_SECRET || 'default_jwt_secret';
        const decoded = jwt.verify(token, secret);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(403).json({ message: 'Token không hợp lệ hoặc đã hết hạn.' });
    }
};

module.exports = authMiddleware;
