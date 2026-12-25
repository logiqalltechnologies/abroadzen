import React from "react";

interface BrandLogoProps {
  className?: string;
  iconClassName?: string;
  textClassName?: string;
}

export function BrandLogo({
  className = "",
  iconClassName = "h-8 sm:h-9 w-auto object-contain",
  textClassName = "text-[18px] sm:text-[21px]",
}: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`}>
      <img
        src="/logo-icon.png?v=2"
        alt=""
        aria-hidden="true"
        className={iconClassName}
      />
      <span
        className={`font-['Manrope'] font-extrabold tracking-[-0.03em] leading-none inline-flex items-baseline whitespace-nowrap antialiased ${textClassName}`}
      >
        <span className="text-[#111827]">Abroad</span>
        <span className="text-[#581db5]">Zen</span>
        <sup className="text-[9px] font-bold text-slate-500 ml-0.5">™</sup>
      </span>
    </span>
  );
}
