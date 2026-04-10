import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { api, ApiError } from '../lib/api';
import { getCurrentUser } from '../lib/auth';

type Service = {
  id: number;
  ten_dich_vu: string;
  mo_ta: string;
  gia_tham_khao: number;
};

type AdminHelper = {
  nguoi_giup_viec_id: number;
  nguoi_dung_id: number;
  ho_ten: string;
  email: string;
  so_dien_thoai: string;
  dia_chi: string;
  trang_thai_tai_khoan: 'hoat_dong' | 'bi_khoa';
  ky_nang: string;
  trang_thai: 'san_sang' | 'dang_ban';
  diem_trung_binh: number;
};

type HelperJob = {
  id: number;
  trang_thai: string;
  thoi_gian_bat_dau: string;
  dia_chi_lam_viec: string;
  tong_tien: number;
  ten_khach_hang: string;
  ten_dich_vu: string;
};

export default function AdminPanel() {
  const user = getCurrentUser();
  const [services, setServices] = useState<Service[]>([]);
  const [helpers, setHelpers] = useState<AdminHelper[]>([]);
  const [selectedHelper, setSelectedHelper] = useState<AdminHelper | null>(null);
  const [selectedHelperJobs, setSelectedHelperJobs] = useState<HelperJob[]>([]);
  const [statusFilter, setStatusFilter] = useState<'hoat_dong' | 'bi_khoa' | ''>('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [serviceForm, setServiceForm] = useState({ ten_dich_vu: '', mo_ta: '', gia_tham_khao: 0 });
  const [editServiceId, setEditServiceId] = useState<number | null>(null);

  const [helperEditForm, setHelperEditForm] = useState({ ho_ten: '', so_dien_thoai: '', dia_chi: '', ky_nang: '' });

  const loadAll = async () => {
    if (!user || user.vai_tro !== 'admin') {
      window.location.href = '/login';
      return;
    }

    setLoading(true);
    setError('');

    try {
      const [serviceRes, helperRes] = await Promise.all([
        api.getServices(),
        api.getAdminHelpers(statusFilter ? { trang_thai_tai_khoan: statusFilter } : undefined),
      ]);
      setServices(serviceRes.services || []);
      setHelpers(helperRes.helpers || []);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Khong the tai du lieu admin';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [statusFilter]);

  const resetServiceForm = () => {
    setServiceForm({ ten_dich_vu: '', mo_ta: '', gia_tham_khao: 0 });
    setEditServiceId(null);
  };

  const handleSaveService = async () => {
    try {
      if (editServiceId) {
        await api.updateService(editServiceId, serviceForm);
      } else {
        await api.createService(serviceForm);
      }
      resetServiceForm();
      await loadAll();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Luu dich vu that bai';
      setError(message);
    }
  };

  const handleDeleteService = async (id: number) => {
    try {
      await api.deleteService(id);
      await loadAll();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Xoa dich vu that bai';
      setError(message);
    }
  };

  const handleSelectHelper = async (helperId: number) => {
    try {
      const detail = await api.getAdminHelperDetail(helperId);
      const helper = detail.helper;
      setSelectedHelper(helper);
      setHelperEditForm({
        ho_ten: helper.ho_ten,
        so_dien_thoai: helper.so_dien_thoai || '',
        dia_chi: helper.dia_chi || '',
        ky_nang: helper.ky_nang || '',
      });

      const jobs = await api.getAdminHelperJobs(helperId);
      setSelectedHelperJobs(jobs.jobs || []);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Khong tai duoc chi tiet helper';
      setError(message);
    }
  };

  const handleSaveHelperEdit = async () => {
    if (!selectedHelper) return;
    try {
      await api.editAdminHelper(selectedHelper.nguoi_giup_viec_id, helperEditForm);
      await handleSelectHelper(selectedHelper.nguoi_giup_viec_id);
      await loadAll();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Cap nhat helper that bai';
      setError(message);
    }
  };

  const handleToggleLock = async (helperId: number) => {
    try {
      await api.toggleAdminHelperLock(helperId);
      await loadAll();
      if (selectedHelper?.nguoi_giup_viec_id === helperId) {
        await handleSelectHelper(helperId);
      }
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Khong doi duoc trang thai khoa/mo';
      setError(message);
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6">
          <h1 className="font-headline font-bold text-3xl text-on-surface mb-2">Trang quản trị</h1>
          <p className="font-body text-on-surface-variant">Bao phủ endpoint admin: /services và /helpers/admin*</p>
          <button onClick={loadAll} className="mt-4 px-5 py-2 rounded-lg bg-primary text-on-primary font-label font-medium">Làm mới</button>
          {loading && <p className="mt-3 text-sm text-on-surface-variant">Đang tải dữ liệu...</p>}
          {error && <p className="mt-3 text-sm text-error">{error}</p>}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6">
            <h2 className="font-headline font-bold text-2xl text-on-surface mb-4">Quản lý dịch vụ</h2>
            <div className="grid gap-3 mb-4">
              <input
                className="px-4 py-3 rounded-xl border border-outline-variant bg-surface"
                placeholder="Tên dịch vụ"
                value={serviceForm.ten_dich_vu}
                onChange={(e) => setServiceForm((prev) => ({ ...prev, ten_dich_vu: e.target.value }))}
              />
              <input
                className="px-4 py-3 rounded-xl border border-outline-variant bg-surface"
                placeholder="Mô tả"
                value={serviceForm.mo_ta}
                onChange={(e) => setServiceForm((prev) => ({ ...prev, mo_ta: e.target.value }))}
              />
              <input
                type="number"
                className="px-4 py-3 rounded-xl border border-outline-variant bg-surface"
                placeholder="Giá tham khảo"
                value={serviceForm.gia_tham_khao}
                onChange={(e) => setServiceForm((prev) => ({ ...prev, gia_tham_khao: Number(e.target.value) }))}
              />
            </div>
            <div className="flex gap-3 mb-5">
              <button onClick={handleSaveService} className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label">
                {editServiceId ? 'Cập nhật' : 'Thêm mới'}
              </button>
              <button onClick={resetServiceForm} className="px-4 py-2 rounded-lg border border-outline-variant font-label">
                Làm trống
              </button>
            </div>

            <div className="space-y-3">
              {services.map((service) => (
                <div key={service.id} className="border border-outline-variant rounded-xl p-3">
                  <p className="font-label text-on-surface">#{service.id} - {service.ten_dich_vu}</p>
                  <p className="text-sm text-on-surface-variant">{Number(service.gia_tham_khao || 0).toLocaleString('vi-VN')}đ</p>
                  <div className="mt-2 flex gap-2">
                    <button
                      onClick={() => {
                        setEditServiceId(service.id);
                        setServiceForm({
                          ten_dich_vu: service.ten_dich_vu,
                          mo_ta: service.mo_ta || '',
                          gia_tham_khao: Number(service.gia_tham_khao || 0),
                        });
                      }}
                      className="px-3 py-1 rounded-lg border border-outline-variant text-sm"
                    >
                      Sửa
                    </button>
                    <button
                      onClick={() => handleDeleteService(service.id)}
                      className="px-3 py-1 rounded-lg border border-error text-error text-sm"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6">
            <h2 className="font-headline font-bold text-2xl text-on-surface mb-4">Danh sách helper (admin)</h2>
            <select
              className="w-full mb-4 px-4 py-3 rounded-xl border border-outline-variant bg-surface"
              value={statusFilter}
              onChange={(e) => setStatusFilter((e.target.value as 'hoat_dong' | 'bi_khoa' | '') || '')}
            >
              <option value="">Tất cả trạng thái</option>
              <option value="hoat_dong">Hoạt động</option>
              <option value="bi_khoa">Bị khóa</option>
            </select>

            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {helpers.map((helper) => (
                <div key={helper.nguoi_giup_viec_id} className="border border-outline-variant rounded-xl p-3">
                  <p className="font-label text-on-surface">{helper.ho_ten} (#{helper.nguoi_giup_viec_id})</p>
                  <p className="text-sm text-on-surface-variant">{helper.email} - {helper.trang_thai_tai_khoan}</p>
                  <div className="mt-2 flex gap-2">
                    <button onClick={() => handleSelectHelper(helper.nguoi_giup_viec_id)} className="px-3 py-1 rounded-lg border border-outline-variant text-sm">
                      Chi tiết
                    </button>
                    <button onClick={() => handleToggleLock(helper.nguoi_giup_viec_id)} className="px-3 py-1 rounded-lg border border-outline-variant text-sm">
                      Khóa/Mở
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {selectedHelper && (
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6">
              <h2 className="font-headline font-bold text-2xl text-on-surface mb-4">Chi tiết helper #{selectedHelper.nguoi_giup_viec_id}</h2>
              <div className="grid gap-3">
                <input className="px-4 py-3 rounded-xl border border-outline-variant bg-surface" value={helperEditForm.ho_ten} onChange={(e) => setHelperEditForm((prev) => ({ ...prev, ho_ten: e.target.value }))} />
                <input className="px-4 py-3 rounded-xl border border-outline-variant bg-surface" value={helperEditForm.so_dien_thoai} onChange={(e) => setHelperEditForm((prev) => ({ ...prev, so_dien_thoai: e.target.value }))} />
                <input className="px-4 py-3 rounded-xl border border-outline-variant bg-surface" value={helperEditForm.dia_chi} onChange={(e) => setHelperEditForm((prev) => ({ ...prev, dia_chi: e.target.value }))} />
                <input className="px-4 py-3 rounded-xl border border-outline-variant bg-surface" value={helperEditForm.ky_nang} onChange={(e) => setHelperEditForm((prev) => ({ ...prev, ky_nang: e.target.value }))} />
              </div>
              <button onClick={handleSaveHelperEdit} className="mt-4 px-4 py-2 rounded-lg bg-primary text-on-primary font-label">Lưu chỉnh sửa (/helpers/admin/:id)</button>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6">
              <h2 className="font-headline font-bold text-2xl text-on-surface mb-4">Lịch sử công việc helper (/helpers/admin/:id/jobs)</h2>
              <div className="space-y-3">
                {selectedHelperJobs.map((job) => (
                  <div key={job.id} className="border border-outline-variant rounded-xl p-3">
                    <p className="font-label text-on-surface">Job #{job.id} - {job.ten_dich_vu}</p>
                    <p className="text-sm text-on-surface-variant">{job.ten_khach_hang} - {job.trang_thai}</p>
                    <p className="text-sm text-on-surface-variant">{job.thoi_gian_bat_dau} - {job.dia_chi_lam_viec}</p>
                  </div>
                ))}
                {!selectedHelperJobs.length && <p className="text-on-surface-variant">Helper chưa có lịch sử công việc.</p>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
