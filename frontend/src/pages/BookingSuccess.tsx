import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle, Calendar, MapPin, Phone } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function BookingSuccess() {
  const location = useLocation();
  const booking = (location.state as { booking?: { helperName: string; diaChi: string; thoiGianBatDau: string; service?: { ten_dich_vu: string } } })?.booking;

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />
      
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-2xl bg-surface-container-lowest rounded-3xl shadow-xl border border-outline-variant overflow-hidden text-center p-8 sm:p-12">
          <div className="w-24 h-24 bg-primary-fixed rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-primary" />
          </div>
          
          <h1 className="font-headline font-bold text-3xl text-on-surface mb-4">Đặt chỗ thành công!</h1>
          <p className="font-body text-on-surface-variant text-lg mb-8">
            Cảm ơn bạn đã sử dụng dịch vụ. Người giúp việc sẽ liên hệ với bạn trong thời gian sớm nhất.
          </p>

          <div className="bg-surface rounded-2xl p-6 text-left mb-8 border border-outline-variant">
            <h3 className="font-label font-bold text-on-surface mb-4 border-b border-outline-variant pb-2">Thông tin công việc</h3>
            
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-primary mt-0.5" />
                <div>
                  <p className="font-label font-medium text-on-surface">{booking?.thoiGianBatDau || 'Đang cập nhật từ hệ thống'}</p>
                  <p className="font-body text-sm text-on-surface-variant">Dịch vụ: {booking?.service?.ten_dich_vu || 'Chưa xác định'}</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary mt-0.5" />
                <div>
                  <p className="font-label font-medium text-on-surface">{booking?.diaChi || 'Địa chỉ theo job đã tạo'}</p>
                  <p className="font-body text-sm text-on-surface-variant">Đã lưu trong công việc của bạn</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-primary mt-0.5" />
                <div>
                  <p className="font-label font-medium text-on-surface">Người giúp việc: {booking?.helperName || 'Đã gán thành công'}</p>
                  <p className="font-body text-sm text-on-surface-variant">Bạn có thể theo dõi tiến độ tại Bảng điều khiển</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/search" className="px-8 py-3 rounded-xl border border-outline-variant font-label font-bold text-on-surface hover:bg-surface-container transition-colors">
              Tiếp tục tìm kiếm
            </Link>
            <Link to="/dashboard" className="px-8 py-3 rounded-xl bg-primary text-on-primary font-label font-bold hover:bg-primary/90 transition-colors">
              Quản lý đơn hàng
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
