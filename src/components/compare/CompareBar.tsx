import React, { useState, useEffect } from "react";
import { Scale, X, ArrowRight, ShieldCheck } from "lucide-react";

export function CompareBar() {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isVisible, setIsVisible] = useState(false);

  const updateFromStorage = () => {
    if (typeof window === "undefined") return;
    try {
      // Show ONLY on /find-experts page
      const currentPath = window.location.pathname.toLowerCase();
      if (!currentPath.includes("find-experts")) {
        setIsVisible(false);
        return;
      }

      const stored = localStorage.getItem("compare_experts");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setSelectedIds(parsed);
          setIsVisible(parsed.length > 0);
          return;
        }
      }
      setSelectedIds([]);
      setIsVisible(false);
    } catch (e) {
      setSelectedIds([]);
      setIsVisible(false);
    }
  };

  useEffect(() => {
    updateFromStorage();

    const handleStorageChange = () => {
      updateFromStorage();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("compare_updated", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("compare_updated", handleStorageChange);
    };
  }, []);

  const handleClear = () => {
    if (typeof window === "undefined") return;
    localStorage.removeItem("compare_experts");
    setSelectedIds([]);
    setIsVisible(false);
    window.dispatchEvent(new Event("compare_updated"));
  };

  if (!isVisible || selectedIds.length === 0) {
    return null;
  }

  const cleanIds = selectedIds.map(id => String(id).replace(/^db_/i, "")).join(",");
  const compareUrl = `/compare/experts?ids=${cleanIds}`;

  return (
    <div className="fixed bottom-[76px] md:bottom-5 left-1/2 -translate-x-1/2 z-50 w-[94%] max-w-2xl animate-in fade-in slide-in-from-bottom-5 duration-300 pointer-events-auto">
      <div className="bg-white/95 backdrop-blur-md text-[#141028] border border-[#e7e2f5] rounded-2xl p-2.5 sm:p-4 shadow-[0_20px_50px_-14px_rgba(67,15,122,0.22),0_4px_16px_rgba(20,16,40,0.06)] flex items-center justify-between gap-2 sm:gap-4 ring-1 ring-[#6545bc]/5">
        {/* Left: Icon & Count */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-[#f3efff] border border-[#e2d8fa] flex items-center justify-center shrink-0 text-[#5e24c6]">
            <Scale className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="font-bold text-xs sm:text-base text-[#141028] tracking-tight whitespace-nowrap">
                {selectedIds.length} <span className="hidden sm:inline">{selectedIds.length === 1 ? "Expert" : "Experts"} </span>Selected
              </span>
              <span className="hidden sm:inline-flex text-[10px] font-bold text-[#5e24c6] bg-[#f4f0ff] border border-[#dfd5fb] px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                Max 4
              </span>
            </div>
            <p className="text-xs text-[#64607a] truncate hidden sm:block">
              Side-by-side comparison with real database credentials
            </p>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            onClick={handleClear}
            className="text-xs font-semibold text-[#64607a] hover:text-rose-600 hover:bg-rose-50 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Clear comparison list"
          >
            Clear
          </button>

          <a
            href={compareUrl}
            className="bg-gradient-to-br from-[#5f27c7] to-[#44169c] hover:from-[#6d33d6] hover:to-[#4f1db3] text-white font-bold px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm transition-all shadow-[0_8px_20px_-4px_rgba(84,31,184,0.45)] hover:shadow-[0_12px_24px_-4px_rgba(84,31,184,0.55)] flex items-center gap-1 sm:gap-1.5 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Compare</span>
            <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
          </a>
        </div>
      </div>
    </div>
  );
}
