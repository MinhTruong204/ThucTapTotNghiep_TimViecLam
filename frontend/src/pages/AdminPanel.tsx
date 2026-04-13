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

type TabType = 'services' | 'helpers' | 'helper-details';

export default function AdminPanel() {
  const user = getCurrentUser();
  const [activeTab, setActiveTab] = useState<TabType>('services');
  const [services, setServices] = useState<Service[]>([]);
  const [helpers, setHelpers] = useState<AdminHelper[]>([]);
  const [selectedHelper, setSelectedHelper] = useState<AdminHelper | null>(null);
  const [selectedHelperJobs, setSelectedHelperJobs] = useState<HelperJob[]>([]);
  const [statusFilter, setStatusFilter] = useState<'hoat_dong' | 'bi_khoa' | ''>('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [serviceForm, setServiceForm] = useState({ ten_dich_vu: '', mo_ta: '', gia_tham_khao: 0 });
  const [editServiceId, setEditServiceId] = useState<number | null>(null);

  const [helperEditForm, setHelperEditForm] = useState({ ho_ten: '', so_dien_thoai: '', dia_chi: '', ky_nang: [] as string[] });
  const [selectedSkill, setSelectedSkill] = useState('');

  const addSkill = () => {
    if (selectedSkill && !helperEditForm.ky_nang.includes(selectedSkill)) {
      setHelperEditForm((prev) => ({
        ...prev,
        ky_nang: [...prev.ky_nang, selectedSkill],
      }));
      setSelectedSkill('');
    }
  };

  const removeSkill = (skill: string) => {
    setHelperEditForm((prev) => ({
      ...prev,
      ky_nang: prev.ky_nang.filter((s) => s !== skill),
    }));
  };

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
      
      // Parse kỹ năng từ string thành array
      let skillsArray: string[] = [];
      if (helper.ky_nang) {
        if (Array.isArray(helper.ky_nang)) {
          skillsArray = helper.ky_nang;
        } else if (typeof helper.ky_nang === 'string') {
          skillsArray = helper.ky_nang.split(',').map(s => s.trim()).filter(s => s);
        }
      }
      
      setHelperEditForm({
        ho_ten: helper.ho_ten,
        so_dien_thoai: helper.so_dien_thoai || '',
        dia_chi: helper.dia_chi || '',
        ky_nang: skillsArray,
      });
      setSelectedSkill('');

      const jobs = await api.getAdminHelperJobs(helperId);
      setSelectedHelperJobs(jobs.jobs || []);
      setActiveTab('helper-details');
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Khong tai duoc chi tiet helper';
      setError(message);
    }
  };

  const handleSaveHelperEdit = async () => {
    if (!selectedHelper) return;
    try {
      // Convert array kỹ năng thành string trước khi gửi
      const dataToSave = {
        ...helperEditForm,
        ky_nang: helperEditForm.ky_nang.join(', '),
      };
      await api.editAdminHelper(selectedHelper.nguoi_giup_viec_id, dataToSave);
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
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="font-headline font-bold text-3xl text-on-surface">Trang quản trị</h1>
            <button
              onClick={loadAll}
              className="px-5 py-2 rounded-lg bg-primary text-on-primary font-label font-medium hover:brightness-110 transition"
            >
              ↻ Làm mới
            </button>
          </div>
          {loading && <p className="text-sm text-on-surface-variant">Đang tải dữ liệu...</p>}
          {error && <p className="text-sm text-error font-medium">{error}</p>}
        </div>

        {/* Tabs Navigation */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-1 mb-8 flex gap-1">
          <button
            onClick={() => setActiveTab('services')}
            className={`flex-1 px-6 py-3 rounded-xl font-label font-medium transition ${
              activeTab === 'services'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface hover:bg-surface-container'
            }`}
          >
            Quản lý dịch vụ
          </button>
          <button
            onClick={() => setActiveTab('helpers')}
            className={`flex-1 px-6 py-3 rounded-xl font-label font-medium transition ${
              activeTab === 'helpers'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface hover:bg-surface-container'
            }`}
          >
             Danh sách helper
          </button>
          {selectedHelper && (
            <button
              onClick={() => setActiveTab('helper-details')}
              className={`flex-1 px-6 py-3 rounded-xl font-label font-medium transition ${
                activeTab === 'helper-details'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface hover:bg-surface-container'
              }`}
            >
              Chi tiết helper
            </button>
          )}
        </div>

        {/* Content Area */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6">
          {/* Services Tab */}
          {activeTab === 'services' && (
            <div className="space-y-6">
              <h2 className="font-headline font-bold text-2xl text-on-surface">Quản lý dịch vụ</h2>

              {/* Service Form */}
              <div className="bg-surface rounded-xl p-6 border border-outline-variant">
                <h3 className="font-headline font-semibold text-lg text-on-surface mb-4">
                  {editServiceId ? 'Cập nhật dịch vụ' : 'Thêm dịch vụ mới'}
                </h3>
                <div className="grid gap-4 mb-4">
                  <input
                    className="px-4 py-3 rounded-lg border border-outline-variant bg-surface-container focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    placeholder="Tên dịch vụ"
                    value={serviceForm.ten_dich_vu}
                    onChange={(e) => setServiceForm((prev) => ({ ...prev, ten_dich_vu: e.target.value }))}
                  />
                  <input
                    className="px-4 py-3 rounded-lg border border-outline-variant bg-surface-container focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    placeholder="Mô tả"
                    value={serviceForm.mo_ta}
                    onChange={(e) => setServiceForm((prev) => ({ ...prev, mo_ta: e.target.value }))}
                  />
                  <input
                    type="number"
                    className="px-4 py-3 rounded-lg border border-outline-variant bg-surface-container focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    placeholder="Giá tham khảo"
                    value={serviceForm.gia_tham_khao}
                    onChange={(e) => setServiceForm((prev) => ({ ...prev, gia_tham_khao: Number(e.target.value) }))}
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleSaveService}
                    className="px-6 py-2 rounded-lg bg-primary text-on-primary font-label font-medium hover:brightness-110 transition"
                  >
                    {editServiceId ? '✓ Cập nhật' : '+ Thêm mới'}
                  </button>
                  <button
                    onClick={resetServiceForm}
                    className="px-6 py-2 rounded-lg border border-outline-variant text-on-surface font-label hover:bg-surface-container transition"
                  >
                    ✕ Làm trống
                  </button>
                </div>
              </div>

              {/* Services List */}
              <div className="space-y-3">
                <h3 className="font-headline font-semibold text-lg text-on-surface">Danh sách dịch vụ ({services.length})</h3>
                {services.length > 0 ? (
                  <div className="max-h-96 overflow-y-auto pr-2 space-y-3">
                    {services.map((service) => (
                      <div key={service.id} className="border border-outline-variant rounded-lg p-4 bg-surface hover:bg-surface-container transition">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-label font-semibold text-on-surface">#{service.id} - {service.ten_dich_vu}</p>
                            <p className="text-sm text-on-surface-variant mt-1">{service.mo_ta}</p>
                          </div>
                          <p className="font-headline font-bold text-primary text-lg">
                            {Number(service.gia_tham_khao || 0).toLocaleString('vi-VN')}đ
                          </p>
                        </div>
                        <div className="flex gap-2 mt-3">
                          <button
                            onClick={() => {
                              setEditServiceId(service.id);
                              setServiceForm({
                                ten_dich_vu: service.ten_dich_vu,
                                mo_ta: service.mo_ta || '',
                                gia_tham_khao: Number(service.gia_tham_khao || 0),
                              });
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="px-4 py-1.5 rounded-lg border border-outline-variant text-sm font-label hover:bg-surface-container transition"
                          >
                            ✎ Sửa
                          </button>
                          <button
                            onClick={() => handleDeleteService(service.id)}
                            className="px-4 py-1.5 rounded-lg border border-error text-error text-sm font-label hover:bg-error hover:text-on-error transition"
                          >
                            🗑 Xóa
                          </button>
                        </div>
                      </div>
                    ))} 
                  </div>
                ) : (
                  <p className="text-on-surface-variant text-center py-8">Chưa có dịch vụ nào. Thêm một dịch vụ mới bằng form phía trên.</p>
                )}
              </div>
            </div>
          )}

          {/* Helpers Tab */}
          {activeTab === 'helpers' && (
            <div className="space-y-6">
              <h2 className="font-headline font-bold text-2xl text-on-surface">Danh sách helper</h2>

              {/* Filter */}
              <div className="bg-surface rounded-xl p-4 border border-outline-variant">
                <label className="block text-sm font-label text-on-surface-variant mb-2">Lọc theo trạng thái:</label>
                <select
                  className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface-container focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter((e.target.value as 'hoat_dong' | 'bi_khoa' | '') || '')}
                >
                  <option value="">Tất cả trạng thái ({helpers.length})</option>
                  <option value="hoat_dong">✓ Hoạt động ({helpers.filter(h => h.trang_thai_tai_khoan === 'hoat_dong').length})</option>
                  <option value="bi_khoa">Bị khóa ({helpers.filter(h => h.trang_thai_tai_khoan === 'bi_khoa').length})</option>
                </select>
              </div>

              {/* Helpers List */}
              <div className="max-h-96 overflow-y-auto pr-2 space-y-3">
                {helpers.length > 0 ? (
                  helpers.map((helper) => (
                    <div
                      key={helper.nguoi_giup_viec_id}
                      className="border border-outline-variant rounded-lg p-4 bg-surface hover:bg-surface-container transition cursor-pointer"
                      onClick={() => handleSelectHelper(helper.nguoi_giup_viec_id)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-label font-semibold text-on-surface">#{helper.nguoi_giup_viec_id} - {helper.ho_ten}</p>
                          <p className="text-sm text-on-surface-variant">{helper.email}</p>
                          <p className="text-sm text-on-surface-variant">{helper.so_dien_thoai}</p>
                        </div>
                        <div className="text-right">
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                              helper.trang_thai_tai_khoan === 'hoat_dong'
                                ? 'bg-primary/20 text-primary'
                                : 'bg-error/20 text-error'
                            }`}
                          >
                            {helper.trang_thai_tai_khoan === 'hoat_dong' ? '✓ Hoạt động' : ' Bị khóa'}
                          </span>
                          <p className="text-xs text-on-surface-variant mt-2">⭐ {Number(helper.diem_trung_binh).toFixed(1)}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-3 text-xs">
                        <span className="px-3 py-1 rounded-full bg-surface-container text-on-surface-variant">{helper.ky_nang}</span>
                        <span className={`px-3 py-1 rounded-full ${helper.trang_thai === 'san_sang' ? 'bg-primary/10 text-primary' : 'bg-on-surface-variant/10'}`}>
                          {helper.trang_thai === 'san_sang' ? 'Sẵn sàng' : 'Đang bận'}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-on-surface-variant text-center py-8">Không có helper nào.</p>
                )}
              </div>
            </div>
          )}

          {/* Helper Details Tab */}
          {activeTab === 'helper-details' && selectedHelper && (
            <div className="space-y-6">
              <h2 className="font-headline font-bold text-2xl text-on-surface">Chi tiết helper #{selectedHelper.nguoi_giup_viec_id}</h2>

              {/* Basic Info */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-surface rounded-xl p-6 border border-outline-variant space-y-4">
                  <h3 className="font-headline font-semibold text-lg text-on-surface">Thông tin cơ bản</h3>
                  <div>
                    <label className="block text-sm font-label text-on-surface-variant mb-2">Họ tên</label>
                    <input
                      className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface-container focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                      value={helperEditForm.ho_ten}
                      onChange={(e) => setHelperEditForm((prev) => ({ ...prev, ho_ten: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-label text-on-surface-variant mb-2">Số điện thoại</label>
                    <input
                      className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface-container focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                      value={helperEditForm.so_dien_thoai}
                      onChange={(e) => setHelperEditForm((prev) => ({ ...prev, so_dien_thoai: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-label text-on-surface-variant mb-2">Địa chỉ</label>
                    <input
                      className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface-container focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                      value={helperEditForm.dia_chi}
                      onChange={(e) => setHelperEditForm((prev) => ({ ...prev, dia_chi: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-label text-on-surface-variant mb-2">Kỹ năng (dịch vụ)</label>
                    
                    {/* Danh sách kỹ năng hiện tại */}
                    <div className="bg-surface-container rounded-lg p-3 mb-3 min-h-12 flex flex-wrap gap-2 items-center">
                      {helperEditForm.ky_nang.length > 0 ? (
                        helperEditForm.ky_nang.map((skill) => (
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
                  <div className="pt-4 space-y-2">
                    <button
                      onClick={handleSaveHelperEdit}
                      className="w-full px-4 py-3 rounded-lg bg-primary text-on-primary font-label font-medium hover:brightness-110 transition"
                    >
                      Lưu chỉnh sửa
                    </button>
                    <button
                      onClick={() => handleToggleLock(selectedHelper.nguoi_giup_viec_id)}
                      className={`w-full px-4 py-3 rounded-lg border font-label font-medium transition ${
                        selectedHelper.trang_thai_tai_khoan === 'hoat_dong'
                          ? 'border-error text-error hover:bg-error hover:text-on-error'
                          : 'border-primary text-primary hover:bg-primary hover:text-on-primary'
                      }`}
                    >
                      {selectedHelper.trang_thai_tai_khoan === 'hoat_dong' ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
                    </button>
                  </div>
                </div>

                {/* Job History */}
                <div className="bg-surface rounded-xl p-6 border border-outline-variant space-y-4">
                  <h3 className="font-headline font-semibold text-lg text-on-surface">Lịch sử công việc</h3>
                  <div className="max-h-80 overflow-y-auto pr-2 space-y-3">
                    {selectedHelperJobs.length > 0 ? (
                      selectedHelperJobs.map((job) => (
                        <div key={job.id} className="border border-outline-variant rounded-lg p-3 bg-surface-container">
                          <p className="font-label font-semibold text-on-surface">#{job.id} - {job.ten_dich_vu}</p>
                          <p className="text-sm text-on-surface-variant mt-1">{job.ten_khach_hang}</p>
                          <p className="text-sm text-on-surface-variant">{job.dia_chi_lam_viec}</p>
                          <p className="text-sm text-on-surface-variant">{job.thoi_gian_bat_dau}</p>
                          <div className="mt-2 flex items-center justify-between">
                            <span
                              className={`text-xs px-2 py-1 rounded-full font-semibold ${
                                job.trang_thai === 'hoan_thanh'
                                  ? 'bg-primary/20 text-primary'
                                  : 'bg-on-surface-variant/20 text-on-surface-variant'
                              }`}
                            >
                              {job.trang_thai}
                            </span>
                            <span className="font-headline font-bold text-primary text-sm">
                              {Number(job.tong_tien || 0).toLocaleString('vi-VN')}đ
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-on-surface-variant text-center py-8">Helper chưa có lịch sử công việc.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
