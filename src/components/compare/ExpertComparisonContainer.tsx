import React, { useState, useEffect } from "react";
import { ExpertComparison, type ComparedExpert, type DirectoryExpertOption } from "./ExpertComparison";
import { Loader2, AlertCircle } from "lucide-react";

export function ExpertComparisonContainer() {
  const [experts, setExperts] = useState<ComparedExpert[]>([]);
  const [directoryExperts, setDirectoryExperts] = useState<DirectoryExpertOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadComparisonData = async (idsList: string[]) => {
    if (!idsList || idsList.length === 0) {
      setExperts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/experts/compare?ids=${encodeURIComponent(idsList.join(","))}`);
      const data = await res.json();

      if (data.success && Array.isArray(data.experts)) {
        setExperts(data.experts);
      } else {
        setError(data.error || "Failed to load comparison data");
      }
    } catch (err: any) {
      console.error("Comparison fetch error:", err);
      setError("An error occurred while fetching expert details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ids: string[] = [];
    let filterDest = "";
    let filterVisa = "";
    let filterSort = "";

    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const urlIds = urlParams.get("ids");
      filterDest = (urlParams.get("destination") || "").trim().toLowerCase();
      filterVisa = (urlParams.get("visa") || "").trim().toLowerCase();
      filterSort = (urlParams.get("sort") || "").trim().toLowerCase();

      if (urlIds) {
        ids = urlIds.split(",").map(s => s.trim().replace(/^db_/i, "")).filter(Boolean);
      } else {
        try {
          const stored = localStorage.getItem("compare_experts");
          if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed)) {
              ids = parsed.map(s => String(s).replace(/^db_/i, "")).filter(Boolean);
            }
          }
        } catch (e) {
          console.error("Error reading localStorage:", e);
        }
      }
    }

    if (ids.length > 0) {
      loadComparisonData(ids);
    }

    // Fetch real registered experts for "+ Add Expert", Popular Comparisons, and query-param auto-compare (zero dummy data)
    fetch("/api/experts")
      .then(r => r.json())
      .then(data => {
        if ((data?.success || data?.status === "success") && Array.isArray(data.experts)) {
          const realRows = data.experts.filter((row: any) => !row.isDummy && !String(row.id).startsWith("dummy_"));
          const mapped: DirectoryExpertOption[] = data.experts.map((row: any) => ({
            id: String(row.id).replace(/^db_/i, ""),
            name: row.businessName || row.business_name || row.fullName || row.full_name || row.name || "Registered Consultant",
            role: row.role || row.advisor_type || "Immigration Consultant",
            city: [row.city, row.country].filter(Boolean).join(", ") || "Global",
            image: row.image && !String(row.image).includes("unsplash") ? row.image : "",
            isVerified: Boolean(row.isVerified || row.is_verified),
          }));
          setDirectoryExperts(mapped);

          if (ids.length === 0) {
            const poolRows = realRows.length > 0 ? realRows : data.experts;
            let matched = poolRows.filter((row: any) => {
              const hay = JSON.stringify({
                countries: row.countries || row.targetCountries || row.country || "",
                specs: row.specialities || row.specializations || row.services || row.role || ""
              }).toLowerCase();
              const destOk = !filterDest || filterDest === "other" || hay.includes(filterDest);
              const visaKeyword = filterVisa.split(" ")[0] || "";
              const visaOk = !visaKeyword || hay.includes(visaKeyword);
              return destOk && visaOk;
            });
            if (matched.length === 0) matched = poolRows;

            if (filterSort.includes("fee") || filterSort.includes("lowest")) {
              matched = [...matched].sort((a: any, b: any) => (Number(a.consultationFee || a.hourlyRate || 9999) - Number(b.consultationFee || b.hourlyRate || 9999)));
            } else if (filterSort.includes("experience")) {
              matched = [...matched].sort((a: any, b: any) => (Number(b.yearsExperience || b.experience || 0) - Number(a.yearsExperience || a.experience || 0)));
            }

            const autoIds = matched
              .slice(0, 3)
              .map((row: any) => String(row.id).replace(/^db_/i, ""))
              .filter(Boolean);
            loadComparisonData(autoIds);
          }
        } else if (ids.length === 0) {
          setLoading(false);
        }
      })
      .catch(() => {
        if (ids.length === 0) setLoading(false);
      });
  }, []);

  const handleRemove = (removeId: string) => {
    const updated = experts.filter(e => e.id !== removeId);
    setExperts(updated);

    try {
      const stored = localStorage.getItem("compare_experts");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const newStored = parsed.filter(id => String(id).replace(/^db_/i, "") !== removeId);
          localStorage.setItem("compare_experts", JSON.stringify(newStored));
          window.dispatchEvent(new Event("compare_updated"));
        }
      }
    } catch (e) {}

    if (typeof window !== "undefined") {
      const newIds = updated.map(e => e.id).join(",");
      const newUrl = newIds ? `/compare/experts?ids=${newIds}` : `/compare/experts`;
      window.history.replaceState({}, "", newUrl);
    }
  };

  const handleAdd = (newExpert: any) => {
    const cleanId = String(newExpert.id).replace(/^db_/i, "");
    if (experts.some(e => e.id === cleanId)) return;
    if (experts.length >= 4) {
      alert("You can compare up to 4 experts at a time.");
      return;
    }

    const currentIds = experts.map(e => e.id);
    const updatedIds = [...currentIds, cleanId];

    try {
      localStorage.setItem("compare_experts", JSON.stringify(updatedIds));
      window.dispatchEvent(new Event("compare_updated"));
    } catch (e) {}

    if (typeof window !== "undefined") {
      window.history.replaceState({}, "", `/compare/experts?ids=${updatedIds.join(",")}`);
    }

    loadComparisonData(updatedIds);
  };

  if (loading) {
    return (
      <div className="bg-white/95 backdrop-blur-sm rounded-[28px] border border-[#dccaf7]/80 p-14 sm:p-20 text-center shadow-[0_20px_50px_-20px_rgba(67,15,122,0.16)]">
        <div className="w-14 h-14 rounded-2xl bg-[#f7f2fe] border border-[#dccaf7] flex items-center justify-center mx-auto mb-4">
          <Loader2 className="w-7 h-7 text-[#581db5] animate-spin" />
        </div>
        <h3 className="text-lg font-extrabold text-[#1b1233] tracking-tight">
          Loading live comparison matrix...
        </h3>
        <p className="text-xs sm:text-sm text-[#675f80] font-medium mt-1">
          Fetching real consultant credentials, specialities, and consultation pricing
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-[28px] border border-rose-200 p-8 sm:p-12 text-center shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto mb-3">
          <AlertCircle className="w-6 h-6 text-rose-600" />
        </div>
        <h3 className="font-extrabold text-slate-900 text-base">{error}</h3>
        <p className="text-xs text-slate-500 mt-1">Please refresh or select consultants again from Find Experts.</p>
      </div>
    );
  }

  return (
    <ExpertComparison
      experts={experts}
      directoryExperts={directoryExperts}
      onRemove={handleRemove}
      onAdd={handleAdd}
    />
  );
}
