import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, MapPin, Star, Filter, ChevronDown } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import HelperCard from '../components/HelperCard';
import { api, ApiError } from '../lib/api';

type Service = {
  id: number;
  ten_dich_vu: string;
  mo_ta: string;
  gia_tham_khao: number;
};

type Helper = {
  nguoi_giup_viec_id: number;
  nguoi_dung_id: number;
  ho_ten: string;
  so_dien_thoai: string;
  dia_chi: string;
  ky_nang: string;
  trang_thai: string;
  diem_trung_binh: number;
};

export default function Search() {
  const [searchParams] = useSearchParams();
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [services, setServices] = useState<Service[]>([]);
  const [experienceLevels, setExperienceLevels] = useState<string[]>([]);
  const [helpers, setHelpers] = useState<Helper[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [dichVu, setDichVu] = useState(searchParams.get('service') || '');
  const [khuVuc, setKhuVuc] = useState(searchParams.get('location') || '');
  const [chiSanSang, setChiSanSang] = useState(true);
  const [sapXep, setSapXep] = useState<'desc' | 'asc'>('desc');

  const selectedService = useMemo(
    () => services.find((service) => service.ten_dich_vu === dichVu),
    [dichVu, services]
  );

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [serviceRes, helperRes] = await Promise.all([
        api.getMetadata(),
        api.getHelpers({
          dich_vu: dichVu || undefined,
          khu_vuc: khuVuc || undefined,
          chi_san_sang: chiSanSang,
          sap_xep_diem: sapXep,
        }),
      ]);
      setServices(serviceRes.metadata.services || []);
      setExperienceLevels(serviceRes.metadata.experience_levels || []);
      setHelpers(helperRes.helpers || []);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Khong the tai du lieu';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />
      
      {/* Search Header */}
      <div className="bg-surface-container-lowest border-b border-outline-variant py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-headline font-bold text-3xl text-on-surface mb-6">Tìm người giúp việc</h1>
          
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5" />
              <input 
                type="text" 
                placeholder="Dịch vụ bạn cần (VD: Dọn dẹp, Trông trẻ...)" 
                className="w-full pl-12 pr-4 py-3 bg-surface border border-outline-variant rounded-xl font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                value={dichVu}
                onChange={(e) => setDichVu(e.target.value)}
              />
            </div>
            <div className="flex-1 relative">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5" />
              <input
                type="text"
                value={khuVuc}
                onChange={(e) => setKhuVuc(e.target.value)}
                placeholder="Khu vực (VD: Quận 1)"
                className="w-full pl-12 pr-4 py-3 bg-surface border border-outline-variant rounded-xl font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <button
              onClick={fetchData}
              className="hidden md:inline-flex bg-primary text-on-primary px-6 py-3 rounded-xl font-label font-bold hover:bg-primary/90 transition-colors"
            >
              Tìm kiếm
            </button>
            <button className="md:hidden flex items-center justify-center gap-2 bg-surface-container py-3 rounded-xl font-label font-medium text-on-surface" onClick={() => setIsFilterOpen(!isFilterOpen)}>
              <Filter className="w-5 h-5" />
              Bộ lọc
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex gap-8">
        {/* Sidebar Filters */}
        <div className={`w-full md:w-64 flex-shrink-0 ${isFilterOpen ? 'block' : 'hidden md:block'}`}>
          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant p-6 sticky top-28">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-headline font-bold text-lg text-on-surface">Bộ lọc</h3>
              <button className="text-primary font-label text-sm hover:underline">Xóa tất cả</button>
            </div>

            {/* Filter Group: Service Type */}
            <div className="mb-6">
              <h4 className="font-label font-bold text-on-surface mb-3">Loại dịch vụ</h4>
              <div className="space-y-3">
                <select
                  className="w-full px-4 py-2 bg-surface border border-outline-variant rounded-lg font-body text-on-surface focus:outline-none focus:border-primary"
                  value={dichVu}
                  onChange={(e) => setDichVu(e.target.value)}
                >
                  <option value="">Tất cả dịch vụ</option>
                  {services.map((service) => (
                    <option key={service.id} value={service.ten_dich_vu}>
                      {service.ten_dich_vu}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Filter Group: Price */}
            <div className="mb-6">
              <h4 className="font-label font-bold text-on-surface mb-3">Mức giá (VNĐ/giờ)</h4>
              <div className="flex items-center gap-2">
                <input type="number" placeholder="Từ" className="w-full px-3 py-2 bg-surface border border-outline-variant rounded-lg font-body text-sm" />
                <span className="text-on-surface-variant">-</span>
                <input type="number" placeholder="Đến" className="w-full px-3 py-2 bg-surface border border-outline-variant rounded-lg font-body text-sm" />
              </div>
            </div>

            {/* Filter Group: Rating */}
            <div className="mb-6">
              <h4 className="font-label font-bold text-on-surface mb-3">Đánh giá tối thiểu</h4>
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary"
                    checked={chiSanSang}
                    onChange={(e) => setChiSanSang(e.target.checked)}
                  />
                  <span className="font-body text-on-surface">Chỉ hiển thị người đang sẵn sàng</span>
                </label>
              </div>
            </div>

            {/* Filter Group: Experience */}
            <div>
              <h4 className="font-label font-bold text-on-surface mb-3">Kinh nghiệm</h4>
              <select className="w-full px-4 py-2 bg-surface border border-outline-variant rounded-lg font-body text-on-surface focus:outline-none focus:border-primary">
                <option>Bất kỳ</option>
                {experienceLevels.map((level) => (
                  <option key={level}>{level}</option>
                ))}
              </select>
            </div>

            <button
              onClick={fetchData}
              className="w-full mt-6 bg-primary text-on-primary py-3 rounded-xl font-label font-bold hover:bg-primary/90"
            >
              Áp dụng
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <div className="flex justify-between items-center mb-6">
            <p className="font-body text-on-surface-variant">Tìm thấy <span className="font-bold text-on-surface">{helpers.length}</span> người giúp việc phù hợp</p>
            <div className="flex items-center gap-2">
              <span className="font-body text-sm text-on-surface-variant">Sắp xếp theo:</span>
              <div className="relative">
                <select
                  className="appearance-none bg-transparent font-label font-medium text-on-surface pr-6 focus:outline-none cursor-pointer"
                  value={sapXep}
                  onChange={(e) => {
                    const value = e.target.value === 'asc' ? 'asc' : 'desc';
                    setSapXep(value);
                  }}
                >
                  <option value="desc">Đánh giá cao nhất</option>
                  <option value="asc">Đánh giá thấp nhất</option>
                </select>
                <ChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant pointer-events-none" />
              </div>
            </div>
          </div>

          {error && <p className="mb-6 text-error font-body">{error}</p>}
          {loading && <p className="mb-6 text-on-surface-variant font-body">Đang tải dữ liệu...</p>}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {helpers.map((helper) => (
              <div key={helper.nguoi_giup_viec_id}>
                <HelperCard
                  id={String(helper.nguoi_giup_viec_id)}
                  name={helper.ho_ten}
                  image="https://images.unsplash.com/photo-1551836022-deb4988cc6c0?auto=format&fit=crop&q=80"
                  rating={Number(helper.diem_trung_binh || 0)}
                  reviews={0}
                  location={helper.dia_chi || 'Chưa cập nhật'}
                  price={`${Number(selectedService?.gia_tham_khao || 0).toLocaleString('vi-VN')}đ`}
                  skills={
                    helper.ky_nang
                      ? helper.ky_nang.split(',').map((item) => item.trim()).filter(Boolean)
                      : []
                  }
                  helperData={helper}
                />
              </div>
            ))}
          </div>

          {!loading && helpers.length === 0 && (
            <div className="mt-12 bg-surface-container-lowest border border-outline-variant rounded-2xl p-8 text-center">
              <Star className="w-10 h-10 text-on-surface-variant mx-auto mb-3" />
              <p className="font-body text-on-surface">Không tìm thấy người giúp việc phù hợp với bộ lọc hiện tại.</p>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
