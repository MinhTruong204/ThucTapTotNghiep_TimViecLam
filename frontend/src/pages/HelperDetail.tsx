import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import { X, ShieldCheck, MapPin, Star, Briefcase, CheckCircle } from 'lucide-react';
import { api, ApiError } from '../lib/api';

type Helper = {
  nguoi_giup_viec_id: number;
  nguoi_dung_id: number;
  ho_ten: string;
  so_dien_thoai: string;
  dia_chi: string;
  ky_nang: string;
  trang_thai: string;
  diem_trung_binh: number;
  total_reviews?: number;
};

export default function HelperDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [helper, setHelper] = useState<Helper | null>((location.state as { helper?: Helper })?.helper || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      if (!id) {
        setError('Không có ID người giúp việc');
        return;
      }

      setLoading(true);
      setError('');
      try {
        const res = await api.getHelperDetail(Number(id));
        setHelper(res.helper || null);
      } catch (err) {
        const message = err instanceof ApiError ? err.message : 'Không tải được chi tiết người giúp việc';
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  const skills = useMemo(() => {
    if (!helper?.ky_nang) return [];
    return helper.ky_nang.split(',').map((item) => item.trim()).filter(Boolean);
  }, [helper]);

  const totalReviews = Number(helper?.total_reviews || 0);
  const ratingValue = Number(helper?.diem_trung_binh || 0);

  const renderStars = (value: number) => {
    const fullStars = Math.max(0, Math.min(5, Math.round(value)));
    return [1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        className={`w-4 h-4 ${star <= fullStars ? 'text-tertiary-fixed-dim fill-current' : 'text-outline-variant'}`}
      />
    ));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-on-surface/50 backdrop-blur-sm overflow-y-auto">
      <div className="bg-surface-container-lowest w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden relative my-auto">
        {/* Close button */}
        <button 
          onClick={() => navigate(-1)}
          className="absolute top-6 right-6 w-10 h-10 bg-surface-container rounded-full flex items-center justify-center text-on-surface hover:bg-surface-variant transition-colors z-10"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="flex flex-col md:flex-row h-full max-h-[90vh] overflow-y-auto">
          {/* Left Column - Profile Info */}
          <div className="w-full md:w-1/3 bg-surface-container-low p-8 border-r border-outline-variant">
            <div className="text-center mb-6">
              <div className="relative w-32 h-32 mx-auto mb-4">
                <img 
                  src="https://images.unsplash.com/photo-1551836022-deb4988cc6c0?auto=format&fit=crop&q=80" 
                  alt={helper?.ho_ten || 'Người giúp việc'}
                  className="w-full h-full object-cover rounded-full border-4 border-surface-container-lowest shadow-lg"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute bottom-0 right-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center border-2 border-surface-container-lowest">
                  <ShieldCheck className="w-4 h-4 text-on-primary" />
                </div>
              </div>
              <h2 className="font-headline font-bold text-2xl text-on-surface mb-1">{helper?.ho_ten || 'Chưa có dữ liệu'}</h2>
              <p className="font-body text-on-surface-variant mb-3">Trạng thái: {helper?.trang_thai === 'san_sang' ? 'Sẵn sàng' : 'Đang bận'}</p>
              <div className="flex items-center justify-center gap-1 text-on-surface-variant font-body text-sm">
                <MapPin className="w-4 h-4" />
                <span>{helper?.dia_chi || 'Chưa cập nhật địa chỉ'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-surface-container-lowest p-3 rounded-xl text-center border border-outline-variant">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Star className="w-5 h-5 text-tertiary-fixed-dim fill-current" />
                  <span className="font-headline font-bold text-lg text-on-surface">{ratingValue.toFixed(1)}</span>
                </div>
                <p className="font-body text-xs text-on-surface-variant">Điểm trung bình</p>
              </div>
              <div className="bg-surface-container-lowest p-3 rounded-xl text-center border border-outline-variant">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Briefcase className="w-5 h-5 text-primary" />
                  <span className="font-headline font-bold text-lg text-on-surface">{skills.length}</span>
                </div>
                <p className="font-body text-xs text-on-surface-variant">Nhóm kỹ năng</p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="font-label font-bold text-on-surface mb-3">Kỹ năng</h3>
                <div className="flex flex-wrap gap-2">
                  {skills.length === 0 && (
                    <span className="font-body text-sm text-on-surface-variant">Chưa cập nhật kỹ năng</span>
                  )}
                  {skills.map((skill) => (
                    <span key={skill} className="px-3 py-1.5 bg-secondary-container text-on-secondary-container rounded-lg font-label text-sm">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-label font-bold text-on-surface mb-3">Xác minh</h3>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-on-surface font-body text-sm">
                    <CheckCircle className="w-4 h-4 text-primary" /> CCCD/CMND
                  </li>
                  <li className="flex items-center gap-2 text-on-surface font-body text-sm">
                    <CheckCircle className="w-4 h-4 text-primary" /> Lý lịch tư pháp
                  </li>
                  <li className="flex items-center gap-2 text-on-surface font-body text-sm">
                    <CheckCircle className="w-4 h-4 text-primary" /> Bài kiểm tra kỹ năng
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Right Column - Details & Booking */}
          <div className="w-full md:w-2/3 p-8 flex flex-col">
            <div className="flex-1">
              <div className="mb-8">
                <h3 className="font-headline font-bold text-xl text-on-surface mb-3">Giới thiệu</h3>
                <p className="font-body text-on-surface-variant leading-relaxed">
                  Người giúp việc này có thể đảm nhận các công việc: {skills.join(', ') || 'đang cập nhật'}. Bạn có thể tạo công việc và gán trực tiếp tại bước xác nhận đặt lịch.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-headline font-bold text-xl text-on-surface">Trạng thái hiện tại</h3>
                </div>
                
                <div className="space-y-4">
                  <div className="bg-surface p-4 rounded-2xl border border-outline-variant">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container font-bold">
                          {(helper?.ho_ten || 'H').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="font-label font-bold text-on-surface">{helper?.ho_ten || 'Người giúp việc'}</h4>
                        </div>
                      </div>
                      <div className="flex">
                        {renderStars(ratingValue)}
                      </div>
                    </div>
                    <p className="font-body text-on-surface-variant text-sm">
                      Số điện thoại: {helper?.so_dien_thoai || 'Chưa cập nhật'}. Trạng thái: {helper?.trang_thai === 'san_sang' ? 'Sẵn sàng nhận việc' : 'Đang bận'}.
                    </p>
                    <p className="mt-2 font-body text-on-surface-variant text-sm">Tổng đánh giá: {totalReviews}</p>
                  </div>
                </div>
              </div>
            </div>

            {loading && <p className="mt-4 font-body text-on-surface-variant">Đang tải dữ liệu...</p>}
            {error && <p className="mt-4 font-body text-error">{error}</p>}

            {/* Booking Action */}
            <div className="mt-8 pt-6 border-t border-outline-variant flex items-center justify-between">
              <div>
                <p className="font-body text-on-surface-variant text-sm mb-1">Giá thuê</p>
                <div className="flex items-baseline gap-1">
                  <span className="font-headline font-bold text-3xl text-primary">Theo dịch vụ</span>
                  <span className="font-body text-on-surface-variant">/giờ</span>
                </div>
              </div>
              <Link 
                to={`/booking/confirm?helperId=${id}`} 
                state={helper ? { helper } : undefined}
                className="bg-primary text-on-primary px-8 py-4 rounded-xl font-label font-bold text-lg hover:bg-primary/90 transition-colors shadow-md"
              >
                Đặt lịch ngay
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
