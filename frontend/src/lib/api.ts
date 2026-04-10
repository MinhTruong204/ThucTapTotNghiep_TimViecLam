import { getToken } from './auth';

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ||
  'http://localhost:4000/api';

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string | null;
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const token = options.token ?? getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    throw new ApiError(data?.message || 'Yeu cau that bai', res.status);
  }

  return data as T;
}

export const api = {
  register(payload: {
    ho_ten: string;
    email: string;
    mat_khau: string;
    so_dien_thoai?: string;
    vai_tro: 'customer' | 'helper';
  }) {
    return request<{ message: string; user: { id: number; ho_ten: string; email: string; vai_tro: string } }>(
      '/auth/register',
      { method: 'POST', body: payload }
    );
  },

  login(payload: { email: string; mat_khau: string }) {
    return request<{ message: string; token: string; user: { id: number; ho_ten: string; email: string; vai_tro: 'customer' | 'helper' | 'admin' } }>(
      '/auth/login',
      { method: 'POST', body: payload }
    );
  },

  getProfile() {
    return request<{ id: number; ho_ten: string; email: string; vai_tro: 'customer' | 'helper' | 'admin'; so_dien_thoai?: string; dia_chi?: string }>('/users/profile');
  },

  getServices() {
    return request<{ message: string; total: number; services: Array<{ id: number; ten_dich_vu: string; mo_ta: string; gia_tham_khao: number }> }>('/services');
  },

  getMetadata() {
    return request<{
      message: string;
      metadata: {
        services: Array<{ id: number; ten_dich_vu: string; mo_ta: string; gia_tham_khao: number }>;
        locations: string[];
        experience_levels: string[];
        work_shifts: string[];
        payment_methods: string[];
      };
    }>('/metadata');
  },

  getPlatformStats() {
    return request<{
      message: string;
      stats: {
        total_helpers: number;
        avg_rating: number;
        total_reviews: number;
        verification_percentage: number;
      };
    }>('/metadata/platform-stats');
  },

  createService(payload: { ten_dich_vu: string; mo_ta?: string; gia_tham_khao: number }) {
    return request<{ message: string; service: { id: number; ten_dich_vu: string; mo_ta: string; gia_tham_khao: number } }>('/services', {
      method: 'POST',
      body: payload,
    });
  },

  updateService(id: number, payload: { ten_dich_vu: string; mo_ta?: string; gia_tham_khao: number }) {
    return request<{ message: string; service: { id: number; ten_dich_vu: string; mo_ta: string; gia_tham_khao: number } }>(`/services/${id}`, {
      method: 'PUT',
      body: payload,
    });
  },

  deleteService(id: number) {
    return request<{ message: string }>(`/services/${id}`, { method: 'DELETE' });
  },

  getHelpers(params?: { dich_vu?: string; chi_san_sang?: boolean; sap_xep_diem?: 'asc' | 'desc'; khu_vuc?: string }) {
    const search = new URLSearchParams();
    if (params?.dich_vu) search.set('dich_vu', params.dich_vu);
    if (params?.chi_san_sang !== undefined) search.set('chi_san_sang', String(params.chi_san_sang));
    if (params?.sap_xep_diem) search.set('sap_xep_diem', params.sap_xep_diem);
    if (params?.khu_vuc) search.set('khu_vuc', params.khu_vuc);

    const query = search.toString();
    return request<{ message: string; total: number; helpers: Array<{ nguoi_giup_viec_id: number; nguoi_dung_id: number; ho_ten: string; so_dien_thoai: string; dia_chi: string; ky_nang: string; trang_thai: string; diem_trung_binh: number }> }>(
      `/helpers${query ? `?${query}` : ''}`
    );
  },

  getHelperDetail(id: number) {
    return request<{
      message: string;
      helper: {
        nguoi_giup_viec_id: number;
        nguoi_dung_id: number;
        ho_ten: string;
        so_dien_thoai: string;
        dia_chi: string;
        ky_nang: string;
        trang_thai: string;
        diem_trung_binh: number;
        total_reviews: number;
      };
    }>(`/helpers/${id}`);
  },

  updateHelperProfile(payload: { ky_nang: string; trang_thai: 'san_sang' | 'dang_ban' }) {
    return request<{ message: string; profile: unknown }>('/helpers/profile', {
      method: 'PUT',
      body: payload,
    });
  },

  getAdminHelpers(params?: { trang_thai_tai_khoan?: 'hoat_dong' | 'bi_khoa' }) {
    const search = new URLSearchParams();
    if (params?.trang_thai_tai_khoan) {
      search.set('trang_thai_tai_khoan', params.trang_thai_tai_khoan);
    }
    const query = search.toString();
    return request<{ message: string; total: number; helpers: Array<{ nguoi_giup_viec_id: number; nguoi_dung_id: number; ho_ten: string; email: string; so_dien_thoai: string; dia_chi: string; trang_thai_tai_khoan: 'hoat_dong' | 'bi_khoa'; ky_nang: string; trang_thai: 'san_sang' | 'dang_ban'; diem_trung_binh: number }> }>(
      `/helpers/admin${query ? `?${query}` : ''}`
    );
  },

  getAdminHelperDetail(id: number) {
    return request<{ helper: { nguoi_giup_viec_id: number; nguoi_dung_id: number; ho_ten: string; email: string; so_dien_thoai: string; dia_chi: string; trang_thai_tai_khoan: 'hoat_dong' | 'bi_khoa'; ky_nang: string; trang_thai: 'san_sang' | 'dang_ban'; diem_trung_binh: number } }>(`/helpers/admin/${id}`);
  },

  editAdminHelper(
    id: number,
    payload: { ho_ten: string; so_dien_thoai: string; dia_chi: string; ky_nang: string }
  ) {
    return request<{ message: string; helper: unknown }>(`/helpers/admin/${id}`, {
      method: 'PUT',
      body: payload,
    });
  },

  toggleAdminHelperLock(id: number) {
    return request<{ message: string; trang_thai_tai_khoan: 'hoat_dong' | 'bi_khoa' }>(
      `/helpers/admin/${id}/toggle-lock`,
      { method: 'PATCH' }
    );
  },

  getAdminHelperJobs(id: number) {
    return request<{ message: string; total: number; jobs: Array<{ id: number; trang_thai: string; thoi_gian_bat_dau: string; dia_chi_lam_viec: string; tong_tien: number; ghi_chu: string; ten_khach_hang: string; ten_dich_vu: string }> }>(`/helpers/admin/${id}/jobs`);
  },

  createJob(payload: { dich_vu_id: number; thoi_gian_bat_dau: string; dia_chi_lam_viec: string }) {
    return request<{ message: string; job: { id: number; khach_hang_id: number; dich_vu_id: number; thoi_gian_bat_dau: string; dia_chi_lam_viec: string; trang_thai: string; tong_tien: number } }>('/jobs', {
      method: 'POST',
      body: payload,
    });
  },

  assignHelper(jobId: number, payload: { nguoi_giup_viec_id: number }) {
    return request<{ message: string; job: unknown }>(`/jobs/${jobId}/assign`, {
      method: 'POST',
      body: payload,
    });
  },

  startJob(jobId: number) {
    return request<{ message: string; job: unknown }>(`/jobs/${jobId}/start`, {
      method: 'PUT',
    });
  },

  completeJob(jobId: number) {
    return request<{ message: string; data: { job: unknown; invoice: { id: number } } }>(`/jobs/${jobId}/complete`, {
      method: 'POST',
    });
  },

  getJobHistory() {
    return request<{ message: string; total: number; jobs: Array<{ id: number; khach_hang_id: number; nguoi_giup_viec_id: number | null; dich_vu_id: number; thoi_gian_bat_dau: string; dia_chi_lam_viec: string; trang_thai: 'CHO_XAC_NHAN' | 'DA_NHAN' | 'DANG_LAM' | 'HOAN_THANH'; tong_tien: number; ghi_chu: string; ten_dich_vu: string }> }>('/jobs/history');
  },

  getInvoices() {
    return request<{ message: string; total: number; invoices: Array<{ id: number; cong_viec_id: number; so_tien: number; trang_thai_thanh_toan: 'CHUA_THANH_TOAN' | 'DA_THANH_TOAN' | 'DA_HOAN_TIEN'; phuong_thuc_thanh_toan: string; thoi_gian_bat_dau: string; ten_dich_vu: string }> }>('/invoices');
  },

  payInvoice(id: number, payload: { phuong_thuc_thanh_toan: string }) {
    return request<{ message: string; invoice: unknown }>(`/invoices/${id}/pay`, {
      method: 'POST',
      body: payload,
    });
  },

  addReview(payload: { cong_viec_id: number; so_sao: number; nhan_xet?: string }) {
    return request<{ message: string; review: unknown }>('/reviews', {
      method: 'POST',
      body: payload,
    });
  },
};
