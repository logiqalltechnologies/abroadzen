import React, { useEffect } from 'react';
import { ExpertProfileDetail } from './ExpertProfileDetail';

interface ExpertProfileModalProps {
  expert: any;
  isOpen?: boolean;
  onClose: () => void;
  onBookClick?: (expert: any) => void;
}

export function ExpertProfileModal({ expert, isOpen, onClose }: ExpertProfileModalProps) {
  useEffect(() => {
    if (!isOpen || !expert) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, expert]);

  if (!isOpen || !expert) return null;

  const related: any[] = [];

  return (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-950/80 backdrop-blur-md animate-fadeIn font-sans"
      onClick={onClose}
      data-lenis-prevent="true"
    >
      <div 
        className="relative w-full max-w-6xl bg-[#f8fafc] rounded-3xl shadow-2xl overflow-y-auto border border-slate-200 my-auto max-h-[92vh] flex flex-col font-sans text-slate-900 overscroll-contain custom-scrollbar p-2 sm:p-4"
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent="true"
      >
        <ExpertProfileDetail 
          expert={expert} 
          relatedExperts={related} 
          isModal={true} 
          onClose={onClose} 
        />
      </div>
    </div>
  );
}
