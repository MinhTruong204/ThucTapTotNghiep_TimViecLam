import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, MapPin, FileText } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { api, ApiError } from '../lib/api';
import { getCurrentUser } from '../lib/auth';

type Service = {
  id: number;
  ten_dich_vu: string;
  mo_ta: string;
  gia_tham_khao: number;
};

type Helper = {
  nguoi_giup_viec_id: number;
  ho_ten: string;
  dia_chi: string;
  so_dien_thoai: string;
  ky_nang: string;
};

export default function BookingConfirm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const helperIdParam = searchParams.get('helperId');
  const selectedHelperFromState = (location.state as { helper?: Helper })?.helper;
  const selectedHelperId = helperIdParam ? Number(helperIdParam) : selectedHelperFromState?.nguoi_giup_viec_id;

  const [services, setServices] = useState<Service[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<string[]>([]);
  const [serviceId, setServiceId] = useState<number>(0);
  const [ngay, setNgay] = useState('');
  const [gioBatDau, setGioBatDau] = useState('');
  const [diaChi, setDiaChi] = useState('');
  const [ghiChu, setGhiChu] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Tien mat');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      const user = getCurrentUser();
      if (!user) {
        navigate('/login');
        return;
      }

      if (user.vai_tro !== 'customer') {
        setError('Chỉ tài khoản khách hàng mới có thể tạo booking');
        return;
      }

      try {
        const [serviceRes, metadataRes] = await Promise.all([
          api.getServices(),
          api.getMetadata(),
        ]);

        setServices(serviceRes.services || []);
        if (serviceRes.services?.length) {
          setServiceId(serviceRes.services[0].id);
        }

        const methods = metadataRes.metadata.payment_methods || [];
        setPaymentMethods(methods);
        if (methods.length) {
          setPaymentMethod(methods[0]);
        }
      } catch (err) {
        const message = err instanceof ApiError ? err.message : 'Khong tai duoc dich vu';
        setError(message);
      }
    };

    load();
  }, [navigate]);

  const selectedService = useMemo(
    () => services.find((item) => item.id === serviceId),
    [services, serviceId]
  );

  const tongTien = Number(selectedService?.gia_tham_khao || 0);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!selectedHelperId) {
      setError('Thiếu thông tin người giúp việc, vui lòng chọn lại từ trang tìm kiếm');
      return;
    }

    if (!serviceId || !ngay || !gioBatDau || !diaChi) {
      setError('Vui lòng điền đầy đủ thông tin bắt buộc');
      return;
    }

    setLoading(true);
    try {
      const thoiGianBatDau = `${ngay} ${gioBatDau}:00`;
      const created = await api.createJob({
        dich_vu_id: serviceId,
        thoi_gian_bat_dau: thoiGianBatDau,
        dia_chi_lam_viec: diaChi,
      });

      const assigned = await api.assignHelper(created.job.id, {
        nguoi_giup_viec_id: selectedHelperId,
      });

      navigate('/booking/success', {
        state: {
          booking: {
            job: assigned.job,
            service: selectedService,
            helperName: selectedHelperFromState?.ho_ten || 'Người giúp việc',
            diaChi,
            ghiChu,
            paymentMethod,
            thoiGianBatDau,
          },
        },
      });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Tao booking that bai';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />
      
      <div className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors mb-6 font-label font-medium"
        >
          <ArrowLeft className="w-5 h-5" />
          Quay lại
        </button>

        <h1 className="font-headline font-bold text-3xl text-on-surface mb-8">Xác nhận đặt chỗ</h1>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Left Column - Form */}
          <form id="booking-form" className="w-full md:w-2/3 space-y-6" onSubmit={handleSubmit}>
            <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-outline-variant shadow-sm">
              <h2 className="font-headline font-bold text-xl text-on-surface mb-6">Chi tiết công việc</h2>
              
              <div className="space-y-5">
                <div>
                  <label className="block font-label font-medium text-on-surface mb-2">Dịch vụ</label>
                  <select
                    className="w-full px-4 py-3 bg-surface border border-outline-variant rounded-xl font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    value={serviceId}
                    onChange={(e) => setServiceId(Number(e.target.value))}
                  >
                    {services.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.ten_dich_vu}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-label font-medium text-on-surface mb-2">Ngày làm việc</label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5" />
                    <input 
                      type="date" 
                      className="w-full pl-12 pr-4 py-3 bg-surface border border-outline-variant rounded-xl font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                      value={ngay}
                      onChange={(e) => setNgay(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-label font-medium text-on-surface mb-2">Giờ bắt đầu</label>
                    <div className="relative">
                      <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5" />
                      <input 
                        type="time" 
                        className="w-full pl-12 pr-4 py-3 bg-surface border border-outline-variant rounded-xl font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                        value={gioBatDau}
                        onChange={(e) => setGioBatDau(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-label font-medium text-on-surface mb-2">Thời lượng</label>
                    <select className="w-full px-4 py-3 bg-surface border border-outline-variant rounded-xl font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary appearance-none" disabled>
                      <option>Backend đang tính theo giá tham khảo của dịch vụ</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-label font-medium text-on-surface mb-2">Địa chỉ</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5" />
                    <input 
                      type="text" 
                      className="w-full pl-12 pr-4 py-3 bg-surface border border-outline-variant rounded-xl font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                      placeholder="Nhập địa chỉ chi tiết"
                      value={diaChi}
                      onChange={(e) => setDiaChi(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-label font-medium text-on-surface mb-2">Ghi chú cho người giúp việc (Tùy chọn)</label>
                  <div className="relative">
                    <FileText className="absolute left-4 top-4 text-on-surface-variant w-5 h-5" />
                    <textarea 
                      className="w-full pl-12 pr-4 py-3 bg-surface border border-outline-variant rounded-xl font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary min-h-[100px]"
                      placeholder="VD: Nhà có chó nhỏ, cần chú ý dọn kỹ phòng khách..."
                      value={ghiChu}
                      onChange={(e) => setGhiChu(e.target.value)}
                    ></textarea>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-outline-variant shadow-sm">
              <h2 className="font-headline font-bold text-xl text-on-surface mb-6">Phương thức thanh toán</h2>
              
              <div className="space-y-3">
                {paymentMethods.map((method) => {
                  const checked = paymentMethod === method;
                  const label = method === 'Tien mat' ? 'Thanh toán tiền mặt' : method === 'Chuyen khoan' ? 'Chuyển khoản ngân hàng' : method;

                  return (
                    <label
                      key={method}
                      className={`flex items-center justify-between p-4 border rounded-xl cursor-pointer transition-colors ${
                        checked
                          ? 'border-primary bg-primary-fixed/10'
                          : 'border-outline-variant hover:bg-surface-container-lowest'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="payment"
                          className="w-5 h-5 text-primary focus:ring-primary"
                          checked={checked}
                          onChange={() => setPaymentMethod(method)}
                        />
                        <span className="font-label font-medium text-on-surface">{label}</span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </form>

          {/* Right Column - Summary */}
          <div className="w-full md:w-1/3">
            <div className="bg-surface-container-lowest rounded-3xl p-6 border border-outline-variant shadow-sm sticky top-28">
              <h2 className="font-headline font-bold text-xl text-on-surface mb-6">Tóm tắt đơn hàng</h2>
              
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-outline-variant">
                <img 
                  src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80" 
                  alt="Nguyễn Thị Mai" 
                  className="w-16 h-16 rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h3 className="font-label font-bold text-on-surface">{selectedHelperFromState?.ho_ten || 'Người giúp việc đã chọn'}</h3>
                  <p className="font-body text-sm text-on-surface-variant">{selectedService?.ten_dich_vu || 'Dịch vụ'}</p>
                </div>
              </div>

              <div className="space-y-4 mb-6 pb-6 border-b border-outline-variant">
                <div className="flex justify-between">
                  <span className="font-body text-on-surface-variant">Đơn giá</span>
                  <span className="font-label font-medium text-on-surface">{tongTien.toLocaleString('vi-VN')}đ</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-body text-on-surface-variant">Thời lượng</span>
                  <span className="font-label font-medium text-on-surface">Theo gói dịch vụ</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-body text-on-surface-variant">Phí dịch vụ</span>
                  <span className="font-label font-medium text-on-surface">0đ</span>
                </div>
              </div>

              <div className="flex justify-between items-center mb-8">
                <span className="font-headline font-bold text-lg text-on-surface">Tổng cộng</span>
                <span className="font-headline font-bold text-2xl text-primary">{tongTien.toLocaleString('vi-VN')}đ</span>
              </div>

              {error && <p className="mb-4 text-sm text-error">{error}</p>}

              <button
                type="submit"
                form="booking-form"
                disabled={loading}
                className="block w-full text-center bg-primary text-on-primary py-4 rounded-xl font-label font-bold text-lg hover:bg-primary/90 transition-colors shadow-md mb-4 disabled:opacity-70"
              >
                {loading ? 'Dang xu ly...' : 'Xác nhận đặt chỗ'}
              </button>
              
              <p className="text-center font-body text-xs text-on-surface-variant">
                Bằng việc xác nhận, bạn đồng ý với <Link to="#" className="text-primary hover:underline">Điều khoản dịch vụ</Link> của chúng tôi.
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}
