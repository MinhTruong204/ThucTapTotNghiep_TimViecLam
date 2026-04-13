import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, Menu, X } from 'lucide-react';
import { clearSession, getCurrentUser } from '../lib/auth';

interface NavbarProps {
  transparent?: boolean;
}

export default function Navbar({ transparent = false }: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const user = getCurrentUser();

  const navClass = transparent
    ? "absolute top-0 left-0 right-0 z-50 bg-transparent"
    : "sticky top-0 z-50 bg-surface-container-lowest border-b border-outline-variant";

  const textClass = transparent ? "text-white" : "text-on-surface";
  const btnClass = transparent 
    ? "text-white border-white hover:bg-white/10" 
    : "text-primary border-outline hover:bg-surface-container";

  return (
    <nav className={navClass}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className={`font-headline font-bold text-2xl tracking-tight ${textClass}`}>
              HomeCare
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {(!user || user?.vai_tro === 'customer') && (
              <>
                <Link to="/search" className={`font-label font-medium hover:opacity-80 transition-opacity ${textClass}`}>
                  Tìm người giúp việc
                </Link>
                <Link to="/booking/create" className={`font-label font-medium hover:opacity-80 transition-opacity ${textClass}`}>
                  Tạo công việc
                </Link>
                <Link to="/register-helper/step-1" className={`font-label font-medium hover:opacity-80 transition-opacity ${textClass}`}>
                  Trở thành người giúp việc
                </Link>
              </>
            )}
            
            <div className="flex items-center space-x-4">
              <button className={`flex items-center space-x-1 font-label font-medium ${textClass}`}>
                <Globe className="w-5 h-5" />
                <span>VN</span>
              </button>
              {user ? (
                <>
                  <Link to={user.vai_tro === 'admin' ? '/admin' : '/dashboard'} className={`font-label font-medium hover:opacity-80 transition-opacity ${textClass}`}>
                    {user.vai_tro === 'admin' ? 'Quản trị' : 'Bảng điều khiển'}
                  </Link>
                  <button
                    onClick={() => {
                      clearSession();
                      window.location.href = '/login';
                    }}
                    className={`px-6 py-2.5 rounded-full border font-label font-medium transition-colors ${btnClass}`}
                  >
                    Đăng xuất
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className={`font-label font-medium hover:opacity-80 transition-opacity ${textClass}`}>
                    Đăng nhập
                  </Link>
                  <Link to="/register" className={`px-6 py-2.5 rounded-full border font-label font-medium transition-colors ${btnClass}`}>
                    Đăng ký
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`${textClass} hover:opacity-80`}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-surface-container-lowest border-b border-outline-variant absolute w-full">
          <div className="px-4 pt-2 pb-6 space-y-4">
            {(!user || user?.vai_tro === 'customer') && (
              <>
                <Link to="/search" className="block font-label font-medium text-on-surface py-2">
                  Tìm người giúp việc
                </Link>
                <Link to="/booking/create" className="block font-label font-medium text-on-surface py-2">
                  Tạo công việc
                </Link>
                <Link to="/register-helper/step-1" className="block font-label font-medium text-on-surface py-2">
                  Trở thành người giúp việc
                </Link>
              </>
            )}
            <div className="border-t border-outline-variant pt-4 flex flex-col space-y-4">
              {user ? (
                <>
                  <Link to={user.vai_tro === 'admin' ? '/admin' : '/dashboard'} className="font-label font-medium text-on-surface">
                    {user.vai_tro === 'admin' ? 'Quản trị' : 'Bảng điều khiển'}
                  </Link>
                  <button
                    onClick={() => {
                      clearSession();
                      window.location.href = '/login';
                    }}
                    className="inline-block text-center px-6 py-2.5 rounded-full bg-primary text-on-primary font-label font-medium"
                  >
                    Đăng xuất
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="font-label font-medium text-on-surface">
                    Đăng nhập
                  </Link>
                  <Link to="/register" className="inline-block text-center px-6 py-2.5 rounded-full bg-primary text-on-primary font-label font-medium">
                    Đăng ký
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
