import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin, Briefcase, Users, CheckCircle, AlertCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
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
  diem_trung_binh: number;
};

type Job = {
  id: number;
  dich_vu_id: number;
  thoi_gian_bat_dau: string;
  dia_chi_lam_viec: string;
  trang_thai: 'CHO_XAC_NHAN' | 'DA_NHAN' | 'DANG_LAM' | 'HOAN_THANH';
  tong_tien: number;
  ten_dich_vu: string;
};

export default function CreateJob() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  // Form states
  const [step, setStep] = useState<'input' | 'select-helper' | 'confirm'>('input');
  const [services, setServices] = useState<Service[]>([]);
  const [helpers, setHelpers] = useState<Helper[]>([]);
  const [createdJob, setCreatedJob] = useState<Job | null>(null);

  // Form inputs
  const [serviceId, setServiceId] = useState<number>(0);
  const [ngay, setNgay] = useState('');
  const [gioBatDau, setGioBatDau] = useState('');
  const [diaChi, setDiaChi] = useState('');
  const [selectedHelperId, setSelectedHelperId] = useState<number | null>(null);

  // UI states
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const selectedService = useMemo(() => services.find((s) => s.id === serviceId), [services, serviceId]);
  const estimatedPrice = useMemo(() => selectedService?.gia_tham_khao || 0, [selectedService]);

  useEffect(() => {
    const load = async () => {
      if (!user) {
        navigate('/login');
        return;
      }

      if (user.vai_tro !== 'customer') {
        setError('Chỉ khách hàng mới có thể tạo công việc');
        return;
      }

      try {
        const [serviceRes, helperRes] = await Promise.all([
          api.getServices(),
          api.getHelpers({ chi_san_sang: true, sap_xep_diem: 'desc' }),
        ]);

        setServices(serviceRes.services || []);
        if (serviceRes.services?.length) {
          setServiceId(serviceRes.services[0].id);
        }

        setHelpers(helperRes.helpers || []);
      } catch (err) {
        const message = err instanceof ApiError ? err.message : 'Không tải được danh sách';
        setError(message);
      }
    };

    load();
  }, [user, navigate]);

  const handleCreateJob = async () => {
    if (!serviceId || !ngay || !gioBatDau || !diaChi) {
      setError('Vui lòng điền đầy đủ thông tin');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const thoi_gian_bat_dau = `${ngay}T${gioBatDau}:00`;
      const result = await api.createJob({
        dich_vu_id: serviceId,
        thoi_gian_bat_dau,
        dia_chi_lam_viec: diaChi,
      });
      
      const jobId = result.job?.id || 0;
      
      setCreatedJob({
        id: jobId,
        dich_vu_id: serviceId,
        thoi_gian_bat_dau,
        dia_chi_lam_viec: diaChi,
        trang_thai: 'CHO_XAC_NHAN',
        tong_tien: estimatedPrice,
        ten_dich_vu: selectedService?.ten_dich_vu || '',
      });
      
      setStep('select-helper');
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Tạo công việc thất bại';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignHelper = async () => {
    if (!createdJob || !selectedHelperId) {
      setError('Vui lòng chọn người giúp việc');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.assignHelper(createdJob.id, { nguoi_giup_viec_id: selectedHelperId });
      setStep('confirm');
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Gán người giúp việc thất bại';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <Navbar />
      
      <div className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-headline font-bold text-3xl text-on-surface mb-2">Tạo công việc mới</h1>
          <p className="text-on-surface-variant">Thống hiện địa, tìm người giúp việc phù hợp</p>
        </div>

        {/* Progress Steps */}
        <div className="flex gap-2 mb-8">
          {(['input', 'select-helper', 'confirm'] as const).map((s, i) => (
            <div key={s} className="flex-1 flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                step === s 
                  ? 'bg-primary text-on-primary' 
                  : ((['input', 'select-helper', 'confirm'].indexOf(s) < ['input', 'select-helper', 'confirm'].indexOf(step))
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container border border-outline-variant')
              }`}>
                {i + 1}
              </div>
              <span className="text-sm font-label hidden sm:inline">
                {s === 'input' && 'Nhập thông tin'}
                {s === 'select-helper' && 'Chọn người'}
                {s === 'confirm' && 'Xác nhận'}
              </span>
              {i < 2 && <div className="flex-1 h-0.5 bg-outline-variant" />}
            </div>
          ))}
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-error/10 border border-error flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-error flex-shrink-0 mt-0.5" />
            <p className="text-error text-sm">{error}</p>
          </div>
        )}

        {/* Step 1: Input Job Details */}
        {step === 'input' && (
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 space-y-6">
            <div>
              <label className="block text-sm font-label text-on-surface-variant mb-2">Chọn dịch vụ *</label>
              <select
                value={serviceId}
                onChange={(e) => setServiceId(Number(e.target.value))}
                className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface-container focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              >
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.ten_dich_vu} - {Number(service.gia_tham_khao).toLocaleString('vi-VN')}đ
                  </option>
                ))}
              </select>
              {selectedService && (
                <p className="text-xs text-on-surface-variant mt-2">{selectedService.mo_ta}</p>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-label text-on-surface-variant mb-2">Ngày *</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant" />
                  <input
                    type="date"
                    value={ngay}
                    onChange={(e) => setNgay(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full pl-12 pr-4 py-3 rounded-lg border border-outline-variant bg-surface-container focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-label text-on-surface-variant mb-2">Giờ bắt đầu *</label>
                <div className="relative">
                  <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant" />
                  <input
                    type="time"
                    value={gioBatDau}
                    onChange={(e) => setGioBatDau(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-lg border border-outline-variant bg-surface-container focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-label text-on-surface-variant mb-2">Địa chỉ làm việc *</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-4 w-5 h-5 text-on-surface-variant" />
                <textarea
                  value={diaChi}
                  onChange={(e) => setDiaChi(e.target.value)}
                  placeholder="Nhập địa chỉ chi tiết"
                  rows={3}
                  className="w-full pl-12 pr-4 py-3 rounded-lg border border-outline-variant bg-surface-container focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none"
                />
              </div>
            </div>

            {/* Price Summary */}
            <div className="bg-surface rounded-lg p-4 border border-outline-variant">
              <div className="flex items-center justify-between">
                <span className="font-label text-on-surface-variant">Giá tham khảo:</span>
                <span className="font-headline font-bold text-xl text-primary">
                  {Number(estimatedPrice).toLocaleString('vi-VN')}đ
                </span>
              </div>
            </div>

            <button
              onClick={handleCreateJob}
              disabled={loading || !serviceId || !ngay || !gioBatDau || !diaChi}
              className="w-full bg-primary text-on-primary py-4 rounded-lg font-label font-bold text-lg hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {loading ? 'Đang xử lý...' : 'Tiếp tục'}
            </button>
          </div>
        )}

        {/* Step 2: Select Helper */}
        {step === 'select-helper' && createdJob && (
          <div className="space-y-6">
            {/* Job Summary */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6">
              <h2 className="font-headline font-bold text-xl text-on-surface mb-4">Thông tin công việc</h2>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-on-surface-variant">Dịch vụ:</p>
                  <p className="font-label text-on-surface">{createdJob.ten_dich_vu}</p>
                </div>
                <div>
                  <p className="text-on-surface-variant">Ngày giờ:</p>
                  <p className="font-label text-on-surface">{new Date(createdJob.thoi_gian_bat_dau).toLocaleString('vi-VN')}</p>
                </div>
                <div>
                  <p className="text-on-surface-variant">Địa chỉ:</p>
                  <p className="font-label text-on-surface">{createdJob.dia_chi_lam_viec}</p>
                </div>
                <div>
                  <p className="text-on-surface-variant">Giá tham khảo:</p>
                  <p className="font-headline font-bold text-primary">{Number(createdJob.tong_tien).toLocaleString('vi-VN')}đ</p>
                </div>
              </div>
            </div>

            {/* Helper List */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6">
              <h2 className="font-headline font-bold text-xl text-on-surface mb-4">
                <Users className="w-5 h-5 inline mr-2" />
                Chọn người giúp việc
              </h2>

              {helpers.length > 0 ? (
                <div className="grid gap-4">
                  {helpers.map((helper) => (
                    <div
                      key={helper.nguoi_giup_viec_id}
                      onClick={() => setSelectedHelperId(helper.nguoi_giup_viec_id)}
                      className={`p-4 rounded-lg border-2 cursor-pointer transition ${
                        selectedHelperId === helper.nguoi_giup_viec_id
                          ? 'border-primary bg-primary/5'
                          : 'border-outline-variant hover:border-primary/50'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-label font-bold text-on-surface">{helper.ho_ten}</h3>
                          <p className="text-xs text-on-surface-variant mt-1">📍 {helper.dia_chi}</p>
                          <p className="text-xs text-on-surface-variant">📞 {helper.so_dien_thoai}</p>
                          <div className="flex gap-2 mt-2">
                            <span className="inline-block px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                              ⭐ {Number(helper.diem_trung_binh).toFixed(1)}
                            </span>
                            <span className="inline-block px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant text-xs">
                              {helper.ky_nang}
                            </span>
                          </div>
                        </div>
                        {selectedHelperId === helper.nguoi_giup_viec_id && (
                          <CheckCircle className="w-6 h-6 text-primary flex-shrink-0" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-on-surface-variant py-8">Không có người giúp việc sẵn sàng lúc này</p>
              )}

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setStep('input')}
                  className="flex-1 px-4 py-3 rounded-lg border border-outline-variant text-on-surface font-label hover:bg-surface-container transition"
                >
                  ← Quay lại
                </button>
                <button
                  onClick={handleAssignHelper}
                  disabled={loading || !selectedHelperId}
                  className="flex-1 bg-primary text-on-primary py-3 rounded-lg font-label font-bold hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  {loading ? 'Đang xử lý...' : 'Gán người giúp việc'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Confirm */}
        {step === 'confirm' && createdJob && (
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <CheckCircle className="w-8 h-8 text-primary" />
            </div>

            <div>
              <h2 className="font-headline font-bold text-2xl text-on-surface mb-2">Công việc được tạo thành công!</h2>
              <p className="text-on-surface-variant">Công việc của bạn đã được gán cho một người giúp việc</p>
            </div>

            <div className="bg-surface rounded-lg p-4 space-y-2 text-left">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Công việc:</span>
                <span className="font-label text-on-surface">{createdJob.ten_dich_vu}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Trạng thái:</span>
                <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold">
                  Chờ xác nhận
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Ngày giờ:</span>
                <span className="font-label text-on-surface">{new Date(createdJob.thoi_gian_bat_dau).toLocaleString('vi-VN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Giá tham khảo:</span>
                <span className="font-headline font-bold text-primary">{Number(createdJob.tong_tien).toLocaleString('vi-VN')}đ</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => navigate('/dashboard')}
                className="flex-1 px-4 py-3 rounded-lg border border-outline-variant text-on-surface font-label hover:bg-surface-container transition"
              >
                Xem dashboard
              </button>
              <button
                onClick={() => {
                  setStep('input');
                  setServiceId(services[0]?.id || 0);
                  setNgay('');
                  setGioBatDau('');
                  setDiaChi('');
                  setSelectedHelperId(null);
                  setCreatedJob(null);
                }}
                className="flex-1 px-4 py-3 rounded-lg bg-primary text-on-primary font-label hover:brightness-110 transition"
              >
                Tạo công việc mới
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
