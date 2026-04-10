import React from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, ShieldCheck } from 'lucide-react';

interface HelperCardProps {
  id: string;
  name: string;
  image: string;
  rating: number;
  reviews: number;
  location: string;
  price: string;
  skills: string[];
  isVerified?: boolean;
  helperData?: {
    nguoi_giup_viec_id: number;
    ho_ten: string;
    dia_chi: string;
    ky_nang: string;
    diem_trung_binh: number;
    trang_thai: string;
  };
}

export default function HelperCard({
  id,
  name,
  image,
  rating,
  reviews,
  location,
  price,
  skills,
  isVerified = true,
  helperData
}: HelperCardProps) {
  return (
    <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant overflow-hidden hover:shadow-lg transition-all duration-300 group">
      <div className="relative h-48 overflow-hidden">
        <img 
          src={image} 
          alt={name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        <button className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center text-on-surface hover:text-primary transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
        </button>
      </div>
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-headline font-bold text-xl text-on-surface">{name}</h3>
              {isVerified && <ShieldCheck className="w-5 h-5 text-primary" />}
            </div>
            <div className="flex items-center gap-1 text-on-surface-variant font-body text-sm">
              <MapPin className="w-4 h-4" />
              <span>{location}</span>
            </div>
          </div>
          <div className="flex items-center gap-1 bg-surface-container px-2 py-1 rounded-lg">
            <Star className="w-4 h-4 text-tertiary-fixed-dim fill-current" />
            <span className="font-label font-bold text-on-surface">{rating}</span>
            <span className="text-on-surface-variant text-sm">({reviews})</span>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2 mb-6">
          {skills.map((skill, index) => (
            <span key={index} className="px-3 py-1 bg-secondary-container text-on-secondary-container rounded-full font-label text-sm">
              {skill}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-outline-variant">
          <div>
            <span className="font-headline font-bold text-lg text-primary">{price}</span>
            <span className="text-on-surface-variant font-body text-sm">/giờ</span>
          </div>
          <Link 
            to={`/helper/${id}`}
            state={helperData ? { helper: helperData } : undefined}
            className="px-6 py-2 bg-primary text-on-primary rounded-full font-label font-medium hover:bg-primary/90 transition-colors"
          >
            Xem hồ sơ
          </Link>
        </div>
      </div>
    </div>
  );
}
