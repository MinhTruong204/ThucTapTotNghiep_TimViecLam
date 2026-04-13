import React, { useEffect, useMemo, useState } from 'react';
import Navbar from '../components/Navbar';
import { api, ApiError } from '../lib/api';
import { getCurrentUser } from '../lib/auth';

type Job = {
  id: number;
  nguoi_giup_viec_id: number | null;
  dich_vu_id: number;
  thoi_gian_bat_dau: string;
  dia_chi_lam_viec: string;
  trang_thai: 'CHO_XAC_NHAN' | 'DA_NHAN' | 'DANG_LAM' | 'HOAN_THANH';
  tong_tien: number;
  ten_dich_vu: string;
  // Helper info (optional)
  ho_ten_helper?: string;
  email_helper?: string;
  so_dien_thoai_helper?: string;
  dia_chi_helper?: string;
  ky_nang_helper?: string;
  diem_trung_binh_helper?: number;
};

type Invoice = {
  id: number;
  cong_viec_id: number;
  so_tien: number;
  trang_thai_thanh_toan: 'CHUA_THANH_TOAN' | 'DA_THANH_TOAN' | 'DA_HOAN_TIEN';
  phuong_thuc_thanh_toan: string;
  ten_dich_vu: string;
};

type Helper = {
  nguoi_giup_viec_id: number;
  ho_ten: string;
  trang_thai: string;
  diem_trung_binh: number;
  ky_nang: string;
};

type Service = {
  id: number;
  ten_dich_vu: string;
  mo_ta: string;
  gia_tham_khao: number;
};

