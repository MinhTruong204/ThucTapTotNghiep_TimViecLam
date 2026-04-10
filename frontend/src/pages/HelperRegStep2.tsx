import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Briefcase, CreditCard } from 'lucide-react';
import Navbar from '../components/Navbar';
import { api, ApiError } from '../lib/api';

type Service = {
  id: number;
  ten_dich_vu: string;
  mo_ta: string;
};

export default function HelperRegStep2() {
  const [services, setServices] = useState<Service[]>([]);
  const [experienceLevels, setExperienceLevels] = useState<string[]>([]);
  const [workShifts, setWorkShifts] = useState<string[]>([]);
  const [selectedServices, setSelectedServices] = useState<number[]>([]);
  const [selectedShifts, setSelectedShifts] = useState<string[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const result = await api.getMetadata();
        const metadata = result.metadata;

        const fetchedServices = metadata.services || [];
        setServices(fetchedServices);
        setExperienceLevels(metadata.experience_levels || []);
        setWorkShifts(metadata.work_shifts || []);

        if (fetchedServices.length) {
          setSelectedServices([fetchedServices[0].id]);
        }

        if (metadata.work_shifts?.length) {
          setSelectedShifts(metadata.work_shifts.slice(0, 2));
        }
      } catch (err) {
        const message = err instanceof ApiError ? err.message : 'Khong the tai metadata';
        setError(message);
      }
    };

    load();
  }, []);

  const toggleService = (serviceId: number) => {
    setSelectedServices((prev) =>
      prev.includes(serviceId) ? prev.filter((id) => id !== serviceId) : [...prev, serviceId]
    );
  };

  const toggleShift = (shift: string) => {
    setSelectedShifts((prev) =>
      prev.includes(shift) ? prev.filter((item) => item !== shift) : [...prev, shift]
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />
      
      <div className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Link to="/register-helper/step-1" className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors mb-6 font-label font-medium">
          <ArrowLeft className="w-5 h-5" />
          Quay lại
        </Link>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            <span className="font-label font-bold text-primary">Bước 2: Thông tin công việc</span>
            <span className="font-label font-medium text-on-surface-variant">2/3</span>
          </div>
          <div className="w-full bg-surface-container-highest rounded-full h-2">
            <div className="bg-primary h-2 rounded-full" style={{ width: '66%' }}></div>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-10 border border-outline-variant shadow-sm">
          <h1 className="font-headline font-bold text-3xl text-on-surface mb-2">Thông tin công việc</h1>
          <p className="font-body text-on-surface-variant mb-8">Chọn dịch vụ bạn muốn cung cấp và thiết lập mức giá.</p>
          {error && <p className="mb-6 text-sm text-error">{error}</p>}

          <form className="space-y-8">
            {/* Service Type */}
            <div>
              <label className="block font-label font-bold text-on-surface mb-4">Dịch vụ cung cấp (Có thể chọn nhiều)</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {services.map((service) => {
                  const checked = selectedServices.includes(service.id);
                  return (
                    <label
                      key={service.id}
                      className={`flex items-start gap-3 p-4 border rounded-xl cursor-pointer transition-colors ${
                        checked
                          ? 'border-primary bg-primary-fixed/10'
                          : 'border-outline-variant hover:bg-surface-container-lowest'
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="mt-1 w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary"
                        checked={checked}
                        onChange={() => toggleService(service.id)}
                      />
                      <div>
                        <span className="block font-label font-bold text-on-surface">{service.ten_dich_vu}</span>
                        <span className="font-body text-xs text-on-surface-variant">{service.mo_ta || 'Dich vu duoc cap nhat tu he thong'}</span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block font-label font-medium text-on-surface mb-2">Kinh nghiệm làm việc</label>
                <div className="relative">
                  <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5" />
                  <select className="w-full pl-12 pr-4 py-3 bg-surface border border-outline-variant rounded-xl font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary appearance-none">
                    {experienceLevels.map((level) => (
                      <option key={level}>{level}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-label font-medium text-on-surface mb-2">Mức giá mong muốn (VNĐ/giờ)</label>
                <div className="relative">
                  <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5" />
                  <input 
                    type="number" 
                    className="w-full pl-12 pr-4 py-3 bg-surface border border-outline-variant rounded-xl font-body text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    placeholder="VD: 80000"
                    defaultValue="80000"
                  />
                </div>
              </div>
            </div>

            {/* Availability */}
            <div>
              <label className="block font-label font-bold text-on-surface mb-4">Thời gian có thể làm việc</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {workShifts.map((time) => (
                  <label key={time} className="flex items-center gap-2 p-3 border border-outline-variant rounded-lg cursor-pointer hover:bg-surface-container transition-colors">
                    <input
                      type="checkbox"
                      className="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary"
                      checked={selectedShifts.includes(time)}
                      onChange={() => toggleShift(time)}
                    />
                    <span className="font-body text-sm text-on-surface">{time}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="pt-6 flex justify-between items-center border-t border-outline-variant">
              <Link to="/register-helper/step-1" className="text-on-surface-variant font-label font-medium hover:text-primary transition-colors">
                Lưu nháp
              </Link>
              <Link 
                to="/register-helper/step-3" 
                className="bg-primary text-on-primary px-8 py-3 rounded-xl font-label font-bold hover:bg-primary/90 transition-colors shadow-md"
              >
                Tiếp tục
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
