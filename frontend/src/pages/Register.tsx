import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Mail, Lock, ShieldCheck, Briefcase } from 'lucide-react';
import Navbar from '../components/Navbar';
import { api, ApiError } from '../lib/api';
import { saveSession } from '../lib/auth';

export default function Register() {
  const [role, setRole] = useState<'customer' | 'helper'>('customer');
  const [hoTen, setHoTen] = useState('');
  const [soDienThoai, setSoDienThoai] = useState('');
  const [email, setEmail] = useState('');
  const [matKhau, setMatKhau] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // Step 1: Đăng ký
      const registerResult = await api.register({
        ho_ten: hoTen,
        email,
        mat_khau: matKhau,
        so_dien_thoai: soDienThoai,
        vai_tro: role,
      });
      setSuccess(registerResult.message || 'Đăng ký thành công! Đang đăng nhập...');

      // Step 2: Tự động đăng nhập sau 1.5s
      setTimeout(async () => {
        try {
          const loginResult = await api.login({ email, mat_khau: matKhau });
          saveSession(loginResult.token, loginResult.user);

          // Step 3: Redirect dựa trên role
          if (role === 'helper') {
            // Helper vừa đăng ký xong, redirect đến step tiếp theo hoặc dashboard
            window.location.href = '/dashboard';
          } else {
            // Customer redirect đến dashboard
            window.location.href = '/dashboard';
          }
        } catch (loginErr) {
          const message = loginErr instanceof ApiError ? loginErr.message : 'Đăng nhập tự động thất bại, vui lòng đăng nhập thủ công';
          setError(message);
        }
      }, 1500);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Đăng ký thất bại';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />
      
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-2xl bg-surface-container-lowest rounded-3xl shadow-xl border border-outline-variant overflow-hidden">
          <div className="p-8 sm:p-12">
            <div className="text-center mb-10">
              <h2 className="font-headline font-bold text-3xl text-on-surface mb-2">Tạo tài khoản của bạn</h2>
              <p className="font-body text-on-surface-variant">Tham gia cộng đồng HomeCare ngay hôm nay</p>
            </div>

            {/* Role Selection */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <button 
                onClick={() => setRole('customer')}
                className={`p-4 rounded-2xl border-2 text-center transition-all ${
                  role === 'customer' 
                    ? 'border-primary bg-primary-fixed/30' 
                    : 'border-outline-variant hover:border-primary/50'
                }`}
              >
                <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center mb-3 ${
                  role === 'customer' ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface-variant'
                }`}>
                  <User className="w-6 h-6" />
                </div>
                <h3 className="font-headline font-bold text-on-surface mb-1">Tôi muốn thuê</h3>
                <p className="font-body text-xs text-on-surface-variant">Tìm người giúp việc</p>
              </button>

              <button 
                onClick={() => setRole('helper')}
                className={`p-4 rounded-2xl border-2 text-center transition-all ${
                  role === 'helper' 
                    ? 'border-primary bg-primary-fixed/30' 
                    : 'border-outline-variant hover:border-primary/50'
                }`}
              >
                <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center mb-3 ${
                  role === 'helper' ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface-variant'
                }`}>
                  <Briefcase className="w-6 h-6" />
                </div>
                <h3 className="font-headline font-bold text-on-surface mb-1">Tôi muốn làm</h3>
                <p className="font-body text-xs text-on-surface-variant">Trở thành đối tác</p>
              </button>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block font-label font-medium text-on-surface mb-2">Họ và tên</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5" />
                    <input 
                      type="text" 
                      className="w-full pl-12 pr-4 py-3 bg-surface border border-outline-variant rounded-xl font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                      placeholder="VD: Nguyễn Văn A"
                      value={hoTen}
                      onChange={(e) => setHoTen(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-label font-medium text-on-surface mb-2">Số điện thoại</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant font-body">+84</span>
                    <input 
                      type="tel" 
                      className="w-full pl-14 pr-4 py-3 bg-surface border border-outline-variant rounded-xl font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                      placeholder="Nhập số điện thoại"
                      value={soDienThoai}
                      onChange={(e) => setSoDienThoai(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-label font-medium text-on-surface mb-2">Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5" />
                  <input 
                    type="email" 
                    className="w-full pl-12 pr-4 py-3 bg-surface border border-outline-variant rounded-xl font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    placeholder="Nhập địa chỉ email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-label font-medium text-on-surface mb-2">Mật khẩu</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5" />
                  <input 
                    type="password" 
                    className="w-full pl-12 pr-4 py-3 bg-surface border border-outline-variant rounded-xl font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    placeholder="Tạo mật khẩu (ít nhất 8 ký tự)"
                    value={matKhau}
                    onChange={(e) => setMatKhau(e.target.value)}
                    required
                  />
                </div>
              </div>

              {error && <p className="text-sm font-body text-error">{error}</p>}
              {success && <p className="text-sm font-body text-primary">{success}</p>}

              <div className="flex items-start gap-3 pt-2">
                <input 
                  type="checkbox" 
                  id="terms" 
                  className="mt-1 w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary"
                />
                <label htmlFor="terms" className="font-body text-sm text-on-surface-variant">
                  Tôi đồng ý với các <Link to="#" className="text-primary hover:underline">Điều khoản dịch vụ</Link> và <Link to="#" className="text-primary hover:underline">Chính sách bảo mật</Link> của HomeCare.
                </label>
              </div>

              <button type="submit" disabled={loading || !!success} className="w-full bg-primary text-on-primary py-4 rounded-xl font-label font-bold text-lg hover:bg-primary/90 transition-colors shadow-md mt-4 disabled:opacity-70">
                {success ? '✓ Đăng ký thành công! Đang đăng nhập...' : loading ? 'Đang xử lý...' : 'Đăng ký tài khoản'}
              </button>
            </form>

            <div className="mt-8 flex items-center justify-center gap-6 text-sm">
              <div className="flex items-center gap-2 text-on-surface-variant">
                <ShieldCheck className="w-4 h-4 text-tertiary" />
                <span>Bảo mật thông tin</span>
              </div>
              <div className="flex items-center gap-2 text-on-surface-variant">
                <ShieldCheck className="w-4 h-4 text-tertiary" />
                <span>Xác minh nhanh chóng</span>
              </div>
            </div>

            <p className="mt-8 text-center font-body text-on-surface-variant">
              Đã có tài khoản? <Link to="/login" className="text-primary font-medium hover:underline">Đăng nhập</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