export default function Dashboard() {
  const user = getCurrentUser();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [helpers, setHelpers] = useState<Helper[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [profileName, setProfileName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedHelperByJob, setSelectedHelperByJob] = useState<Record<number, number>>({});
  const [paymentMethodByInvoice, setPaymentMethodByInvoice] = useState<Record<number, string>>({});
  const [reviewByJob, setReviewByJob] = useState<Record<number, { so_sao: number; nhan_xet: string }>>({});
  const [helperSkillsArray, setHelperSkillsArray] = useState<string[]>([]);
  const [selectedSkill, setSelectedSkill] = useState('');
  const [helperStatus, setHelperStatus] = useState<'san_sang' | 'dang_ban'>('san_sang');

  const addSkill = () => {
    if (selectedSkill && !helperSkillsArray.includes(selectedSkill)) {
      setHelperSkillsArray((prev) => [...prev, selectedSkill]);
      setSelectedSkill('');
    }
  };

  const removeSkill = (skill: string) => {
    setHelperSkillsArray((prev) => prev.filter((s) => s !== skill));
  };

  const canReviewJobs = useMemo(
    () => jobs.filter((job) => job.trang_thai === 'HOAN_THANH'),
    [jobs]
  );

  const loadAll = async () => {
    if (!user) {
      window.location.href = '/login';
      return;
    }

    setLoading(true);
    setError('');

    try {
      const profile = await api.getProfile();
      setProfileName(profile.ho_ten || user.ho_ten);

      // Parse kỹ năng từ string thành array
      if (profile.ky_nang) {
        let skillsArray: string[] = [];
        if (Array.isArray(profile.ky_nang)) {
          skillsArray = profile.ky_nang;
        } else if (typeof profile.ky_nang === 'string') {
          skillsArray = profile.ky_nang.split(',').map(s => s.trim()).filter(s => s);
        }
        setHelperSkillsArray(skillsArray);
      }

      const jobsRes = await api.getJobHistory();
      setJobs(jobsRes.jobs || []);

      const invoicesRes = await api.getInvoices();
      setInvoices(invoicesRes.invoices || []);

      const helpersRes = await api.getHelpers({ chi_san_sang: true, sap_xep_diem: 'desc' });
      setHelpers(helpersRes.helpers || []);

      const servicesRes = await api.getServices();
      setServices(servicesRes.services || []);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Khong tai duoc du lieu';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAssign = async (jobId: number) => {
    const helperId = selectedHelperByJob[jobId];
    if (!helperId) {
      setError('Vui lòng chọn người giúp việc để gán');
      return;
    }

    try {
      await api.assignHelper(jobId, { nguoi_giup_viec_id: helperId });
      await loadAll();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Gan helper that bai';
      setError(message);
    }
  };

  const handleStartJob = async (jobId: number) => {
    try {
      await api.startJob(jobId);
      await loadAll();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Khong the bat dau cong viec';
      setError(message);
    }
  };

  const handleCompleteJob = async (jobId: number) => {
    try {
      await api.completeJob(jobId);
      await loadAll();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Khong the hoan thanh cong viec';
      setError(message);
    }
  };

  const handlePayInvoice = async (invoiceId: number) => {
    const method = paymentMethodByInvoice[invoiceId] || 'Tien mat';
    try {
      await api.payInvoice(invoiceId, { phuong_thuc_thanh_toan: method });
      await loadAll();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Thanh toan that bai';
      setError(message);
    }
  };

  const handleReview = async (jobId: number) => {
    const payload = reviewByJob[jobId];
    if (!payload || !payload.so_sao) {
      setError('Vui lòng chọn số sao đánh giá');
      return;
    }

    try {
      await api.addReview({
        cong_viec_id: jobId,
        so_sao: payload.so_sao,
        nhan_xet: payload.nhan_xet,
      });
      await loadAll();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Gui danh gia that bai';
      setError(message);
    }
  };

  const handleUpdateHelperProfile = async () => {
    try {
      // Convert array kỹ năng thành string trước khi gửi
      const skillsString = helperSkillsArray.join(', ');
      await api.updateHelperProfile({ ky_nang: skillsString, trang_thai: helperStatus });
      await loadAll();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Cap nhat ho so that bai';
      setError(message);
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6">
          <h1 className="font-headline font-bold text-3xl text-on-surface mb-2">Bảng điều khiển</h1>
          <p className="font-body text-on-surface-variant">Xin chào {profileName || user?.ho_ten}. Vai trò hiện tại: {user?.vai_tro}.</p>
          <button onClick={loadAll} className="mt-4 px-5 py-2 rounded-lg bg-primary text-on-primary font-label font-medium">Làm mới dữ liệu</button>
          {loading && <p className="mt-3 text-sm text-on-surface-variant">Đang tải dữ liệu...</p>}
          {error && <p className="mt-3 text-sm text-error">{error}</p>}
        </div>

        {user?.vai_tro === 'helper' && (
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6">
            <h2 className="font-headline font-bold text-2xl text-on-surface mb-4">Hồ sơ người giúp việc</h2>
            <div className="space-y-6">
              {/* Kỹ năng */}
              <div className="bg-surface rounded-xl p-6 border border-outline-variant space-y-4">
                <h3 className="font-headline font-semibold text-lg text-on-surface">Kỹ năng</h3>
                
                {/* Danh sách kỹ năng hiện tại */}
                <div className="bg-surface-container rounded-lg p-3 min-h-12 flex flex-wrap gap-2 items-center">
                  {helperSkillsArray.length > 0 ? (
                    helperSkillsArray.map((skill) => (
                      <span
                        key={skill}
                        className="bg-primary text-on-primary px-3 py-1 rounded-full text-sm font-label flex items-center gap-2 cursor-pointer hover:brightness-90 transition"
                        onClick={() => removeSkill(skill)}
                        title="Click để xóa"
                      >
                        {skill}
                        <span className="font-bold">✕</span>
                      </span>
                    ))
                  ) : (
                    <span className="text-on-surface-variant text-sm">Chưa có kỹ năng nào</span>
                  )}
                </div>

                {/* Ô chọn thêm kỹ năng */}
                <div className="flex gap-2">
                  <select
                    className="flex-1 px-4 py-3 rounded-lg border border-outline-variant bg-surface-container focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    value={selectedSkill}
                    onChange={(e) => setSelectedSkill(e.target.value)}
                  >
                    <option value="">-- Chọn kỹ năng để thêm --</option>
                    {services.map((service) => (
                      <option key={service.id} value={service.ten_dich_vu}>
                        {service.ten_dich_vu}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={addSkill}
                    disabled={!selectedSkill}
                    className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label font-medium hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    + Thêm
                  </button>
                </div>
              </div>

              {/* Trạng thái */}
              <div className="bg-surface rounded-xl p-6 border border-outline-variant">
                <h3 className="font-headline font-semibold text-lg text-on-surface mb-4">Trạng thái làm việc</h3>
                <select
                  className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface-container focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  value={helperStatus}
                  onChange={(e) => setHelperStatus(e.target.value === 'dang_ban' ? 'dang_ban' : 'san_sang')}
                >
                  <option value="san_sang">Sẵn sàng</option>
                  <option value="dang_ban">Đang bận</option>
                </select>
              </div>

              <button
                onClick={handleUpdateHelperProfile}
                className="w-full px-5 py-3 rounded-lg bg-primary text-on-primary font-label font-medium hover:brightness-110 transition"
              >
                ✓ Cập nhật hồ sơ
              </button>
            </div>
          </div>
        )}

        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6">
          <h2 className="font-headline font-bold text-2xl text-on-surface mb-4">Lịch sử công việc</h2>
          <div className="space-y-4">
            {jobs.map((job) => (
              <div key={job.id} className="border border-outline-variant rounded-xl p-4 bg-surface hover:bg-surface-container transition">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-label font-semibold text-on-surface">#{job.id} - {job.ten_dich_vu}</p>
                    <p className="text-sm text-on-surface-variant mt-1">📍 {job.dia_chi_lam_viec}</p>
                    <p className="text-sm text-on-surface-variant">⏰ {new Date(job.thoi_gian_bat_dau).toLocaleString('vi-VN')}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs px-3 py-1 rounded-full font-semibold inline-block ${
                      job.trang_thai === 'CHO_XAC_NHAN' ? 'bg-on-surface-variant/20' :
                      job.trang_thai === 'DA_NHAN' ? 'bg-primary/20 text-primary' :
                      job.trang_thai === 'DANG_LAM' ? 'bg-tertiary/20 text-tertiary' :
                      'bg-primary/20 text-primary'
                    }`}>
                      {job.trang_thai === 'CHO_XAC_NHAN' && '⏳ Chờ xác nhận'}
                      {job.trang_thai === 'DA_NHAN' && '✓ Đã nhận'}
                      {job.trang_thai === 'DANG_LAM' && '🔄 Đang làm'}
                      {job.trang_thai === 'HOAN_THANH' && '✅ Hoàn thành'}
                    </span>
                    <p className="font-headline font-bold text-primary text-lg mt-2">
                      {Number(job.tong_tien || 0).toLocaleString('vi-VN')}đ
                    </p>
                  </div>
                </div>

                {user?.vai_tro === 'customer' && job.trang_thai === 'CHO_XAC_NHAN' && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <select
                      className="px-3 py-2 rounded-lg border border-outline-variant bg-surface-container text-sm"
                      value={selectedHelperByJob[job.id] || ''}
                      onChange={(e) =>
                        setSelectedHelperByJob((prev) => ({
                          ...prev,
                          [job.id]: Number(e.target.value),
                        }))
                      }
                    >
                      <option value="">Chọn helper để gán</option>
                      {helpers.map((helper) => (
                        <option key={helper.nguoi_giup_viec_id} value={helper.nguoi_giup_viec_id}>
                          {helper.ho_ten} - {helper.trang_thai}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => handleAssign(job.id)}
                      className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label"
                    >
                      Gán helper 
                    </button>
                  </div>
                )}

                {user?.vai_tro === 'helper' && job.trang_thai === 'DA_NHAN' && (
                  <button 
                    onClick={() => handleStartJob(job.id)} 
                    className="mt-3 px-4 py-2 rounded-lg bg-tertiary text-on-tertiary font-label text-sm hover:brightness-110 transition"
                  >
                    🚀 Bắt đầu công việc
                  </button>
                )}

                {user?.vai_tro === 'helper' && job.trang_thai === 'DANG_LAM' && (
                  <button 
                    onClick={() => handleCompleteJob(job.id)} 
                    className="mt-3 px-4 py-2 rounded-lg bg-primary text-on-primary font-label text-sm hover:brightness-110 transition"
                  >
                    ✅ Hoàn thành công việc
                  </button>
                )}
              </div>
            ))}
            {!jobs.length && <p className="text-on-surface-variant">Chưa có công việc.</p>}
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6">
          <h2 className="font-headline font-bold text-2xl text-on-surface mb-4">Hóa đơn của tôi </h2>
          <div className="space-y-4">
            {invoices.map((invoice) => (
              <div key={invoice.id} className="border border-outline-variant rounded-xl p-4">
                <p className="font-label text-on-surface">Hóa đơn #{invoice.id} - Job #{invoice.cong_viec_id}</p>
                <p className="text-sm text-on-surface-variant">{invoice.ten_dich_vu} - {Number(invoice.so_tien || 0).toLocaleString('vi-VN')}đ</p>
                <p className="text-sm text-on-surface-variant">Trạng thái: {invoice.trang_thai_thanh_toan}</p>
                {user?.vai_tro === 'customer' && invoice.trang_thai_thanh_toan === 'CHUA_THANH_TOAN' && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <input
                      className="px-3 py-2 rounded-lg border border-outline-variant bg-surface"
                      placeholder="Phương thức thanh toán"
                      value={paymentMethodByInvoice[invoice.id] || ''}
                      onChange={(e) =>
                        setPaymentMethodByInvoice((prev) => ({
                          ...prev,
                          [invoice.id]: e.target.value,
                        }))
                      }
                    />
                    <button onClick={() => handlePayInvoice(invoice.id)} className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label">
                      Thanh toán
                    </button>
                  </div>
                )}
              </div>
            ))}
            {!invoices.length && <p className="text-on-surface-variant">Chưa có hóa đơn.</p>}
          </div>
        </div>

        {user?.vai_tro === 'customer' && (
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6">
            <h2 className="font-headline font-bold text-2xl text-on-surface mb-4">Đánh giá người giúp việc</h2>
            <div className="space-y-6">
              {canReviewJobs.map((job) => (
                <div key={job.id} className="border border-outline-variant rounded-xl p-6 bg-surface space-y-4">
                  {/* Job Info */}
                  <div className="pb-4 border-b border-outline-variant">
                    <h3 className="font-headline font-bold text-on-surface mb-3">Thông tin công việc</h3>
                    <div className="grid md:grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-on-surface-variant">Công việc:</p>
                        <p className="font-label text-on-surface">#{job.id} - {job.ten_dich_vu}</p>
                      </div>
                      <div>
                        <p className="text-on-surface-variant">Ngày giờ:</p>
                        <p className="font-label text-on-surface">{new Date(job.thoi_gian_bat_dau).toLocaleString('vi-VN')}</p>
                      </div>
                      <div>
                        <p className="text-on-surface-variant">Địa chỉ:</p>
                        <p className="font-label text-on-surface">{job.dia_chi_lam_viec}</p>
                      </div>
                      <div>
                        <p className="text-on-surface-variant">Giá tiền:</p>
                        <p className="font-headline font-bold text-primary">{Number(job.tong_tien).toLocaleString('vi-VN')}đ</p>
                      </div>
                    </div>
                  </div>

                  {/* Helper Info */}
                  {job.ho_ten_helper && (
                    <div className="pb-4 border-b border-outline-variant">
                      <h3 className="font-headline font-bold text-on-surface mb-3">Thông tin người giúp việc</h3>
                      <div className="grid md:grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-on-surface-variant">Tên:</p>
                          <p className="font-label text-on-surface">{job.ho_ten_helper}</p>
                        </div>
                        <div>
                          <p className="text-on-surface-variant">Email:</p>
                          <p className="font-label text-on-surface">{job.email_helper}</p>
                        </div>
                        <div>
                          <p className="text-on-surface-variant">Điện thoại:</p>
                          <p className="font-label text-on-surface">{job.so_dien_thoai_helper}</p>
                        </div>
                        <div>
                          <p className="text-on-surface-variant">Địa chỉ:</p>
                          <p className="font-label text-on-surface">{job.dia_chi_helper}</p>
                        </div>
                        <div>
                          <p className="text-on-surface-variant">Kỹ năng:</p>
                          <p className="font-label text-on-surface">{job.ky_nang_helper}</p>
                        </div>
                        <div>
                          <p className="text-on-surface-variant">Đánh giá:</p>
                          <p className="font-label text-on-surface">⭐ {Number(job.diem_trung_binh_helper || 0).toFixed(1)}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Review Form */}
                  <div className="pt-4 space-y-3">
                    <h3 className="font-headline font-bold text-on-surface">Đánh giá của bạn</h3>
                    <div className="grid md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-label text-on-surface-variant mb-2">Số sao</label>
                        <select
                          className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface-container focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                          value={reviewByJob[job.id]?.so_sao || 5}
                          onChange={(e) =>
                            setReviewByJob((prev) => ({
                              ...prev,
                              [job.id]: {
                                so_sao: Number(e.target.value),
                                nhan_xet: prev[job.id]?.nhan_xet || '',
                              },
                            }))
                          }
                        >
                          {[1, 2, 3, 4, 5].map((star) => (
                            <option key={star} value={star}>{'⭐'.repeat(star)} {star} sao</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-label text-on-surface-variant mb-2">Nhận xét</label>
                      <textarea
                        className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface-container focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none"
                        placeholder="Chia sẻ trải nghiệm của bạn..."
                        rows={3}
                        value={reviewByJob[job.id]?.nhan_xet || ''}
                        onChange={(e) =>
                          setReviewByJob((prev) => ({
                            ...prev,
                            [job.id]: {
                              so_sao: prev[job.id]?.so_sao || 5,
                              nhan_xet: e.target.value,
                            },
                          }))
                        }
                      />
                    </div>
                    <button 
                      onClick={() => handleReview(job.id)} 
                      className="w-full px-4 py-3 rounded-lg bg-primary text-on-primary font-label font-bold hover:brightness-110 transition"
                    >
                      ✓ Gửi đánh giá
                    </button>
                  </div>
                </div>
              ))}
              {!canReviewJobs.length && <p className="text-center text-on-surface-variant py-8">Chưa có công việc hoàn thành để đánh giá.</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
