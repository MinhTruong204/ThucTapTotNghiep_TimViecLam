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

export default function Dashboard() {
  const user = getCurrentUser();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [helpers, setHelpers] = useState<Helper[]>([]);
  const [profileName, setProfileName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedHelperByJob, setSelectedHelperByJob] = useState<Record<number, number>>({});
  const [paymentMethodByInvoice, setPaymentMethodByInvoice] = useState<Record<number, string>>({});
  const [reviewByJob, setReviewByJob] = useState<Record<number, { so_sao: number; nhan_xet: string }>>({});
  const [helperSkill, setHelperSkill] = useState('');
  const [helperStatus, setHelperStatus] = useState<'san_sang' | 'dang_ban'>('san_sang');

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

      const jobsRes = await api.getJobHistory();
      setJobs(jobsRes.jobs || []);

      const invoicesRes = await api.getInvoices();
      setInvoices(invoicesRes.invoices || []);

      const helpersRes = await api.getHelpers({ chi_san_sang: true, sap_xep_diem: 'desc' });
      setHelpers(helpersRes.helpers || []);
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
      await api.updateHelperProfile({ ky_nang: helperSkill, trang_thai: helperStatus });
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
            <div className="grid gap-4 md:grid-cols-2">
              <input
                className="px-4 py-3 rounded-xl border border-outline-variant bg-surface"
                placeholder="Kỹ năng, phân tách bằng dấu phẩy"
                value={helperSkill}
                onChange={(e) => setHelperSkill(e.target.value)}
              />
              <select
                className="px-4 py-3 rounded-xl border border-outline-variant bg-surface"
                value={helperStatus}
                onChange={(e) => setHelperStatus(e.target.value === 'dang_ban' ? 'dang_ban' : 'san_sang')}
              >
                <option value="san_sang">Sẵn sàng</option>
                <option value="dang_ban">Đang bận</option>
              </select>
            </div>
            <button
              onClick={handleUpdateHelperProfile}
              className="mt-4 px-5 py-2 rounded-lg bg-primary text-on-primary font-label font-medium"
            >
              Cập nhật hồ sơ (/helpers/profile)
            </button>
          </div>
        )}

        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6">
          <h2 className="font-headline font-bold text-2xl text-on-surface mb-4">Lịch sử công việc (/jobs/history)</h2>
          <div className="space-y-4">
            {jobs.map((job) => (
              <div key={job.id} className="border border-outline-variant rounded-xl p-4">
                <p className="font-label text-on-surface">#{job.id} - {job.ten_dich_vu}</p>
                <p className="text-sm text-on-surface-variant">{job.thoi_gian_bat_dau} - {job.dia_chi_lam_viec}</p>
                <p className="text-sm text-on-surface-variant">Trạng thái: {job.trang_thai} - Tổng tiền: {Number(job.tong_tien || 0).toLocaleString('vi-VN')}đ</p>

                {user?.vai_tro === 'customer' && job.trang_thai === 'CHO_XAC_NHAN' && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <select
                      className="px-3 py-2 rounded-lg border border-outline-variant bg-surface"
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
                      Gán helper (/jobs/:id/assign)
                    </button>
                  </div>
                )}

                {user?.vai_tro === 'helper' && job.trang_thai === 'DA_NHAN' && (
                  <button onClick={() => handleStartJob(job.id)} className="mt-3 px-4 py-2 rounded-lg bg-primary text-on-primary font-label">
                    Bắt đầu (/jobs/:id/start)
                  </button>
                )}

                {user?.vai_tro === 'helper' && job.trang_thai === 'DANG_LAM' && (
                  <button onClick={() => handleCompleteJob(job.id)} className="mt-3 px-4 py-2 rounded-lg bg-primary text-on-primary font-label">
                    Hoàn thành (/jobs/:id/complete)
                  </button>
                )}
              </div>
            ))}
            {!jobs.length && <p className="text-on-surface-variant">Chưa có công việc.</p>}
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6">
          <h2 className="font-headline font-bold text-2xl text-on-surface mb-4">Hóa đơn của tôi (/invoices)</h2>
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
                      Thanh toán (/invoices/:id/pay)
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
            <h2 className="font-headline font-bold text-2xl text-on-surface mb-4">Đánh giá người giúp việc (/reviews)</h2>
            <div className="space-y-4">
              {canReviewJobs.map((job) => (
                <div key={job.id} className="border border-outline-variant rounded-xl p-4 space-y-3">
                  <p className="font-label text-on-surface">Job #{job.id} - {job.ten_dich_vu}</p>
                  <div className="grid md:grid-cols-2 gap-3">
                    <select
                      className="px-3 py-2 rounded-lg border border-outline-variant bg-surface"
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
                        <option key={star} value={star}>{star} sao</option>
                      ))}
                    </select>
                    <input
                      className="px-3 py-2 rounded-lg border border-outline-variant bg-surface"
                      placeholder="Nhận xét"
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
                  <button onClick={() => handleReview(job.id)} className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label">
                    Gửi đánh giá
                  </button>
                </div>
              ))}
              {!canReviewJobs.length && <p className="text-on-surface-variant">Chưa có job hoàn thành để đánh giá.</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
