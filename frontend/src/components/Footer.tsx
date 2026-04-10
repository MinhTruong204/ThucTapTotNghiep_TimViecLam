import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-surface-container-lowest border-t border-outline-variant pt-16 pb-8 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="font-headline font-bold text-2xl text-primary tracking-tight mb-6 block">
              HomeCare
            </Link>
            <p className="text-on-surface-variant font-body mb-6">
              Nền tảng kết nối người giúp việc tin cậy hàng đầu Việt Nam.
            </p>
          </div>
          
          <div>
            <h4 className="font-headline font-bold text-on-surface mb-6">Dành cho Khách hàng</h4>
            <ul className="space-y-4">
              <li><Link to="/search" className="text-on-surface-variant hover:text-primary font-body transition-colors">Tìm người giúp việc</Link></li>
              <li><Link to="#" className="text-on-surface-variant hover:text-primary font-body transition-colors">Cách hoạt động</Link></li>
              <li><Link to="#" className="text-on-surface-variant hover:text-primary font-body transition-colors">Đảm bảo an toàn</Link></li>
              <li><Link to="#" className="text-on-surface-variant hover:text-primary font-body transition-colors">Trung tâm trợ giúp</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-headline font-bold text-on-surface mb-6">Dành cho Người giúp việc</h4>
            <ul className="space-y-4">
              <li><Link to="/register-helper/step-1" className="text-on-surface-variant hover:text-primary font-body transition-colors">Đăng ký làm việc</Link></li>
              <li><Link to="#" className="text-on-surface-variant hover:text-primary font-body transition-colors">Quy tắc cộng đồng</Link></li>
              <li><Link to="#" className="text-on-surface-variant hover:text-primary font-body transition-colors">Câu chuyện thành công</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-headline font-bold text-on-surface mb-6">Công ty</h4>
            <ul className="space-y-4">
              <li><Link to="#" className="text-on-surface-variant hover:text-primary font-body transition-colors">Về chúng tôi</Link></li>
              <li><Link to="#" className="text-on-surface-variant hover:text-primary font-body transition-colors">Tuyển dụng</Link></li>
              <li><Link to="#" className="text-on-surface-variant hover:text-primary font-body transition-colors">Báo chí</Link></li>
              <li><Link to="#" className="text-on-surface-variant hover:text-primary font-body transition-colors">Liên hệ</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-outline-variant pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-on-surface-variant font-body text-sm">
            © 2024 HomeCare. All rights reserved.
          </p>
          <div className="flex space-x-6">
            <Link to="#" className="text-on-surface-variant hover:text-primary font-body text-sm transition-colors">Điều khoản</Link>
            <Link to="#" className="text-on-surface-variant hover:text-primary font-body text-sm transition-colors">Bảo mật</Link>
            <Link to="#" className="text-on-surface-variant hover:text-primary font-body text-sm transition-colors">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
