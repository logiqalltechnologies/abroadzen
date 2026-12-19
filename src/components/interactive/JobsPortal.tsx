import { useState, useEffect } from "react";
import {
  Briefcase, MapPin, Clock, Search, Filter, CheckCircle, Globe,
  ArrowRight, Shield, Plane, Star, BadgeCheck, DollarSign,
  Building2, Users, Zap, Code2, Stethoscope, HardHat,
  ChefHat, GraduationCap, Bookmark, BookmarkPlus,
  AlertCircle, AlertTriangle, CheckCircle2, Lock, X, Mail, Phone, User, Loader2,
  Sparkles,
} from "lucide-react";
import { JobSchema } from "../seo/JobSchema";
import { InternationalJobDriveShowcase } from "./InternationalJobDriveShowcase";

const initialJobs = [
  {
    id: "const-1",
    title: "Construction Crew Recruitment",
    company: "Maldives Agency Channel",
    location: "Greece 🇬🇷",
    country: "Greece",
    countryCode: "gr",
    category: "Engineering",
    salary: "EUR €2,200–€2,800",
    salaryNote: "per month",
    posted: "Urgent",
    type: "Contract (30 slots)",
    sponsorship: true,
    relocation: true,
    featured: true,
    urgent: true,
    isVerified: false,
    logo: "/images/construction_worker.jpg",
    heroImg: "/images/job_construction_greece.png",
    tags: ["Verified Contract", "Accommodations Provided", "Maldives Channel"],
    desc: "Urgent hiring of 30 construction crew workers for multiple major sites in Athens & Corfu, Greece. Verified employment contracts with accommodation fully provided.",
    icon: HardHat,
    iconColor: "from-amber-500 to-orange-600",
  },
  {
    id: "1",
    title: "Senior Full Stack Engineer",
    company: "Tech Innovations Inc.",
    location: "Toronto, Canada",
    country: "Canada",
    countryCode: "ca",
    category: "IT & Tech",
    salary: "CAD $95K–$120K",
    salaryNote: "per year",
    posted: "2h ago",
    type: "Full-Time",
    sponsorship: true,
    relocation: false,
    featured: true,
    urgent: true,
    isVerified: true,
    logo: "https://images.unsplash.com/photo-1549924231-f129b911e442?w=120&h=120&fit=crop",
    heroImg: "/images/job_tech_engineer.png",
    tags: ["React", "Node.js", "AWS", "LMIA"],
    desc: "Looking for an experienced Full Stack Engineer. LMIA work permit pathway available for the right candidate.",
    icon: Code2,
    iconColor: "from-violet-500 to-indigo-600",
  },
  {
    id: "2",
    title: "Registered Nurse — ICU Specialist",
    company: "Royal Dubai Hospital",
    location: "Dubai, UAE",
    country: "UAE",
    countryCode: "ae",
    category: "Healthcare",
    salary: "AED 12K–18K",
    salaryNote: "per month",
    posted: "5h ago",
    type: "Full-Time",
    sponsorship: true,
    relocation: true,
    featured: false,
    urgent: false,
    isVerified: true,
    logo: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=120&h=120&fit=crop",
    heroImg: "/images/job_nurse_dubai.png",
    tags: ["ICU", "DHA License", "Tax-Free", "Relocation"],
    desc: "Hiring ICU nurses for luxury hospital in Dubai. UAE employment visa provided. Tax-free salary with premium accommodation.",
    icon: Stethoscope,
    iconColor: "from-rose-500 to-pink-600",
  },

  {
    id: "4",
    title: "Executive Chef — Fine Dining",
    company: "The Ritz London",
    location: "London, UK",
    country: "UK",
    countryCode: "gb",
    category: "Hospitality",
    salary: "GBP £55K–£75K",
    salaryNote: "per year",
    posted: "3h ago",
    type: "Full-Time",
    sponsorship: true,
    relocation: false,
    featured: true,
    urgent: false,
    isVerified: true,
    logo: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=120&h=120&fit=crop",
    heroImg: "/images/job_chef_london.png",
    tags: ["Fine Dining", "Skilled Worker Visa", "Tier 2"],
    desc: "Prestigious fine-dining establishment seeks experienced executive chef. Full UK Skilled Worker permit support.",
    icon: ChefHat,
    iconColor: "from-emerald-500 to-teal-600",
  },
  {
    id: "5",
    title: "Data Scientist — AI Division",
    company: "DataViz GmbH",
    location: "Berlin, Germany",
    country: "Germany",
    countryCode: "de",
    category: "IT & Tech",
    salary: "€70K–€95K",
    salaryNote: "per year",
    posted: "6h ago",
    type: "Full-Time",
    sponsorship: true,
    relocation: true,
    featured: false,
    urgent: true,
    isVerified: true,
    logo: "https://images.unsplash.com/photo-1573804633927-bfcbcd909acd?w=120&h=120&fit=crop",
    heroImg: "/images/job_data_scientist_berlin.png",
    tags: ["Python", "ML/AI", "EU Blue Card", "Relocation"],
    desc: "Join our AI research division in Berlin. EU Blue Card work permit guidance, flexible hours, and relocation package included.",
    icon: Code2,
    iconColor: "from-amber-500 to-blue-600",
  },
  {
    id: "6",
    title: "University Lecturer — Business",
    company: "Auckland University",
    location: "Auckland, New Zealand",
    country: "New Zealand",
    countryCode: "nz",
    category: "Education",
    salary: "NZD $80K–$110K",
    salaryNote: "per year",
    posted: "2d ago",
    type: "Full-Time",
    sponsorship: true,
    relocation: true,
    featured: false,
    urgent: false,
    isVerified: true,
    logo: "https://images.unsplash.com/photo-1562774053-701939374585?w=120&h=120&fit=crop",
    heroImg: "/images/job_university_lecturer_auckland.png",
    tags: ["MBA", "PhD", "Work Visa NZ", "Relocation"],
    desc: "Auckland University seeks Business faculty. Accredited employer work visa support, family visa included, accommodation support.",
    icon: GraduationCap,
    iconColor: "from-purple-500 to-violet-600",
  },
];

