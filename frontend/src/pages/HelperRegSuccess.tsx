import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, Clock, FileText, User } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function HelperRegSuccess() {
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />
      
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-2xl bg-surface-container-lowest rounded-3xl shadow-xl border border-outline-variant overflow-hidden text-center p-8 sm:p-12">
          <div className="w-24 h-24 bg-primary-fixed rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-primary" />
          </div>
          
          <h1 className="font-headline font-bold text-3xl text-on-surface mb-4">Đơn đăng ký đã được gửi!</h1>
          <p className="font-body text-on-surface-variant text-lg mb-8">
            Cảm ơn bạn đã đăng ký trở thành đối tác của HomeCare. Chúng tôi đang tiến hành xác minh hồ sơ của bạn.
          </p>

          <div className="bg-surface rounded-2xl p-6 text-left mb-8 border border-outline-variant">
            <h3 className="font-label font-bold text-on-surface mb-4 border-b border-outline-variant pb-2">Các bước tiếp theo</h3>
            
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold flex-shrink-0">1</div>
                <div>
                  <h4 className="font-label font-bold text-on-surface flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    Chờ xác minh (1-2 ngày làm việc)
                  </h4>
                  <p className="font-body text-sm text-on-surface-variant mt-1">Đội ngũ của chúng tôi sẽ kiểm tra thông tin và giấy tờ bạn đã cung cấp.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-surface-container-highest text-on-surface-variant flex items-center justify-center font-bold flex-shrink-0">2</div>
                <div>
                  <h4 className="font-label font-bold text-on-surface flex items-center gap-2">
                    <FileText className="w-4 h-4 text-on-surface-variant" />
                    Làm bài kiểm tra kỹ năng
                  </h4>
                  <p className="font-body text-sm text-on-surface-variant mt-1">Sau khi hồ sơ được duyệt, bạn sẽ nhận được liên kết để làm bài kiểm tra trực tuyến.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-surface-container-highest text-on-surface-variant flex items-center justify-center font-bold flex-shrink-0">3</div>
                <div>
                  <h4 className="font-label font-bold text-on-surface flex items-center gap-2">
                    <User className="w-4 h-4 text-on-surface-variant" />
                    Bắt đầu nhận việc
                  </h4>
                  <p className="font-body text-sm text-on-surface-variant mt-1">Hoàn thành bài kiểm tra và bạn có thể bắt đầu nhận việc ngay trên ứng dụng.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/" className="px-8 py-3 rounded-xl border border-outline-variant font-label font-bold text-on-surface hover:bg-surface-container transition-colors">
              Về trang chủ
            </Link>
            <Link to="#" className="px-8 py-3 rounded-xl bg-primary text-on-primary font-label font-bold hover:bg-primary/90 transition-colors">
              Xem trạng thái hồ sơ
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
