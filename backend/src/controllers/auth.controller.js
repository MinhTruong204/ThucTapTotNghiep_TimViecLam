const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/user.model');

const register = async (req, res) => {
    try {
        const { ho_ten, email, mat_khau, so_dien_thoai, vai_tro } = req.body;

        // Validation cơ bản
        if (!ho_ten || !email || !mat_khau || !vai_tro) {
            return res.status(400).json({ message: 'Vui lòng điền đầy đủ các trường bắt buộc' });
        }

        // Kiểm tra xem vai_tro có hợp lệ không
        const validRoles = ['customer', 'helper'];
        if (!validRoles.includes(vai_tro)) {
            return res.status(400).json({ message: 'Vai trò không hợp lệ' });
        }

        // Kiểm tra email tồn tại
        const existingUser = await userModel.findUserByEmail(email);
        if (existingUser) {
            return res.status(409).json({ message: 'Email đã được sử dụng' });
        }

        // Tạo user (lưu trực tiếp mật khẩu không mã hóa)
        const newUser = await userModel.createUser(ho_ten, email, mat_khau, so_dien_thoai, vai_tro);

        res.status(201).json({
            message: 'Đăng ký thành công',
            user: {
                id: newUser.id,
                ho_ten: newUser.ho_ten,
                email: newUser.email,
                vai_tro: newUser.vai_tro
            }
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: 'Lỗi server khi đăng ký' });
    }
};

const login = async (req, res) => {
    try {
        const { email, mat_khau } = req.body;

        if (!email || !mat_khau) {
            return res.status(400).json({ message: 'Vui lòng cung cấp email và mật khẩu' });
        }

        // Tìm user theo email
        const user = await userModel.findUserByEmail(email);
        if (!user) {
            return res.status(401).json({ message: 'Email hoặc mật khẩu không chính xác' });
        }

        // So sánh mật khẩu bằng chuỗi gốc
        if (mat_khau !== user.mat_khau) {
            return res.status(401).json({ message: 'Email hoặc mật khẩu không chính xác' });
        }

        // Tạo JWT Token
        const payload = {
            id: user.id,
            email: user.email,
            vai_tro: user.vai_tro
        };
        const secret = process.env.JWT_SECRET || 'default_jwt_secret';
        const token = jwt.sign(payload, secret, { expiresIn: '1d' });

        res.json({
            message: 'Đăng nhập thành công',
            token,
            user: {
                id: user.id,
                ho_ten: user.ho_ten,
                email: user.email,
                vai_tro: user.vai_tro
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Lỗi server khi đăng nhập' });
    }
};

module.exports = {
    register,
    login
};
