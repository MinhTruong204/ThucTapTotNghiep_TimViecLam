import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, IdCard, FileText, ShieldCheck } from 'lucide-react';
import Navbar from '../components/Navbar';

export default function HelperRegStep3() {
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />
      
      <div className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Link to="/register-helper/step-2" className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors mb-6 font-label font-medium">
          <ArrowLeft className="w-5 h-5" />
          Quay lại
        </Link>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            <span className="font-label font-bold text-primary">Bước 3: Xác thực danh tính</span>
            <span className="font-label font-medium text-on-surface-variant">3/3</span>
          </div>
          <div className="w-full bg-surface-container-highest rounded-full h-2">
            <div className="bg-primary h-2 rounded-full" style={{ width: '100%' }}></div>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-10 border border-outline-variant shadow-sm">
          <h1 className="font-headline font-bold text-3xl text-on-surface mb-2">Xác thực danh tính</h1>
          <p className="font-body text-on-surface-variant mb-8">Tải lên giấy tờ tùy thân để đảm bảo an toàn cho cộng đồng.</p>

          <form className="space-y-8">
            {/* ID Upload */}
            <div>
              <label className="block font-label font-bold text-on-surface mb-4">Chứng minh nhân dân / Căn cước công dân</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border-2 border-dashed border-outline-variant rounded-2xl p-6 flex flex-col items-center justify-center text-center hover:bg-surface-container transition-colors cursor-pointer relative group">
                  <IdCard className="w-10 h-10 text-on-surface-variant mb-3 group-hover:text-primary transition-colors" />
                  <span className="font-label font-medium text-on-surface mb-1">Mặt trước CCCD</span>
                  <span className="font-body text-xs text-on-surface-variant">Nhấn để tải ảnh lên</span>
                  <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" />
                </div>
                <div className="border-2 border-dashed border-outline-variant rounded-2xl p-6 flex flex-col items-center justify-center text-center hover:bg-surface-container transition-colors cursor-pointer relative group">
                  <IdCard className="w-10 h-10 text-on-surface-variant mb-3 group-hover:text-primary transition-colors" />
                  <span className="font-label font-medium text-on-surface mb-1">Mặt sau CCCD</span>
                  <span className="font-body text-xs text-on-surface-variant">Nhấn để tải ảnh lên</span>
                  <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" />
                </div>
              </div>
              <p className="font-body text-xs text-on-surface-variant mt-3 flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-primary" />
                Thông tin của bạn được bảo mật tuyệt đối và chỉ dùng cho mục đích xác minh.
              </p>
            </div>

            {/* Bio */}
            <div>
              <label className="block font-label font-bold text-on-surface mb-2">Giới thiệu bản thân</label>
              <p className="font-body text-xs text-on-surface-variant mb-3">Viết một đoạn ngắn giới thiệu về kinh nghiệm và tính cách của bạn để thu hút khách hàng.</p>
              <div className="relative">
                <FileText className="absolute left-4 top-4 text-on-surface-variant w-5 h-5" />
                <textarea 
                  className="w-full pl-12 pr-4 py-3 bg-surface border border-outline-variant rounded-xl font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary min-h-[120px]"
                  placeholder="VD: Xin chào, tôi là Mai. Tôi có 5 năm kinh nghiệm làm giúp việc gia đình. Tôi là người cẩn thận, sạch sẽ và yêu thích công việc dọn dẹp..."
                ></textarea>
              </div>
            </div>

            {/* Consents */}
            <div className="space-y-4 bg-surface-container-low p-4 rounded-xl border border-outline-variant">
              <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" className="mt-1 w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary" />
                <span className="font-body text-sm text-on-surface">Tôi cam kết các thông tin cung cấp là hoàn toàn chính xác.</span>
              </label>
              <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" className="mt-1 w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary" />
                <span className="font-body text-sm text-on-surface">Tôi đồng ý cho phép HomeCare kiểm tra lý lịch tư pháp của tôi.</span>
              </label>
            </div>

            <div className="pt-6 flex justify-between items-center border-t border-outline-variant">
              <Link to="/register-helper/step-2" className="text-on-surface-variant font-label font-medium hover:text-primary transition-colors">
                Lưu nháp
              </Link>
              <Link 
                to="/register-helper/success" 
                className="bg-primary text-on-primary px-8 py-3 rounded-xl font-label font-bold hover:bg-primary/90 transition-colors shadow-md"
              >
                Hoàn tất đăng ký
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
