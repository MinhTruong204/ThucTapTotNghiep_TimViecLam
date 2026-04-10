const userModel = require('../models/user.model');

const getUserProfile = async (req, res) => {
    try {
        // Mock ID for example
        const userId = req.user?.id || 1; 
        const user = await userModel.findUserById(userId);
        
        if (!user) {
            return res.status(404).json({ message: 'Người dùng không tồn tại' });
        }
        
        res.json(user);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

module.exports = {
    getUserProfile
};
