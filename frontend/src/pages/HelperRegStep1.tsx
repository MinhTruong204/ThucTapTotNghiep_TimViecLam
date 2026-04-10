import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Camera, User, Calendar, MapPin } from 'lucide-react';
import Navbar from '../components/Navbar';

export default function HelperRegStep1() {
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />
      
      <div className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Link to="/" className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors mb-6 font-label font-medium">
          <ArrowLeft className="w-5 h-5" />
          Quay lại
        </Link>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            <span className="font-label font-bold text-primary">Bước 1: Thông tin cá nhân</span>
            <span className="font-label font-medium text-on-surface-variant">1/3</span>
          </div>
          <div className="w-full bg-surface-container-highest rounded-full h-2">
            <div className="bg-primary h-2 rounded-full" style={{ width: '33%' }}></div>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-10 border border-outline-variant shadow-sm">
          <h1 className="font-headline font-bold text-3xl text-on-surface mb-2">Thông tin cá nhân</h1>
          <p className="font-body text-on-surface-variant mb-8">Hãy cho chúng tôi biết một chút về bạn.</p>

          <form className="space-y-6">
            {/* Profile Photo */}
            <div className="flex flex-col items-center mb-8">
              <div className="w-32 h-32 bg-surface-container rounded-full flex flex-col items-center justify-center border-2 border-dashed border-outline-variant mb-3 cursor-pointer hover:bg-surface-variant transition-colors relative overflow-hidden group">
                <Camera className="w-8 h-8 text-on-surface-variant mb-1 group-hover:text-primary transition-colors" />
                <span className="font-label text-xs text-on-surface-variant group-hover:text-primary transition-colors">Tải ảnh lên</span>
                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" />
              </div>
              <p className="font-body text-xs text-on-surface-variant text-center">Ảnh rõ mặt, chụp trong vòng 6 tháng gần đây.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block font-label font-medium text-on-surface mb-2">Họ và tên</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5" />
                  <input 
                    type="text" 
                    className="w-full pl-12 pr-4 py-3 bg-surface border border-outline-variant rounded-xl font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    placeholder="Nhập họ và tên đầy đủ"
                  />
                </div>
              </div>
              <div>
                <label className="block font-label font-medium text-on-surface mb-2">Ngày sinh</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5" />
                  <input 
                    type="date" 
                    className="w-full pl-12 pr-4 py-3 bg-surface border border-outline-variant rounded-xl font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block font-label font-medium text-on-surface mb-2">Giới tính</label>
              <div className="flex gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="gender" className="w-5 h-5 text-primary focus:ring-primary" defaultChecked />
                  <span className="font-body text-on-surface">Nữ</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="gender" className="w-5 h-5 text-primary focus:ring-primary" />
                  <span className="font-body text-on-surface">Nam</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block font-label font-medium text-on-surface mb-2">Địa chỉ hiện tại</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5" />
                <input 
                  type="text" 
                  className="w-full pl-12 pr-4 py-3 bg-surface border border-outline-variant rounded-xl font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  placeholder="Nhập địa chỉ (Số nhà, đường, phường/xã, quận/huyện)"
                />
              </div>
            </div>

            <div className="pt-6 flex justify-end">
              <Link 
                to="/register-helper/step-2" 
                className="bg-primary text-on-primary px-8 py-3 rounded-xl font-label font-bold hover:bg-primary/90 transition-colors shadow-md"
              >
                Tiếp tục
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
