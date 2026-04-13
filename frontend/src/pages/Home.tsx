import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Sparkles, Baby, Heart, Star, Briefcase, CreditCard, Headset, ShieldCheck, ArrowRight } from 'lucide-react';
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
  ho_ten: string;
  dia_chi: string;
  ky_nang: string;
  diem_trung_binh: number;
  trang_thai: string;
};

export default function Home() {
  const [services, setServices] = useState<Service[]>([]);
  const [locations, setLocations] = useState<string[]>([]);
  const [featuredHelpers, setFeaturedHelpers] = useState<Helper[]>([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    avg_rating: 0,
    verification_percentage: 100,
  });

  useEffect(() => {
    const load = async () => {
      try {
        const [metadataRes, helperRes, statsRes] = await Promise.all([
          api.getMetadata(),
          api.getHelpers({ chi_san_sang: true, sap_xep_diem: 'desc' }),
          api.getPlatformStats(),
        ]);

        setServices(metadataRes.metadata.services || []);
        setLocations(metadataRes.metadata.locations || []);
        setFeaturedHelpers((helperRes.helpers || []).slice(0, 4));
        setStats({
          avg_rating: Number(statsRes.stats?.avg_rating || 0),
          verification_percentage: Number(statsRes.stats?.verification_percentage || 100),
        });
      } catch (err) {
        const message = err instanceof ApiError ? err.message : 'Khong the tai du lieu trang chu';
        setError(message);
      }
    };

    load();
  }, []);

  const topServices = useMemo(() => services.slice(0, 3), [services]);

  const getServiceVisual = (index: number) => {
    const visuals = [
      {
        icon: Sparkles,
        iconWrapperClass: 'bg-primary-container',
        iconClass: 'text-on-primary-container',
      },
      {
        icon: Baby,
        iconWrapperClass: 'bg-tertiary-container',
        iconClass: 'text-on-tertiary-container',
      },
      {
        icon: Heart,
        iconWrapperClass: 'bg-secondary-container',
        iconClass: 'text-on-secondary-container',
      },
    ];
    return visuals[index % visuals.length];
  };

  const buildSearchLink = () => {
    const params = new URLSearchParams();
    if (searchKeyword.trim()) params.set('service', searchKeyword.trim());
    if (selectedLocation.trim()) params.set('location', selectedLocation.trim());
    const query = params.toString();
    return `/search${query ? `?${query}` : ''}`;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar transparent />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80" 
            alt="Hero background" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-on-surface/90 to-on-surface/40"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="font-headline font-extrabold text-5xl lg:text-7xl text-white leading-tight mb-6">
              Tìm người giúp việc <span className="text-tertiary-fixed">tin cậy</span> dễ dàng
            </h1>
            <p className="font-body text-xl text-surface-variant mb-10">
              Kết nối với hàng ngàn người lao động đã được xác minh danh tính và đánh giá chất lượng. An tâm giao phó công việc nhà của bạn.
            </p>
            
            {/* Search Box */}
            <div className="bg-surface-container-lowest p-4 rounded-2xl shadow-xl flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5" />
                <input 
                  type="text" 
                  placeholder="Bạn cần giúp việc gì?" 
                  className="w-full pl-12 pr-4 py-4 bg-surface-container-low rounded-xl font-body text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                />
              </div>
              <div className="flex-1 relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5" />
                <select
                  className="w-full pl-12 pr-4 py-4 bg-surface-container-low rounded-xl font-body text-on-surface focus:outline-none focus:ring-2 focus:ring-primary appearance-none"
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                >
                  <option value="">Khu vực của bạn</option>
                  {locations.map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
              </div>
              <Link to={buildSearchLink()} className="bg-primary text-on-primary px-8 py-4 rounded-xl font-label font-bold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 whitespace-nowrap">
                Tìm kiếm
              </Link>
              <Link to="/booking/create" className="border-2 border-primary text-primary px-8 py-4 rounded-xl font-label font-bold hover:bg-primary/10 transition-colors flex items-center justify-center gap-2 whitespace-nowrap">
                <Briefcase className="w-5 h-5" />
                Tạo công việc
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-6 text-white font-body text-sm">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-tertiary-fixed" />
                <span>{stats.verification_percentage}% Đã xác minh</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-tertiary-fixed" />
                <span>Đánh giá {stats.avg_rating.toFixed(1)}/5</span>
              </div>
            </div>
            {error && <p className="mt-4 text-sm text-error">{error}</p>}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-headline font-bold text-4xl text-on-surface mb-4">Dịch vụ phổ biến</h2>
            <p className="font-body text-on-surface-variant text-lg">Chọn dịch vụ phù hợp với nhu cầu của gia đình bạn</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {topServices.map((service, index) => {
              const visual = getServiceVisual(index);
              const ServiceIcon = visual.icon;

              return (
                <Link
                  key={service.id}
                  to={`/search?service=${encodeURIComponent(service.ten_dich_vu)}`}
                  className="group bg-surface-container-lowest rounded-3xl p-8 border border-outline-variant hover:border-primary hover:shadow-xl transition-all duration-300"
                >
                  <div className={`w-16 h-16 ${visual.iconWrapperClass} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                    <ServiceIcon className={`w-8 h-8 ${visual.iconClass}`} />
                  </div>
                  <h3 className="font-headline font-bold text-2xl text-on-surface mb-3">{service.ten_dich_vu}</h3>
                  <p className="font-body text-on-surface-variant mb-6 line-clamp-2">
                    {service.mo_ta || `Gia tham khao ${Number(service.gia_tham_khao || 0).toLocaleString('vi-VN')}d/gio`}
                  </p>
                  <div className="flex items-center text-primary font-label font-bold group-hover:gap-2 transition-all">
                    <span>Tìm hiểu thêm</span>
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Helpers */}
      <section className="py-20 bg-surface-container-lowest">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="font-headline font-bold text-4xl text-on-surface mb-4">Người giúp việc nổi bật</h2>
              <p className="font-body text-on-surface-variant text-lg">Những ứng viên được đánh giá cao nhất trong tuần</p>
            </div>
            <Link to="/search" className="hidden md:flex items-center gap-2 text-primary font-label font-bold hover:opacity-80 transition-opacity">
              <span>Xem tất cả</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredHelpers.map((helper) => (
              <HelperCard
                key={helper.nguoi_giup_viec_id}
                id={String(helper.nguoi_giup_viec_id)}
                name={helper.ho_ten}
                image={`https://ui-avatars.com/api/?name=${encodeURIComponent(helper.ho_ten)}&background=0D8ABC&color=fff`}
                rating={Number(helper.diem_trung_binh || 0)}
                reviews={0}
                location={helper.dia_chi || 'Chua cap nhat'}
                price={services.length ? `${Number(services[0].gia_tham_khao || 0).toLocaleString('vi-VN')}đ` : 'Theo dich vu'}
                skills={helper.ky_nang ? helper.ky_nang.split(',').map((item) => item.trim()).filter(Boolean) : []}
                helperData={helper}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Become a Helper CTA */}
      <section className="py-20 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0,0 L100,0 L100,100 L0,100 Z" fill="url(#grid)" />
            <defs>
              <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.5" />
              </pattern>
            </defs>
          </svg>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
            <div className="lg:w-1/2 text-white">
              <h2 className="font-headline font-bold text-4xl lg:text-5xl mb-6">Trở thành đối tác của chúng tôi</h2>
              <p className="font-body text-xl text-primary-fixed-dim mb-8">
                Tự do làm việc, thu nhập hấp dẫn và được bảo vệ quyền lợi. Tham gia cộng đồng hàng ngàn người giúp việc chuyên nghiệp ngay hôm nay.
              </p>
              <ul className="space-y-4 mb-10">
                <li className="flex items-center gap-3 font-body text-lg">
                  <div className="w-6 h-6 rounded-full bg-tertiary-fixed flex items-center justify-center">
                    <CheckIcon className="w-4 h-4 text-on-tertiary-fixed" />
                  </div>
                  Làm chủ thời gian của bạn
                </li>
                <li className="flex items-center gap-3 font-body text-lg">
                  <div className="w-6 h-6 rounded-full bg-tertiary-fixed flex items-center justify-center">
                    <CheckIcon className="w-4 h-4 text-on-tertiary-fixed" />
                  </div>
                  Thu nhập lên đến 15.000.000đ/tháng
                </li>
                <li className="flex items-center gap-3 font-body text-lg">
                  <div className="w-6 h-6 rounded-full bg-tertiary-fixed flex items-center justify-center">
                    <CheckIcon className="w-4 h-4 text-on-tertiary-fixed" />
                  </div>
                  Hỗ trợ bảo hiểm tai nạn
                </li>
              </ul>
              <Link to="/register-helper/step-1" className="inline-flex items-center gap-2 bg-tertiary-fixed text-on-tertiary-fixed px-8 py-4 rounded-full font-label font-bold text-lg hover:bg-tertiary-fixed-dim transition-colors">
                Đăng ký ngay
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
            
            <div className="lg:w-1/2">
              <div className="relative">
                <div className="absolute inset-0 bg-tertiary-fixed rounded-3xl transform translate-x-4 translate-y-4"></div>
                <img 
                  src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&q=80" 
                  alt="Happy worker" 
                  className="relative z-10 rounded-3xl w-full object-cover aspect-[4/3] shadow-2xl"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Safety */}
      <section className="py-20 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-headline font-bold text-4xl text-on-surface mb-4">An tâm tuyệt đối</h2>
            <p className="font-body text-on-surface-variant text-lg">Sự an toàn của bạn và gia đình là ưu tiên hàng đầu của chúng tôi</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto bg-surface-container-highest rounded-full flex items-center justify-center mb-6">
                <ShieldCheck className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-headline font-bold text-xl text-on-surface mb-3">Xác minh danh tính</h3>
              <p className="font-body text-on-surface-variant">100% hồ sơ được kiểm tra CCCD và lý lịch tư pháp rõ ràng.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto bg-surface-container-highest rounded-full flex items-center justify-center mb-6">
                <Briefcase className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-headline font-bold text-xl text-on-surface mb-3">Đào tạo bài bản</h3>
              <p className="font-body text-on-surface-variant">Vượt qua bài kiểm tra kỹ năng và thái độ phục vụ chuyên nghiệp.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto bg-surface-container-highest rounded-full flex items-center justify-center mb-6">
                <CreditCard className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-headline font-bold text-xl text-on-surface mb-3">Thanh toán an toàn</h3>
              <p className="font-body text-on-surface-variant">Giao dịch minh bạch, giữ tiền an toàn cho đến khi hoàn thành công việc.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto bg-surface-container-highest rounded-full flex items-center justify-center mb-6">
                <Headset className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-headline font-bold text-xl text-on-surface mb-3">Hỗ trợ 24/7</h3>
              <p className="font-body text-on-surface-variant">Đội ngũ CSKH luôn sẵn sàng giải quyết mọi vấn đề phát sinh.</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function CheckIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M20 6 9 17l-5-5"/>
    </svg>
  );
}