const countryCards = [
  { name: "Canada",       code: "ca", jobs: "Verified Pilot", img: "/images/dest_canada_cold.png" },
  { name: "Dubai, UAE",   code: "ae", jobs: "Employment Visa", img: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=500&h=300&fit=crop&q=90" },
  { name: "UK",           code: "gb", jobs: "Skilled Worker", img: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=500&h=300&fit=crop&q=90" },
  { name: "Australia",    code: "au", jobs: "Verified Pilot", img: "https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?w=500&h=300&fit=crop&q=90" },
  { name: "Germany",      code: "de", jobs: "EU Blue Card",   img: "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=500&h=300&fit=crop&q=90" },
];

const categoriesList = ["All Categories", "IT & Tech", "Healthcare", "Engineering", "Hospitality", "Education"];
const countriesList   = ["All Countries", "Canada", "UAE", "UK", "Australia", "Germany", "New Zealand", "Greece", "USA", "Ireland", "Singapore"];

function JobCompanyLogo({
  src,
  alt,
  companyName,
  className = "w-12 h-12 rounded-xl object-contain p-1 border border-slate-100 shrink-0 shadow-sm bg-white",
  fallbackSize = "w-12 h-12",
  icon: FallbackIcon,
  iconColor,
}: {
  src?: string;
  alt?: string;
  companyName?: string;
  className?: string;
  fallbackSize?: string;
  icon?: any;
  iconColor?: string;
}) {
  const [hasError, setHasError] = useState(false);

  // If there's an image src and it hasn't failed to load
  if (src && !hasError) {
    return (
      <img
        src={src}
        alt={alt || companyName || "logo"}
        className={className}
        onError={() => setHasError(true)}
      />
    );
  }

  // Fallback: If custom icon was defined
  if (FallbackIcon) {
    return (
      <div className={`${fallbackSize} rounded-xl bg-gradient-to-br ${iconColor || 'from-emerald-500 to-teal-600'} flex items-center justify-center shrink-0 shadow-md`}>
        <FallbackIcon className="w-5 h-5 text-white" />
      </div>
    );
  }

  // Fallback: Elegant initials avatar
  const initials = (companyName || "SP")
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(w => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "SP";

  return (
    <div
      className={`${fallbackSize} rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-md border border-emerald-500/30 uppercase tracking-tight`}
      title={companyName}
    >
      {initials}
    </div>
  );
}

export function JobsPortal() {
  const [jobs, setJobs]                   = useState(() => initialJobs.filter(j => j.isVerified === true));
  const [allLoadedJobs, setAllLoadedJobs] = useState(() => initialJobs.filter(j => j.isVerified === true));
  const [saved, setSaved]                 = useState<string[]>([]);
  const [searchQuery, setSearchQuery]     = useState("");
  const [selectedCountry, setSelectedCountry] = useState("All Countries");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [activeChip, setActiveChip]       = useState("All Jobs");
  const [activeJob, setActiveJob]         = useState<any>(null);
  const [sponsorOnly, setSponsorOnly]     = useState(false);
  const [relocationOnly, setRelocationOnly] = useState(false);
  const [toastMsg, setToastMsg]           = useState("");
  const [toastOn, setToastOn]             = useState(false);

  // Application Modal States
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [applyStep, setApplyStep] = useState<"form" | "success">("form");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authErrorModal, setAuthErrorModal] = useState<"none" | "expert" | "unauthenticated">("none");

  // Traveller Details Form State
  const [applicantName, setApplicantName] = useState("");
  const [applicantEmail, setApplicantEmail] = useState("");
  const [applicantPhone, setApplicantPhone] = useState("");
  const [applicantLocation, setApplicantLocation] = useState("");
  const [applicantMessage, setApplicantMessage] = useState("");
  const [formErrors, setFormErrors] = useState<{ email?: string; phone?: string; location?: string }>({});

  const showToast = (msg: string) => {
    setToastMsg(msg); setToastOn(true);
    setTimeout(() => setToastOn(false), 2500);
  };

  const handleInitiateApplication = (jobToApply?: any) => {
    const targetJob = jobToApply || activeJob;
    if (!targetJob) return;

    if (jobToApply && !activeJob) {
      setActiveJob(jobToApply);
    }

    // Check if expert/service provider
    const isExpert =
      localStorage.getItem('expert_isLoggedIn') === 'true' ||
      Boolean(localStorage.getItem('expert_businessName')) ||
      Boolean(localStorage.getItem('expert_email')) ||
      localStorage.getItem('user_role') === 'expert';

    if (isExpert) {
      setAuthErrorModal("expert");
      return;
    }

    // Check if logged in as traveller
    const seekerEmail = localStorage.getItem('seeker_email') || localStorage.getItem('user_email');
    let travltikUser: any = null;
    try {
      const raw = (localStorage.getItem('abroadzen_user') || localStorage.getItem('travltik_user')) || localStorage.getItem('auth_user');
      if (raw) travltikUser = JSON.parse(raw);
    } catch (e) {}

    const hasTravellerAuth =
      Boolean(seekerEmail) ||
      Boolean(localStorage.getItem('seeker_name')) ||
      Boolean(localStorage.getItem('user_token')) ||
      Boolean(localStorage.getItem('auth_token')) ||
      Boolean(travltikUser?.email) ||
      localStorage.getItem('user_role') === 'seeker' ||
      localStorage.getItem('user_role') === 'traveller';

    if (!hasTravellerAuth) {
      setAuthErrorModal("unauthenticated");
      return;
    }

    // Prefill details if known
    const prefillEmail = seekerEmail || travltikUser?.email || applicantEmail || "";
    const prefillName = localStorage.getItem('seeker_name') || localStorage.getItem('seeker_firstName') || travltikUser?.name || applicantName || "";
    const prefillPhone = localStorage.getItem('seeker_phone') || travltikUser?.phone || applicantPhone || "";
    const prefillLocation = localStorage.getItem('seeker_location') || localStorage.getItem('seeker_city') || travltikUser?.location || applicantLocation || "";

    setApplicantEmail(prefillEmail);
    setApplicantName(prefillName);
    setApplicantPhone(prefillPhone);
    setApplicantLocation(prefillLocation);
    setFormErrors({});
    setApplyStep("form");
    setIsApplyModalOpen(true);
  };

  const handleConfirmApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { email?: string; phone?: string; location?: string } = {};

    if (!applicantEmail.trim() || !applicantEmail.includes("@")) {
      errors.email = "Please enter a valid email address";
    }
    if (!applicantPhone.trim() || applicantPhone.trim().length < 6) {
      errors.phone = "Please enter a valid phone number with country code";
    }
    if (!applicantLocation.trim() || applicantLocation.trim().length < 2) {
      errors.location = "Please enter your current city and country";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsSubmitting(true);

    try {
      // Save details to localStorage for future use
      localStorage.setItem('seeker_email', applicantEmail.trim());
      localStorage.setItem('seeker_phone', applicantPhone.trim());
      localStorage.setItem('seeker_location', applicantLocation.trim());
      if (applicantName.trim()) {
        localStorage.setItem('seeker_name', applicantName.trim());
      }

      // Record job application in travltik_job_applications
      const currentJob = activeJob;
      const newApp = {
        id: `app_${Date.now()}`,
        jobId: currentJob?.id || 'job_generic',
        jobTitle: currentJob?.title || 'Work Permit Position',
        company: currentJob?.company || 'Immigration Partner',
        location: currentJob?.location || '',
        country: currentJob?.country || '',
        salary: currentJob?.salary || '',
        applicant: {
          name: applicantName.trim() || 'Traveller Candidate',
          email: applicantEmail.trim(),
          phone: applicantPhone.trim(),
          location: applicantLocation.trim(),
          message: applicantMessage.trim(),
        },
        appliedAt: new Date().toISOString(),
        status: 'Submitted',
      };

      let prevApps: any[] = [];
      try {
        prevApps = JSON.parse(localStorage.getItem('travltik_job_applications') || '[]');
      } catch (e) {}
      localStorage.setItem('travltik_job_applications', JSON.stringify([newApp, ...prevApps]));

      // Also record in active_visa_cases for Traveller Dashboard integration
      const newCase = {
        id: `visa_case_${Date.now()}`,
        customName: `${currentJob?.title || 'Job'} (${currentJob?.country || 'Work Permit'})`,
        title: `${currentJob?.title || 'Job'} (${currentJob?.country || 'Work Permit'})`,
        trackingId: `TRK-JOB-${Math.floor(100000 + Math.random() * 900000)}`,
        destination: currentJob?.country || 'International',
        destinationFlag: currentJob?.countryCode || '🌐',
        visaType: 'Work Permit & Employment',
        purpose: 'work',
        passport: 'Standard Passport',
        status: 'Application Under Review',
        stage: 'Work Permit Verification & Review',
        progress: 25,
        documentsCount: 1,
        addonsCount: 0,
        submittedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        targetDate: 'Employer Interview & Work Permit Review',
        createdAt: new Date().toISOString(),
      };

      let prevCases: any[] = [];
      try {
        prevCases = JSON.parse(localStorage.getItem('active_visa_cases') || '[]');
      } catch (e) {}
      localStorage.setItem('active_visa_cases', JSON.stringify([newCase, ...prevCases]));

      setApplyStep("success");
      showToast("🎉 Application submitted successfully!");

      setTimeout(() => {
        window.location.href = '/traveller/dashboard';
      }, 1600);
    } catch (err) {
      console.error("Error submitting job application:", err);
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    let combined = [...initialJobs];
    try {
      const raw = localStorage.getItem("travltik_published_jobs") || localStorage.getItem("travltik_published_offers");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const currentExpertPhoto =
            localStorage.getItem("expert_profilePhoto") ||
            localStorage.getItem("expert_profilePhotoUrl") ||
            localStorage.getItem("expert_logo") ||
            localStorage.getItem("expert_avatar") ||
            (() => {
              try {
                const u = JSON.parse(localStorage.getItem("travltik_user") || "{}");
                return u.photoURL || u.profile_photo || "";
              } catch(e) { return ""; }
            })();

          const currentExpertName = localStorage.getItem("expert_businessName") || localStorage.getItem("expert_name") || "";

          const formatted = parsed.map((p: any) => {
            const resolvedLogo =
              (currentExpertPhoto && (!p.logo || p.logo === "/images/construction_worker.jpg" || (currentExpertName && p.company === currentExpertName)))
                ? currentExpertPhoto
                : (p.logo || currentExpertPhoto || "");

            return {
              ...p,
              logo: resolvedLogo,
              icon: HardHat,
              iconColor: "from-blue-600 to-indigo-600",
              sponsorship: true,
              featured: true,
              urgent: p.urgent !== undefined ? p.urgent : true,
            };
          });
          combined = [...formatted, ...initialJobs];

          // Backfill any local jobs to server DB so other users can see them
          formatted.forEach((localJob: any) => {
            fetch('/api/jobs/create', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(localJob)
            }).catch(() => {});
          });
        }
      }
    } catch (e) {
      console.warn("Could not load published jobs:", e);
    }
    const verifiedInitial = combined.filter(j => j.isVerified !== false);
    setAllLoadedJobs(verifiedInitial);
    setJobs(verifiedInitial);

    // Fetch live jobs from the platform database so all users across the world see newly published jobs
    fetch('/api/jobs')
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success' && Array.isArray(data.jobs) && data.jobs.length > 0) {
          const serverJobs = data.jobs.map((p: any) => ({
            ...p,
            icon: HardHat,
            iconColor: "from-blue-600 to-indigo-600",
            sponsorship: true,
            featured: true,
            urgent: p.urgent !== undefined ? p.urgent : true,
            isProviderOffer: true,
            isVerified: p.is_verified ?? true,
          }));

          const seen = new Set();
          const merged: any[] = [];

          for (const sj of serverJobs) {
            if (sj.isVerified !== false && !seen.has(sj.id)) {
              seen.add(sj.id);
              merged.push(sj);
            }
          }
          for (const ij of initialJobs) {
            if (ij.isVerified !== false && !seen.has(ij.id)) {
              seen.add(ij.id);
              merged.push(ij);
            }
          }

          setAllLoadedJobs(merged);
          setJobs(merged);
        }
      })
      .catch(err => console.warn('Could not fetch server jobs:', err));

    const params = new URLSearchParams(window.location.search);
    const qParam = params.get("search") || params.get("q") || params.get("query") || params.get("role") || "";
    const countryParam = params.get("country") || params.get("destination") || "";
    const categoryParam = params.get("category") || "";

    let qVal = qParam;
    let countryVal = "All Countries";
    let categoryVal = "All Categories";

    if (countryParam && countryParam !== "All Countries" && countryParam !== "Select Country") {
      const cLower = countryParam.toLowerCase();
      const match = countriesList.find(c => {
        const cl = c.toLowerCase();
        return cl === cLower ||
          (cLower.includes("uk") && cl === "UK") ||
          (cLower.includes("united kingdom") && cl === "UK") ||
          (cLower.includes("uae") && cl === "UAE") ||
          (cLower.includes("dubai") && cl === "UAE") ||
          (cLower.includes("united states") && cl === "USA") ||
          (cLower.includes("usa") && cl === "USA") ||
          (cLower.includes("canada") && cl === "Canada") ||
          (cLower.includes("germany") && cl === "Germany") ||
          (cLower.includes("australia") && cl === "Australia") ||
          (cLower.includes("new zealand") && cl === "New Zealand") ||
          (cLower.includes("greece") && cl === "Greece");
      });
      countryVal = match || countryParam;
    }

    if (categoryParam && categoryParam !== "All Categories" && categoryParam !== "Select Category" && categoryParam !== "Select Sector / Field") {
      const catLower = categoryParam.toLowerCase();
      const match = categoriesList.find(c => {
        const cl = c.toLowerCase();
        return cl === catLower ||
          (cl.includes("tech") && catLower.includes("tech")) ||
          (cl.includes("health") && catLower.includes("health")) ||
          (cl.includes("engineering") && catLower.includes("engineering")) ||
          (cl.includes("hospitality") && catLower.includes("hospitality")) ||
          (cl.includes("education") && catLower.includes("education"));
      });
      categoryVal = match || categoryParam;
    }

    if (qVal) setSearchQuery(qVal);
    if (countryVal !== "All Countries") setSelectedCountry(countryVal);
    if (categoryVal !== "All Categories") setSelectedCategory(categoryVal);

    // Filter jobs immediately
    let f = combined.filter(j => j.isVerified !== false);
    if (qVal) {
      const qLower = qVal.toLowerCase();
      f = f.filter(j =>
        j.title.toLowerCase().includes(qLower) ||
        j.company.toLowerCase().includes(qLower) ||
        j.location.toLowerCase().includes(qLower) ||
        (j.tags && j.tags.some((t: string) => t.toLowerCase().includes(qLower)))
      );
    }
    if (countryVal !== "All Countries") {
      const cLower = countryVal.toLowerCase();
      f = f.filter(j => j.country.toLowerCase().includes(cLower) || j.location.toLowerCase().includes(cLower));
    }
    if (categoryVal !== "All Categories") {
      const catLower = categoryVal.toLowerCase();
      f = f.filter(j => j.category.toLowerCase().includes(catLower));
    }
    setJobs(f);
    if (qVal || countryVal !== "All Countries" || categoryVal !== "All Categories") {
      showToast(`${f.length} jobs found`);
    }
  }, []);

  const toggleSave = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSaved(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    showToast(saved.includes(id) ? "Removed from saved" : "Saved to bookmarks!");
  };

  const applyFilters = () => {
    let f = allLoadedJobs.filter(j => j.isVerified !== false);
    if (searchQuery) f = f.filter(j =>
      j.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (j.tags && j.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())))
    );
    if (selectedCountry !== "All Countries") {
      const cLower = selectedCountry.toLowerCase();
      f = f.filter(j => j.country.toLowerCase().includes(cLower) || j.location.toLowerCase().includes(cLower));
    }
    if (selectedCategory !== "All Categories") {
      const catLower = selectedCategory.toLowerCase();
      f = f.filter(j => j.category.toLowerCase().includes(catLower));
    }
    if (sponsorOnly) f = f.filter(j => j.sponsorship);
    if (relocationOnly) f = f.filter(j => j.relocation);
    setJobs(f);
    showToast(`${f.length} jobs found`);
  };

  const clearFilters = () => {
    setSearchQuery(""); setSelectedCountry("All Countries");
    setSelectedCategory("All Categories"); setActiveChip("All Jobs");
    setSponsorOnly(false); setRelocationOnly(false);
    setJobs(allLoadedJobs); showToast("Filters cleared");
  };

  const filterByChip = (chip: string) => {
    setActiveChip(chip);
    if (chip === "🍁 Canada 2026" || chip === "🇱🇺 Luxembourg 2026") {
      const el = document.getElementById("international-job-drives-2026");
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (chip === "All Jobs") { setJobs(allLoadedJobs); return; }
    const map: Record<string,string> = {
      "IT & Tech": "IT & Tech", "Healthcare": "Healthcare",
      "Engineering": "Engineering", "Hospitality": "Hospitality",
      "Education": "Education",
    };
    const cat = map[chip];
    setJobs(cat ? allLoadedJobs.filter(j => j.category === cat) : allLoadedJobs.filter(j => j.posted.includes("h") || j.posted.includes("Just now")));
  };

  const filterByCountry = (displayName: string) => {
    const countryMap: Record<string,string> = { "Dubai, UAE": "UAE" };
    const mapped = countryMap[displayName] || displayName;
    setJobs(allLoadedJobs.filter(j => j.country === mapped || j.location.includes(mapped)));
    showToast(`Jobs in ${displayName}`);
  };

  return (
    <div className="bg-white min-h-screen text-[#1a3347] font-sans relative pb-16">
      {/* TOAST */}
      <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#0c1a2e] text-white px-6 py-3 rounded-full text-xs font-bold z-[999] shadow-xl transition-all duration-300 ${toastOn ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"}`}>
        {toastMsg}
      </div>

      {/* JOB DETAIL VIEW */}
      {activeJob ? (
        <div className="max-w-4xl mx-auto px-6 py-10">
          <JobSchema
            title={activeJob.title}
            description={activeJob.desc || `${activeJob.title} in ${activeJob.location}`}
            datePosted="2026-01-01"
            validThrough="2026-12-31"
            hiringOrganization={activeJob.company || "Abroad Zen Global Career Network"}
            country={activeJob.country || "Global"}
            currency={activeJob.salary?.includes("EUR") ? "EUR" : activeJob.salary?.includes("CAD") ? "CAD" : activeJob.salary?.includes("GBP") ? "GBP" : "USD"}
            minSalary={45000}
            maxSalary={95000}
          />
          <button
            onClick={() => { setActiveJob(null); window.scrollTo(0, 0); }}
            className="text-xs font-bold text-black hover:underline mb-6 flex items-center gap-1.5 outline-none"
          >
            ← Back to Jobs
          </button>

          {/* Hero Image */}
          <div className="relative rounded-3xl overflow-hidden h-52 mb-6 border border-slate-200 shadow-sm">
            <img src={activeJob.heroImg} alt={activeJob.location} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0c1a2e]/70 to-transparent"></div>
            <div className="absolute bottom-4 left-5 flex items-center gap-2">
              <img src={`https://flagcdn.com/w40/${activeJob.countryCode}.png`} alt="flag" className="h-5 rounded shadow" />
              <span className="text-white font-bold text-sm flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-red-200" /> {activeJob.location}
              </span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300">
            <div className="flex gap-4 items-start mb-6">
              <JobCompanyLogo
                src={activeJob.logo}
                alt={activeJob.company}
                companyName={activeJob.company}
                className="w-16 h-16 rounded-2xl object-cover border border-slate-200 bg-white shrink-0 shadow-sm"
                fallbackSize="w-16 h-16"
                icon={activeJob.icon}
                iconColor={activeJob.iconColor}
              />
              <div>
                <h2 className="font-sans text-2xl font-extrabold text-[#0c1a2e] mb-1.5">{activeJob.title}</h2>
                <div className="flex flex-wrap items-center gap-2 text-sm text-[#475569]">
                  <span className="font-bold text-[#0c1a2e]">{activeJob.company}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5 text-[#ef4444]" />{activeJob.type}</span>
                </div>
              </div>
            </div>

            {/* Key info pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {[
                { label: "Salary", value: activeJob.salary, sub: activeJob.salaryNote },
                { label: "Posted", value: activeJob.posted, sub: "ago" },
                { label: "Visa", value: "Work Permit", sub: "Official filing" },
                { label: "Relocation", value: activeJob.relocation ? "Included" : "Not offered", sub: "" },
              ].map(item => (
                <div key={item.label} className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-center">
                  <div className="text-[10px] text-[#94b0c4] font-medium tracking-normal mb-1">{item.label}</div>
                  <div className="font-sans font-extrabold text-sm text-[#0c1a2e]">{item.value}</div>
                  {item.sub && <div className="text-[10px] text-gray-400 font-semibold">{item.sub}</div>}
                </div>
              ))}
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-5">
              {activeJob.tags.map((t: string) => (
                <span key={t} className="bg-brand-light text-brand border border-brand/20 px-3 py-1 rounded-lg text-[10px] font-medium tracking-normal">{t}</span>
              ))}
              {activeJob.sponsorship && <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-lg text-[10px] font-medium tracking-normal flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5" />Work Permit Support</span>}
              {activeJob.relocation && <span className="bg-violet-50 text-violet-700 border border-violet-200 px-3 py-1 rounded-lg text-[10px] font-medium tracking-normal flex items-center gap-1"><Plane className="w-3.5 h-3.5" />Relocation</span>}
            </div>

            {/* Description */}
            <div className="border-t border-slate-100 py-5">
              <h3 className="text-xs font-extrabold text-navy tracking-wider mb-2">Job Description</h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                {activeJob.desc} We are hiring premium international candidates for this role. Direct work permit filing, relocation credits, and verified employer onboarding will be arranged by our expert immigration panel.
              </p>
            </div>

            {/* Custom Process Steps & Payment Milestones */}
            {activeJob.processSteps && activeJob.processSteps.length > 0 && (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 mb-6">
                <h4 className="text-xs font-extrabold text-slate-900 flex items-center gap-2 mb-3">
                  <Clock className="w-4 h-4 text-blue-600" /> Work Permit Process Steps & Payment Milestones
                </h4>
                <div className="space-y-2.5">
                  {activeJob.processSteps.map((step: any) => (
                    <div key={step.id || step.number} className="bg-white border border-slate-200/90 rounded-xl p-3.5 flex items-start justify-between gap-3 text-xs shadow-2xs">
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                          {step.number}
                        </span>
                        <div>
                          <p className="font-bold text-slate-800">{step.title}</p>
                          {step.description && <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{step.description}</p>}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[10px] font-extrabold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md inline-block">
                          ⏱ {step.estimatedTime}
                        </span>
                        {step.milestone && step.milestone !== 'None' && (
                          <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md block mt-1">
                            💰 {step.milestone}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Visa Package */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 mb-6">
              <h4 className="text-xs font-bold text-navy flex items-center gap-2 mb-2">
                <Shield className="w-4 h-4 text-black" /> Visa & Relocation Package Included
              </h4>
              <p className="text-xs text-gray-500 leading-relaxed font-semibold">
                This employer provides full support — LMIA (Canada), DHA (UAE), TSS 482 (Australia), or EU Blue Card (Germany). Consult our experts to fast-track your onboarding.
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={() => handleInitiateApplication(activeJob)}
                className="bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:from-[#4f118c] hover:via-[#6c22c3] hover:to-[#892dd8] text-white font-extrabold text-sm px-7 py-3.5 rounded-2xl shadow-md shadow-purple-950/25 hover:shadow-lg hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center gap-2 outline-none"
              >
                Submit Application <ArrowRight className="w-4 h-4" />
              </button>
              <a href="/find-experts?category=work" className="block">
                <button className="bg-white border-2 border-gray-200 text-black font-bold text-sm px-5 py-3.5 rounded-2xl hover:bg-gray-50 transition-all flex items-center gap-2 outline-none">
                  <Shield className="w-4 h-4" /> Consult Immigration Expert
                </button>
              </a>
            </div>
          </div>
        </div>

      ) : (
        /* MAIN LISTING VIEW */
        <div>
        <div className="max-w-7xl mx-auto px-4 pt-8 pb-10">
          {/* Main Jobs Banner Container */}
          <div
              className="relative w-full rounded-[36px] overflow-hidden flex flex-col items-center justify-center text-center px-6 py-20 min-h-[500px] md:min-h-[560px] shadow-2xl border border-white/20 bg-slate-900"
          >
              {/* Background Image with Crisp Contrast & Clean Shading */}
              <div className="absolute inset-0 z-0">
                  <img
                      src="https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1600&auto=format&fit=crop&q=95"
                      alt="City skyline"
                      className="w-full h-full object-cover brightness-[0.75] contrast-[1.05]"
                  />
                  {/* Smooth cinematic gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/40 to-transparent" />
              </div>

              {/* Banner Content */}
              <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center">

                  {/* Main Header */}
                  <h1 className="font-plus-jakarta text-3xl md:text-4xl lg:text-5xl font-extrabold text-white leading-tight tracking-tight mb-3 drop-shadow-md">
                      Find Your Dream Overseas Job.
                  </h1>

                  {/* 3-Column Metadata Row */}
                  <div className="grid grid-cols-3 gap-8 md:gap-16 text-center mb-10 w-full max-w-lg">
                      <div>
                          <span className="text-[10px] text-gray-300 font-bold uppercase tracking-wider block mb-1">PARTNERS</span>
                          <span className="text-[12px] text-white font-extrabold tracking-wide uppercase block">15+ VERIFIED</span>
                      </div>
                      <div>
                          <span className="text-[10px] text-gray-300 font-bold uppercase tracking-wider block mb-1">ESCROW</span>
                          <span className="text-[12px] text-white font-extrabold tracking-wide uppercase block">100% PROTECTED</span>
                      </div>
                      <div>
                          <span className="text-[10px] text-gray-300 font-bold uppercase tracking-wider block mb-1">COHORT</span>
                          <span className="text-[12px] text-white font-extrabold tracking-wide uppercase block">PILOT LAUNCH</span>
                      </div>
                  </div>

                  {/* Pill CTA Button */}
                  <button
                      onClick={() => {
                          const el = document.getElementById("jobs-search-bar");
                          if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="bg-white hover:bg-[#FAF5FC] text-[#430f7a] font-extrabold text-sm px-8 py-3.5 rounded-full transition-all duration-300 transform hover:scale-[1.02] shadow-xl tracking-wide active:scale-[0.98] select-none cursor-pointer"
                  >
                      Browse Global Jobs
                  </button>
              </div>
          </div>

          {/* Search bar below the banner */}
          <div id="jobs-search-bar" className="mt-8 bg-white rounded-3xl p-5 sm:p-6 shadow-xl border border-slate-200/80 text-left max-w-5xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-5">
                <label className="text-[10px] font-bold tracking-normal text-slate-500 block mb-1.5">Job Title / Skill / Company</label>
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="e.g. Software Engineer, Nurse, Construction…"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-[#00b070] focus:bg-white transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>
              <div className="md:col-span-3">
                <label className="text-[10px] font-bold tracking-normal text-slate-500 block mb-1.5">Country</label>
                <div className="relative">
                  <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <select
                    value={selectedCountry}
                    onChange={e => setSelectedCountry(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-[#00b070] focus:bg-white transition-all appearance-none cursor-pointer"
                  >
                    {countriesList.map(c => <option key={c} className="text-slate-900 bg-white">{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="md:col-span-3">
                <label className="text-[10px] font-bold tracking-normal text-slate-500 block mb-1.5">Category</label>
                <div className="relative">
                  <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <select
                    value={selectedCategory}
                    onChange={e => setSelectedCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-[#00b070] focus:bg-white transition-all appearance-none cursor-pointer"
                  >
                    {categoriesList.map(c => <option key={c} className="text-slate-900 bg-white">{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="md:col-span-1">
                <button
                  onClick={applyFilters}
                  className="w-full h-[42px] bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:from-[#4f118c] hover:via-[#6c22c3] hover:to-[#892dd8] text-white font-extrabold rounded-xl shadow-md shadow-purple-950/25 active:scale-[0.98] transition-all flex items-center justify-center outline-none cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex gap-6 mt-3 pt-3 border-t border-slate-100">
              <label className="flex items-center gap-2 cursor-pointer select-none" onClick={() => setSponsorOnly(!sponsorOnly)}>
                <div className={`w-9 h-5 rounded-full transition-all relative ${sponsorOnly ? "bg-[#00b070]" : "bg-slate-200"}`}>
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${sponsorOnly ? "left-4" : "left-0.5"}`} />
                </div>
                <span className="text-xs font-semibold text-slate-700">Work Permit Support Only</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer select-none" onClick={() => setRelocationOnly(!relocationOnly)}>
                <div className={`w-9 h-5 rounded-full transition-all relative ${relocationOnly ? "bg-[#00b070]" : "bg-slate-200"}`}>
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${relocationOnly ? "left-4" : "left-0.5"}`} />
                </div>
                <span className="text-xs font-semibold text-slate-700">Relocation Package</span>
              </label>
            </div>
          </div>

          {/* Chips */}
          <div className="flex gap-2 flex-wrap mt-5 justify-center">
            {["All Jobs", "🍁 Canada 2026", "🇱🇺 Luxembourg 2026", "IT & Tech", "Healthcare", "Engineering", "Hospitality", "Education", "New Today"].map(chip => (
              <button
                key={chip}
                onClick={() => filterByChip(chip)}
                className={`px-4 py-2 rounded-full text-xs transition-all outline-none cursor-pointer ${
                  activeChip === chip
                    ? "bg-[#430f7a] text-white font-extrabold border border-[#430f7a] shadow-sm"
                    : "bg-white border border-slate-200 text-slate-700 font-bold hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

          {/* STATS BAR */}
          <div className="bg-white border-b border-slate-200/80">
            <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap gap-8 items-center justify-between">
              <div className="flex items-center gap-8 md:gap-12 flex-wrap text-sm font-semibold text-slate-600">
                <div>
                  <span className="block text-xl md:text-2xl font-black text-slate-900">15+</span>
                  <span className="text-xs text-slate-500 font-semibold">Verified Partners</span>
                </div>
                <div className="h-8 w-px bg-slate-200 hidden sm:block"></div>
                <div>
                  <span className="block text-xl md:text-2xl font-black text-slate-900">100%</span>
                  <span className="text-xs text-slate-500 font-semibold">Escrow Protected</span>
                </div>
                <div className="h-8 w-px bg-slate-200 hidden sm:block"></div>
                <div>
                  <span className="block text-xl md:text-2xl font-black text-slate-900">Pilot</span>
                  <span className="text-xs text-slate-500 font-semibold">Launch Cohort</span>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200/60 px-3.5 py-1.5 rounded-full">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-xs font-extrabold text-emerald-700">Verified Pilot Network</span>
              </div>
            </div>
          </div>

          {/* DESTINATION CARDS */}
          <div className="max-w-6xl mx-auto px-6 pt-12 pb-2 text-left">
            <div className="flex items-end justify-between mb-6">
              <div>
                <span className="text-[11px] font-semibold text-[#00b070] tracking-wider block mb-1">Browse by Destination</span>
                <h2 className="font-sans font-extrabold text-[#0c1a2e] text-2xl">Where Do You Want to Work?</h2>
              </div>
              <button onClick={clearFilters} className="text-xs font-bold text-[#370c63] hover:underline outline-none">View All →</button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {countryCards.map(c => (
                <div
                  key={c.name}
                  onClick={() => filterByCountry(c.name)}
                  className="group relative overflow-hidden rounded-2xl cursor-pointer h-40 border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-emerald-500/40 hover:-translate-y-1 transition-all duration-300"
                >
                  <img src={c.img} alt={c.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0c1a2e]/75 via-[#0c1a2e]/20 to-transparent"></div>
                  <div className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1 flex items-center gap-1 shadow border border-white/50">
                    <img src={`https://flagcdn.com/w40/${c.code}.png`} alt="flag" className="h-3 rounded" />
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <div className="text-white font-sans font-extrabold text-sm leading-snug">{c.name}</div>
                    <div className="text-emerald-300 text-xs font-bold mt-0.5">{c.jobs}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 2026 INTERNATIONAL RECRUITMENT DRIVES BANNER (Directs to dedicated /job-drives page) */}
          <div className="max-w-6xl mx-auto px-6 pt-4 pb-2">
            <div className="relative rounded-[28px] overflow-hidden bg-gradient-to-r from-[#1b1233] via-[#370c63] to-[#430f7a] text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_16px_40px_-15px_rgba(55,12,99,0.35)] border border-white/20">
              <div className="space-y-2 max-w-xl">
                <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/20 text-white text-[10.5px] font-black uppercase tracking-wider px-3 py-1 rounded-full">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>OFFICIAL 2026 OVERSEAS DRIVES</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white font-sans">
                  Direct Overseas Job Drives: Canada &amp; Luxembourg
                </h3>
                <p className="text-xs sm:text-sm text-purple-100/90 leading-relaxed font-normal">
                  Over 1,500 verified employer vacancies with direct LMIA work permits and EU Blue Card quotas. Apply directly on the official drives portal.
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <a
                  href="/job-drives"
                  className="bg-white hover:bg-[#faf6fe] text-[#1b1233] font-black text-xs uppercase tracking-wider px-6 py-3.5 rounded-xl shadow-lg transition-all flex items-center gap-2 group cursor-pointer no-underline"
                >
                  <span>Explore 2026 Drives</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </a>
              </div>
            </div>
          </div>

          {/* MAIN LISTINGS GRID */}
          <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
            {/* SIDEBAR */}
            <aside className="lg:col-span-3">
              <div className="bg-white border border-red-100 rounded-2xl p-5 shadow-sm sticky top-28 space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-sans font-bold text-sm text-navy flex items-center gap-1.5">
                    <Filter className="w-3.5 h-3.5 text-[#ef4444]" /> Filters
                  </h3>
                  <button onClick={clearFilters} className="text-xs font-bold text-[#ef4444] hover:underline outline-none">Clear all</button>
                </div>

                <div className="h-px bg-red-50 animate-fade-in"></div>

                {/* Country checkboxes */}
                <div className="space-y-2">
                  <span className="text-xs font-light text-[#359FC2] tracking-normal block">Country</span>
                  {[
                    { flag: "🇨🇦", label: "Canada",          count: "1,240" },
                    { flag: "🇦🇪", label: "UAE / Dubai",     count: "980"   },
                    { flag: "🇬🇧", label: "United Kingdom",  count: "720"   },
                    { flag: "🇦🇺", label: "Australia",       count: "640"   },
                    { flag: "🇩🇪", label: "Germany",         count: "380"   },
                  ].map(item => (
                    <label key={item.label} className="flex items-center gap-2 cursor-pointer text-xs text-[#475569] font-medium group">
                      <input type="checkbox" className="rounded text-[#ef4444] border-red-200 w-4 h-4 accent-[#ef4444]" />
                      <span className="flex-1 group-hover:text-navy transition-colors">{item.flag} {item.label}</span>
                      <span className="text-[10px] text-[#94b0c4] font-bold">{item.count}</span>
                    </label>
                  ))}
                </div>

                <div className="h-px bg-red-50"></div>

                {/* Job Category checkboxes */}
                <div className="space-y-2">
                  <span className="text-xs font-light text-[#359FC2] tracking-normal block">Job Category</span>
                  {[
                    { icon: Code2,        label: "IT & Tech",    count: "920" },
                    { icon: Stethoscope,  label: "Healthcare",   count: "680" },
                    { icon: HardHat,      label: "Engineering",  count: "540" },
                    { icon: ChefHat,      label: "Hospitality",  count: "310" },
                    { icon: GraduationCap,label: "Education",    count: "220" },
                  ].map(item => {
                    const CategoryIcon = item.icon;
                    return (
                      <label key={item.label} className="flex items-center gap-2 cursor-pointer text-xs text-[#475569] font-medium group">
                        <input type="checkbox" className="rounded text-[#ef4444] border-red-200 w-4 h-4 accent-[#ef4444]" />
                        <CategoryIcon className="w-3.5 h-3.5 text-[#94b0c4] group-hover:text-[#ef4444] transition-colors" />
                        <span className="flex-1 group-hover:text-navy transition-colors">{item.label}</span>
                        <span className="text-[10px] text-[#94b0c4] font-bold">{item.count}</span>
                      </label>
                    );
                  })}
                </div>

                <div className="h-px bg-slate-100"></div>

                {/* Perks toggles */}
                <div className="space-y-2">
                  <span className="text-xs font-light text-[#359FC2] tracking-normal block">Special Perks</span>
                  <label className="flex items-center gap-2 cursor-pointer" onClick={() => setSponsorOnly(!sponsorOnly)}>
                    <div className={`w-9 h-5 rounded-full transition-all relative ${sponsorOnly ? "bg-[#00b070]" : "bg-gray-200"}`}>
                      <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${sponsorOnly ? "left-4" : "left-0.5"}`} />
                    </div>
                    <span className="text-xs text-[#475569] font-semibold">Work Permit Support</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer" onClick={() => setRelocationOnly(!relocationOnly)}>
                    <div className={`w-9 h-5 rounded-full transition-all relative ${relocationOnly ? "bg-[#00b070]" : "bg-gray-200"}`}>
                      <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${relocationOnly ? "left-4" : "left-0.5"}`} />
                    </div>
                    <span className="text-xs text-[#475569] font-semibold">Relocation Package</span>
                  </label>
                </div>

                <button
                  onClick={applyFilters}
                  className="w-full bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:from-[#4f118c] hover:via-[#6c22c3] hover:to-[#892dd8] text-white font-extrabold py-3 rounded-xl text-xs shadow-md shadow-purple-950/20 hover:shadow-lg hover:scale-[1.01] active:scale-[0.99] transition-all outline-none"
                >
                  Apply Filters
                </button>
              </div>
            </aside>

            {/* JOBS GRID */}
            <div className="lg:col-span-9 space-y-4">
              <div className="bg-gradient-to-r from-emerald-50/60 to-white border border-emerald-100/80 border-l-4 border-l-[#00b070] rounded-2xl p-4 flex gap-3 shadow-sm">
                <Zap className="w-5 h-5 text-[#00b070] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-extrabold text-[#00b070] mb-0.5">Work Visa Help on Every Job</h4>
                  <p className="text-[11px] text-[#475569] font-semibold leading-normal">Every listing includes free work permit guidance. Apply and book a visa expert in one seamless flow.</p>
                </div>
              </div>

              <div className="flex items-center justify-between py-1">
                <div className="text-xs font-semibold text-gray-400">
                  <span className="text-[#0c1a2e] font-extrabold">{jobs.length} jobs</span> matching your preference
                </div>
                <select className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 outline-none hover:border-slate-300 shadow-sm">
                  <option>Most Relevant</option>
                  <option>Newest Added</option>
                  <option>Highest Salary</option>
                </select>
              </div>

              {jobs.length === 0 ? (
                <div className="bg-white border border-slate-200/90 rounded-2xl p-16 text-center shadow-sm">
                  <Briefcase className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <h3 className="font-sans font-extrabold text-[#0c1a2e] text-sm mb-1">No Jobs Found</h3>
                  <p className="text-xs text-[#94b0c4] font-semibold mb-4">Try clearing filters to broaden your search.</p>
                  <button onClick={clearFilters} className="text-xs font-bold text-[#370c63] hover:underline outline-none">Clear All Filters</button>
                </div>
              ) : jobs.map(job => {
                const JobIcon = job.icon;
                return (
                  <div
                    key={job.id}
                    onClick={() => { setActiveJob(job); window.scrollTo(0, 0); }}
                    className={`group bg-white border-[1.5px] border-[rgba(67,15,122,0.12)] rounded-[26px] overflow-hidden shadow-[0_10px_30px_-15px_rgba(67,15,122,0.08)] hover:shadow-[0_22px_45px_-12px_rgba(27,18,51,0.18)] hover:border-[#1b1233] hover:-translate-y-1.5 transition-all duration-300 cursor-pointer bg-white flex flex-col justify-between`}
                  >
                    {/* Top Cinematic Header Image */}
                    <div className="relative h-44 sm:h-48 overflow-hidden bg-slate-900">
                      <img 
                        src={job.heroImg || '/images/job_tech_engineer.png'} 
                        alt={job.title} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-106" 
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#090d16] via-[#090d16]/40 to-transparent pointer-events-none"></div>

                      {/* Top Badges */}
                      <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                        {job.isVerified !== false ? (
                          <span className="bg-black/80 backdrop-blur-md text-white border border-white/20 text-[9.5px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow flex items-center gap-1">
                            <Shield className="w-3 h-3 text-white" /> Verified
                          </span>
                        ) : (
                          <span className="bg-white/90 backdrop-blur-md text-[#1b1233] text-[9.5px] font-black uppercase px-2.5 py-1 rounded-full shadow">
                            Reviewing
                          </span>
                        )}
                        {job.featured && <span className="bg-[#430f7a]/90 text-white border border-white/25 text-[9.5px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow">Featured</span>}
                        {job.urgent && <span className="bg-rose-600/90 text-white text-[9.5px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow">Urgent</span>}
                      </div>

                      {/* Bookmark button */}
                      <button
                        onClick={e => toggleSave(job.id, e)}
                        className="absolute top-3 left-3 z-10 w-8 h-8 bg-black/60 hover:bg-black/80 backdrop-blur-md rounded-full flex items-center justify-center border border-white/20 text-white shadow-sm transition-all outline-none"
                      >
                        {saved.includes(job.id)
                          ? <Bookmark className="w-4 h-4 text-amber-300 fill-amber-300" />
                          : <BookmarkPlus className="w-4 h-4 text-white/80" />}
                      </button>

                      {/* Country Flag & Location Pill */}
                      <div className="absolute bottom-3 left-3.5 z-10 flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/20 shadow-sm">
                        <img 
                          src={`https://flagcdn.com/w40/${job.countryCode || 'ca'}.png`} 
                          alt="flag" 
                          className="w-4 h-3 object-cover rounded-xs shrink-0" 
                        />
                        <span className="text-white text-xs font-bold flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-purple-200" />{job.location}
                        </span>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        {/* Company Logo + Title + Salary */}
                        <div className="flex gap-3.5 items-start">
                          <JobCompanyLogo
                            src={job.logo}
                            alt={job.company}
                            companyName={job.company}
                            className="w-12 h-12 rounded-xl object-contain p-1 border border-slate-200/80 shrink-0 shadow-2xs bg-[#faf8fd]"
                            fallbackSize="w-12 h-12"
                            icon={job.icon}
                            iconColor={job.iconColor}
                          />

                          <div className="flex-1 min-w-0">
                            <h3 className="font-sans font-black text-[17px] text-[#1b1233] leading-snug group-hover:text-[#430f7a] transition-colors line-clamp-1">
                              {job.title}
                            </h3>
                            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold mt-0.5">
                              <Building2 className="w-3.5 h-3.5 text-slate-400" />
                              <span className="truncate">{job.company}</span>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <div className="font-sans font-black text-base text-[#1b1233]">{job.salary}</div>
                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{job.salaryNote || 'monthly'}</div>
                          </div>
                        </div>

                        {/* Description Preview */}
                        {job.desc && (
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mt-3">
                            {job.desc}
                          </p>
                        )}

                        {/* Tags & Sponsorship Pills (Brand violet/slate, no neon green) */}
                        <div className="flex gap-1.5 flex-wrap items-center mt-3.5">
                          {job.sponsorship && (
                            <span className="bg-[#f4eff9] text-[#1b1233] border border-[rgba(55,12,99,0.14)] px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wide flex items-center gap-1 shadow-2xs">
                              <CheckCircle className="w-3 h-3 text-[#1b1233]" /> Work Permit Support
                            </span>
                          )}
                          {job.relocation && (
                            <span className="bg-slate-50 text-slate-700 border border-slate-200/80 px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1">
                              <Plane className="w-3 h-3 text-slate-500" /> Relocation
                            </span>
                          )}
                          {job.tags && job.tags.slice(0, 2).map(t => (
                            <span key={t} className="bg-slate-50 text-slate-600 border border-slate-200/60 px-2.5 py-1 rounded-lg text-[10px] font-medium">{t}</span>
                          ))}
                        </div>
                      </div>

                      {/* Card Footer */}
                      <div className="flex items-center justify-between pt-3.5 border-t border-[rgba(67,15,122,0.08)]">
                        <div className="flex items-center gap-2 flex-wrap">
                          {/* Clean separated slot badge */}
                          {(() => {
                            const match = job.type ? job.type.match(/\((\d+\s*slots?)\)/i) : null;
                            const cleanType = job.type ? job.type.replace(/\s*\(\d+\s*slots?\)/i, '').trim() : 'Full-Time';
                            const slotText = match ? match[1] : null;
                            return (
                              <>
                                <span className="bg-slate-100 text-slate-700 font-bold text-[10.5px] px-2.5 py-0.5 rounded-md flex items-center gap-1">
                                  <Briefcase className="w-3 h-3 text-slate-500" />
                                  <span>{cleanType}</span>
                                </span>
                                {slotText && (
                                  <span className="bg-[#f4eff9] text-[#430f7a] border border-[#e9ddf6] font-extrabold text-[10px] px-2 py-0.5 rounded-md uppercase tracking-wider">
                                    {slotText}
                                  </span>
                                )}
                                <span className="text-[11px] text-slate-400 font-medium ml-1">
                                  {job.posted}
                                </span>
                              </>
                            );
                          })()}
                        </div>

                        <button
                          onClick={e => { e.stopPropagation(); setActiveJob(job); window.scrollTo(0, 0); }}
                          className="bg-black hover:bg-[#1b1233] text-white text-xs font-black uppercase tracking-wider px-5 py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 group/btn outline-none shrink-0"
                        >
                          <span>Apply</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              <div className="mt-6 p-4 bg-slate-50 border border-slate-200 rounded-xl text-center">
                <p className="text-xs text-slate-500 font-medium">
                  🛡️ All job postings are reviewed by our compliance team. We do not list unverified recruitment agencies or roles that require upfront payment.
                </p>
              </div>

              <div className="text-center pt-4">
                <button
                  onClick={() => showToast("📄 Loading more jobs...")}
                  className="bg-white border border-slate-200 text-slate-800 font-extrabold text-xs px-7 py-3 rounded-xl hover:border-slate-300 hover:bg-slate-50 hover:shadow-sm active:scale-[0.98] transition-all shadow-sm outline-none"
                >
                  Load More Jobs →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TRAVELLER APPLICATION MODAL */}
      {isApplyModalOpen && (
        <div
          data-lenis-prevent="true"
          className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isSubmitting && applyStep !== "success") {
              setIsApplyModalOpen(false);
            }
          }}
        >
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
            {applyStep === "form" ? (
              <div>
                {/* Modal Header */}
                <div className="bg-slate-900 text-white px-6 py-5 flex items-start justify-between">
                  <div className="pr-4">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border border-emerald-500/30">
                        Traveller Application
                      </span>
                      {activeJob?.country && (
                        <span className="text-slate-300 text-xs font-semibold">
                          📍 {activeJob.country}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-white leading-snug">
                      {activeJob?.title || "Work Permit Application"}
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5">
                      {activeJob?.company} · {activeJob?.salary || "Competitive Salary"}
                    </p>
                  </div>
                  <button
                    onClick={() => !isSubmitting && setIsApplyModalOpen(false)}
                    className="text-slate-400 hover:text-white p-1 rounded-xl hover:bg-white/10 transition-colors shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Form Content */}
                <form onSubmit={handleConfirmApplication} className="p-6 space-y-4">
                  <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-3 text-xs text-blue-900 leading-relaxed">
                    💡 <strong>Direct Hiring &amp; Work Permits:</strong> Please verify your details below. The verified employer team will contact you regarding required documents and interviews.
                  </div>

                  {/* Full Name */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={applicantName}
                        onChange={(e) => setApplicantName(e.target.value)}
                        placeholder="e.g. John Doe"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-800 font-medium focus:outline-none focus:border-[#00b070] focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                      <span>Email Address <span className="text-red-500">*</span></span>
                      {formErrors.email && (
                        <span className="text-red-600 text-[11px] font-medium">{formErrors.email}</span>
                      )}
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={applicantEmail}
                        onChange={(e) => {
                          setApplicantEmail(e.target.value);
                          if (formErrors.email) setFormErrors({ ...formErrors, email: undefined });
                        }}
                        placeholder="e.g. john@example.com"
                        className={`w-full bg-slate-50 border rounded-xl pl-10 pr-3 py-2.5 text-sm font-medium focus:outline-none focus:bg-white transition-all ${
                          formErrors.email ? "border-red-400 focus:border-red-500" : "border-slate-200 focus:border-[#00b070]"
                        }`}
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                      <span>Phone Number (with country code) <span className="text-red-500">*</span></span>
                      {formErrors.phone && (
                        <span className="text-red-600 text-[11px] font-medium">{formErrors.phone}</span>
                      )}
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        value={applicantPhone}
                        onChange={(e) => {
                          setApplicantPhone(e.target.value);
                          if (formErrors.phone) setFormErrors({ ...formErrors, phone: undefined });
                        }}
                        placeholder="e.g. +1 (555) 234-5678"
                        className={`w-full bg-slate-50 border rounded-xl pl-10 pr-3 py-2.5 text-sm font-medium focus:outline-none focus:bg-white transition-all ${
                          formErrors.phone ? "border-red-400 focus:border-red-500" : "border-slate-200 focus:border-[#00b070]"
                        }`}
                      />
                    </div>
                  </div>

                  {/* Location */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                      <span>Current Location (City, Country) <span className="text-red-500">*</span></span>
                      {formErrors.location && (
                        <span className="text-red-600 text-[11px] font-medium">{formErrors.location}</span>
                      )}
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={applicantLocation}
                        onChange={(e) => {
                          setApplicantLocation(e.target.value);
                          if (formErrors.location) setFormErrors({ ...formErrors, location: undefined });
                        }}
                        placeholder="e.g. Toronto, Canada or New Delhi, India"
                        className={`w-full bg-slate-50 border rounded-xl pl-10 pr-3 py-2.5 text-sm font-medium focus:outline-none focus:bg-white transition-all ${
                          formErrors.location ? "border-red-400 focus:border-red-500" : "border-slate-200 focus:border-[#00b070]"
                        }`}
                      />
                    </div>
                  </div>

                  {/* Note / Message */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Note / Message to Employer (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={applicantMessage}
                      onChange={(e) => setApplicantMessage(e.target.value)}
                      placeholder="Brief note regarding your experience or relocation preference..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800 font-medium focus:outline-none focus:border-[#00b070] focus:bg-white transition-all resize-none"
                    />
                  </div>

                  {/* Submit Actions */}
                  <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setIsApplyModalOpen(false)}
                      className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:from-[#4f118c] hover:via-[#6c22c3] hover:to-[#892dd8] text-white font-extrabold text-xs px-6 py-2.5 rounded-xl shadow-md shadow-purple-950/20 hover:shadow-lg active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Submitting...
                        </>
                      ) : (
                        <>
                          Submit Application <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              /* Success confirmation state */
              <div className="p-8 text-center space-y-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm animate-bounce">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900 mb-1">
                    Application Submitted!
                  </h3>
                  <p className="text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
                    Your details have been registered for <strong>{activeJob?.title}</strong>. Redirecting you to your Traveller Dashboard...
                  </p>
                </div>
                <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-500 pt-2">
                  <Loader2 className="w-4 h-4 animate-spin text-black" />
                  <span>Loading dashboard...</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SERVICE PROVIDER BLOCK MODAL */}
      {authErrorModal === "expert" && (
        <div
          data-lenis-prevent="true"
          className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setAuthErrorModal("none")}
        >
          <div
            className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-amber-200 text-center space-y-4 animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 mb-1">
                Service Provider Account Detected
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Service providers and immigration agents cannot submit job applications. Only Traveller accounts can apply for work permit vacancies.
              </p>
            </div>
            <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl p-3 text-[11px] text-amber-900 text-left">
              💡 If you wish to apply as a job seeker, please log in or register with a <strong>Traveller Account</strong>.
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => setAuthErrorModal("none")}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  window.location.href = "/login?role=seeker&redirect=/jobs";
                }}
                className="flex-1 py-2.5 rounded-xl bg-black text-white text-xs font-bold hover:bg-neutral-800 transition-colors"
              >
                Login as Traveller
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UNAUTHENTICATED PROMPT MODAL */}
      {authErrorModal === "unauthenticated" && (
        <div
          data-lenis-prevent="true"
          className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setAuthErrorModal("none")}
        >
          <div
            className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 text-center space-y-4 animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
              <Lock className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 mb-1">
                Traveller Sign In Required
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                You must be logged in with a Traveller account to submit an application and track your visa milestones.
              </p>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => setAuthErrorModal("none")}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  window.location.href = "/login?role=seeker&redirect=/jobs";
                }}
                className="flex-1 py-2.5 rounded-xl bg-black text-white text-xs font-bold hover:bg-neutral-800 transition-colors"
              >
                Sign In as Traveller
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



