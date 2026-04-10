import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Lock, Check } from 'lucide-react';
import Navbar from '../components/Navbar';
import { api, ApiError } from '../lib/api';
import { saveSession } from '../lib/auth';

export default function Login() {
  const [email, setEmail] = useState('');
  const [matKhau, setMatKhau] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await api.login({ email, mat_khau: matKhau });
      saveSession(result.token, result.user);

      if (result.user.vai_tro === 'admin') {
        window.location.href = '/admin';
        return;
      }

      window.location.href = '/dashboard';
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Dang nhap that bai';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />
      
      <div className="flex-1 flex">
        {/* Left Side - Image/Branding */}
        <div className="hidden lg:flex lg:w-1/2 relative bg-primary overflow-hidden">
          <img 
            src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80" 
            alt="Happy family" 
            className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-overlay"
            referrerPolicy="no-referrer"
          />
          <div className="relative z-10 p-16 flex flex-col justify-center h-full">
            <h2 className="font-headline font-bold text-5xl text-white mb-6">Chào mừng trở lại</h2>
            <p className="font-body text-xl text-primary-fixed-dim mb-12 max-w-md">
              Tiếp tục tìm kiếm người giúp việc tin cậy hoặc quản lý công việc của bạn.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur flex items-center justify-center">
                  <Check className="w-6 h-6 text-tertiary-fixed" />
                </div>
                <div className="text-white">
                  <h4 className="font-headline font-bold">Nhanh chóng & Tiện lợi</h4>
                  <p className="text-primary-fixed-dim text-sm">Đặt lịch chỉ trong vài thao tác</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur flex items-center justify-center">
                  <Check className="w-6 h-6 text-tertiary-fixed" />
                </div>
                <div className="text-white">
                  <h4 className="font-headline font-bold">An toàn tuyệt đối</h4>
                  <p className="text-primary-fixed-dim text-sm">Thông tin được bảo mật 100%</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-16">
          <div className="w-full max-w-md">
            <div className="text-center mb-10 lg:hidden">
              <h2 className="font-headline font-bold text-3xl text-on-surface mb-2">Chào mừng trở lại</h2>
              <p className="font-body text-on-surface-variant">Đăng nhập để tiếp tục</p>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label className="block font-label font-medium text-on-surface mb-2">Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5" />
                  <input 
                    type="email"
                    className="w-full pl-12 pr-4 py-3 bg-surface-container-lowest border border-outline-variant rounded-xl font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    placeholder="Nhập email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block font-label font-medium text-on-surface">Mật khẩu</label>
                  <Link to="#" className="font-label text-sm text-primary hover:underline">Quên mật khẩu?</Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5" />
                  <input 
                    type="password" 
                    className="w-full pl-12 pr-4 py-3 bg-surface-container-lowest border border-outline-variant rounded-xl font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    placeholder="Nhập mật khẩu"
                    value={matKhau}
                    onChange={(e) => setMatKhau(e.target.value)}
                    required
                  />
                </div>
              </div>

              {error && (
                <p className="text-sm font-body text-error">{error}</p>
              )}

              <button type="submit" disabled={loading} className="w-full bg-primary text-on-primary py-4 rounded-xl font-label font-bold text-lg hover:bg-primary/90 transition-colors shadow-md disabled:opacity-70">
                {loading ? 'Dang xu ly...' : 'Đăng nhập'}
              </button>
            </form>

            <div className="mt-8 relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-outline-variant"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-surface text-on-surface-variant font-body">Hoặc đăng nhập bằng</span>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <button className="flex items-center justify-center gap-2 py-3 px-4 border border-outline-variant rounded-xl hover:bg-surface-container-lowest transition-colors">
                <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5" referrerPolicy="no-referrer" />
                <span className="font-label font-medium text-on-surface">Google</span>
              </button>
              <button className="flex items-center justify-center gap-2 py-3 px-4 border border-outline-variant rounded-xl hover:bg-surface-container-lowest transition-colors">
                <img src="https://www.svgrepo.com/show/475647/facebook-color.svg" alt="Facebook" className="w-5 h-5" referrerPolicy="no-referrer" />
                <span className="font-label font-medium text-on-surface">Facebook</span>
              </button>
            </div>

            <p className="mt-10 text-center font-body text-on-surface-variant">
              Chưa có tài khoản? <Link to="/register" className="text-primary font-medium hover:underline">Đăng ký ngay</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
