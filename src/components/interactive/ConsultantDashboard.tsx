import { useState, useEffect, useRef, useMemo, useCallback, lazy, Suspense } from "react";
import { 
    DollarSign, Users, CheckCircle, Clock, TrendingUp, BarChart3, GripVertical, 
    Settings, X, Save, Edit2, Globe, Sparkles, ArrowLeft, LogOut, LayoutDashboard, 
    Menu, Briefcase, Calendar, Plus, ChevronRight, ChevronLeft, ChevronDown, Bell, Search, Lock, 
    FileText, LayoutGrid, Star, ShieldCheck, CheckSquare, MessageSquare, Camera, Upload, Trash2, Image, ArrowUpRight, HelpCircle, Eye, AlertTriangle, ExternalLink, Megaphone, User, Send, Filter, CheckCircle2, RefreshCw, BadgeCheck, Phone, Mail, MapPin, Building2
} from "lucide-react";
import { CountryCodeSelect } from "../common/CountryCodeSelect";
import { getCountryCodeByName } from "../../data/countries";
import { SUPPORTED_CURRENCIES, formatConsultationPrice } from "../../lib/pricing";
import { AREA_OF_EXPERTISE_OPTIONS, formatSpecialityLabel } from "../../lib/specialities";

const ProviderVerificationModal = lazy(() => import("./ProviderVerificationModal").then(m => ({ default: m.ProviderVerificationModal })));
const WorkPermitOrderForm = lazy(() => import("../dashboard/WorkPermitOrderForm").then(m => ({ default: m.WorkPermitOrderForm })));
const PostClassifiedAdForm = lazy(() => import("../dashboard/PostClassifiedAdForm").then(m => ({ default: m.PostClassifiedAdForm })));
const VisaApplicationWorkspace = lazy(() => import("../dashboard/VisaApplicationWorkspace").then(m => ({ default: m.VisaApplicationWorkspace })));

const TabLoadingFallback = () => (
    <div className="bg-white/95 rounded-[24px] border border-[#dccaf7]/70 p-12 text-center shadow-[0_16px_40px_-18px_rgba(67,15,122,0.12)] animate-pulse">
        <div className="w-10 h-10 rounded-full bg-[#eee3fc] mx-auto mb-3" />
        <p className="text-xs font-bold text-[#675f80]">Loading workspace...</p>
    </div>
);

// Shared AbroadZen landing-page surface & button styles for consistent polish
const AZ_CARD = "bg-white/95 backdrop-blur-sm rounded-[24px] border border-[#dccaf7]/70 shadow-[0_16px_40px_-18px_rgba(67,15,122,0.12),0_2px_6px_rgba(0,0,0,0.02)] transition-all duration-300";
const AZ_CARD_HOVER = `${AZ_CARD} hover:-translate-y-1 hover:border-[#c4a6f0] hover:shadow-[0_24px_50px_-16px_rgba(67,15,122,0.2)]`;
const AZ_BTN_PRIMARY = "bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:from-[#4f118c] hover:to-[#892dd8] text-white rounded-full font-bold shadow-[0_8px_24px_-6px_rgba(88,29,181,0.5)] hover:shadow-[0_14px_28px_-8px_rgba(88,29,181,0.65)] hover:-translate-y-0.5 transition-all active:scale-[0.98] cursor-pointer";
const AZ_BTN_OUTLINE = "bg-white border border-[#dccaf7] hover:border-[#581db5] text-[#430f7a] hover:bg-[#f7f2fe] rounded-full font-bold transition-all hover:-translate-y-0.5 cursor-pointer";
const AZ_SERIF_STYLE = { fontFamily: "'Fraunces', Georgia, serif" } as const;

export function ConsultantDashboard() {
    const [consultantSearch, setConsultantSearch] = useState("");
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [profileViewsCount, setProfileViewsCount] = useState("0");
    const [activeTab, setActiveTab] = useState(() => {
        if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search);
            const tabParam = params.get("tab");
            if (tabParam === "whatsapp") {
                window.location.href = "/biz/whatsapp";
                return "overview";
            }
            if (tabParam === "campaigns") return "work-permit";
            return tabParam || "overview";
        }
        return "overview";
    });
    const [workspaceBookingId, setWorkspaceBookingId] = useState<number | null>(() => {
        if (typeof window !== "undefined") {
            const bid = parseInt(new URLSearchParams(window.location.search).get("bookingId") || "", 10);
            if (bid > 0) return bid;
        }
        return null;
    });
    const [workspaceCaseCount, setWorkspaceCaseCount] = useState<number>(0);

    useEffect(() => {
        if (typeof window === "undefined") return;
        try {
            const url = new URL(window.location.href);
            url.searchParams.set("tab", activeTab);
            if (activeTab === "case-workspace" && workspaceBookingId) {
                url.searchParams.set("bookingId", String(workspaceBookingId));
            } else if (activeTab !== "case-workspace") {
                url.searchParams.delete("section");
                url.searchParams.delete("bookingId");
            }
            window.history.replaceState({}, "", url.toString());
        } catch {}
    }, [activeTab, workspaceBookingId]);

    const openBookingWorkspace = (bookingId?: number | null) => {
        if (bookingId && bookingId > 0) setWorkspaceBookingId(bookingId);
        setActiveTab("case-workspace");
    };
    const [classifiedsViewMode, setClassifiedsViewMode] = useState<"form" | "list">(() => {
        if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search);
            if (params.get("tab") === "classifieds" && params.get("action") === "list") return "list";
        }
        return "form";
    });
    const [campaignViewMode, setCampaignViewMode] = useState<"current" | "all">(() => {
        if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search);
            if (params.get("view") === "all") return "all";
        }
        return "current";
    });
    const [isCampaignsMenuOpen, setIsCampaignsMenuOpen] = useState<boolean>(() => {
        if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search);
            const tabParam = params.get("tab");
            return tabParam === "work-permit" || tabParam === "campaigns";
        }
        return false;
    });
    const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
    const [verificationStatus, setVerificationStatus] = useState("pending");
    const [timePeriod, setTimePeriod] = useState("This Month");
    const [timePeriodOpen, setTimePeriodOpen] = useState(false);

    // Dropdown & Shortcut Refs
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const [headerAvatarFailed, setHeaderAvatarFailed] = useState(false);
    const [isProviderNotifOpen, setIsProviderNotifOpen] = useState(false);
    const [providerNotifications, setProviderNotifications] = useState<Array<{ id: number; booking_id?: number | null; title: string; message: string; is_read: boolean; created_at: string }>>([]);
    const [providerUnreadCount, setProviderUnreadCount] = useState(0);
    const profileMenuRef = useRef<HTMLDivElement>(null);
    const providerNotifRef = useRef<HTMLDivElement>(null);
    const timePeriodRef = useRef<HTMLDivElement>(null);
    const searchBoxRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [providerEmail, setProviderEmail] = useState("");

    const loadProviderNotifications = async () => {
        try {
            const res = await fetch("/api/notifications", { credentials: "include" });
            if (!res.ok) return;
            const data = await res.json();
            if (data.success) {
                setProviderNotifications(data.notifications || []);
                setProviderUnreadCount(Number(data.unreadCount) || 0);
            }
        } catch {}
    };

    useEffect(() => {
        loadProviderNotifications();
        const timer = window.setInterval(loadProviderNotifications, 15000);
        return () => window.clearInterval(timer);
    }, []);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            const target = event.target as Node;
            if (profileMenuRef.current && !profileMenuRef.current.contains(target)) {
                setIsProfileMenuOpen(false);
            }
            if (providerNotifRef.current && !providerNotifRef.current.contains(target)) {
                setIsProviderNotifOpen(false);
            }
            if (timePeriodRef.current && !timePeriodRef.current.contains(target)) {
                setTimePeriodOpen(false);
            }
            if (searchBoxRef.current && !searchBoxRef.current.contains(target)) {
                setIsSearchFocused(false);
            }
        }
        function handleKeyDown(event: KeyboardEvent) {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                searchInputRef.current?.focus();
                setIsSearchFocused(true);
            } else if (event.key === "Escape") {
                setIsSearchFocused(false);
                setIsProfileMenuOpen(false);
                setTimePeriodOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);

        try {
            const savedEmail = localStorage.getItem("expert_email") || localStorage.getItem("user_email");
            if (savedEmail) setProviderEmail(savedEmail);
            const savedName = localStorage.getItem("expert_name") || localStorage.getItem("user_name");
            if (savedName) setProfile(prev => ({ ...prev, name: savedName }));
            const savedCat = localStorage.getItem("expert_serviceCategory") || localStorage.getItem("service_category");
            if (savedCat) {
                setServiceCategory(savedCat);
                setFormServiceCategory(savedCat);
            }
            const views = localStorage.getItem("expert_profileViews");
            if (views) setProfileViewsCount(views);
        } catch(e) {}

        fetch('/api/auth/me')
            .then(r => r.json())
            .then(authRes => {
                if (!authRes?.user) {
                    const target = `${window.location.pathname}${window.location.search}`;
                    window.location.href = `/login?redirect=${encodeURIComponent(target)}`;
                    return;
                }
                if (authRes?.user?.serviceCategory) {
                    setServiceCategory(authRes.user.serviceCategory);
                    setFormServiceCategory(authRes.user.serviceCategory);
                    localStorage.setItem("expert_serviceCategory", authRes.user.serviceCategory);
                    localStorage.setItem("service_category", authRes.user.serviceCategory);
                }
                if (authRes?.user?.email) {
                    setProviderEmail(authRes.user.email);
                    try {
                        if (!localStorage.getItem("expert_email")) localStorage.setItem("expert_email", authRes.user.email);
                    } catch {}
                }
                if (authRes?.user?.id || authRes?.user?.uid) {
                    setProfile(prev => ({ ...prev, id: authRes.user.id || authRes.user.uid }));
                }
                if (authRes?.user?.displayName || authRes?.user?.name) {
                    const resolvedName = authRes.user.displayName || authRes.user.name;
                    setProfile(prev => ({ ...prev, name: resolvedName }));
                    try {
                        if (!localStorage.getItem("expert_name")) localStorage.setItem("expert_name", resolvedName);
                    } catch {}
                }
                if (authRes?.user?.email) {
                    fetchAndSyncExpertAds(authRes.user.email);
                    fetchAndSyncCampaigns(authRes.user.email, authRes?.user?.displayName || authRes?.user?.name);
                    fetch(`/api/experts?q=${encodeURIComponent(authRes.user.email)}`)
                        .then(r => r.json())
                        .then(data => {
                            const match = Array.isArray(data?.experts)
                                ? data.experts.find((ex: any) => String(ex.email || "").toLowerCase() === String(authRes.user.email).toLowerCase())
                                : null;
                            if (match) {
                                if (match.consultationFee != null) setConsultationFeeInput(String(match.consultationFee));
                                if (match.consultationCurrency) setConsultationCurrency(String(match.consultationCurrency));
                                if (Array.isArray(match.budgetRanges) && match.budgetRanges.length > 0) setBudgetRangesList(match.budgetRanges);
                                if (match.isPremium) setIsPremiumConsultant(true);
                            }
                        })
                        .catch(() => {});
                }
            })
            .catch(() => {});

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        };
    }, []);

    // Dynamic Profile Settings States (Reads real user data or clean fallback)
    const [profile, setProfile] = useState<{
        id?: string | number;
        name: string;
        role: string;
        city: string;
        area: string;
        cityName: string;
        state: string;
        country: string;
        zip: string;
        officeAddress: string;
        phone: string;
        email: string;
        govReg: string;
        portfolio: string;
        experience: number;
        bio: string;
        specializations: string;
        tags: string[];
        countries: string;
        image: string;
        serviceCategory: string;
    }>({
        name: "Immigration Expert",
        role: "Registered Consultant",
        city: "Location Not Specified",
        area: "",
        cityName: "",
        state: "",
        country: "India",
        zip: "",
        officeAddress: "",
        phone: "",
        email: "",
        govReg: "",
        portfolio: "",
        experience: 5,
        bio: "Licensed immigration & visa consultant helping clients with study, work, and migration visas.",
        specializations: "",
        tags: [] as string[],
        countries: "",
        image: "",
        serviceCategory: ""
    });

    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [isProfileIncomplete, setIsProfileIncomplete] = useState(false);
    const [showSuccessToast, setShowSuccessToast] = useState(false);
    const [toastMessage, setToastMessage] = useState("Action saved successfully!");

    // Temp Form States for Edit Profile Modal
    const [formName, setFormName] = useState("");
    const [formRole, setFormRole] = useState("");
    const [formCity, setFormCity] = useState("");
    const [formBio, setFormBio] = useState("");
    const [formSpecs, setFormSpecs] = useState("");
    const [formCountries, setFormCountries] = useState("");
    const [formImage, setFormImage] = useState("");

    // Granular Location & Registration Form States for Edit Profile Modal
    const [formPhone, setFormPhone] = useState("");
    const [formArea, setFormArea] = useState("");
    const [formCityName, setFormCityName] = useState("");
    const [formState, setFormState] = useState("");
    const [formCountry, setFormCountry] = useState("");
    const [formZip, setFormZip] = useState("");
    const [formGovReg, setFormGovReg] = useState("");
    const [formPortfolio, setFormPortfolio] = useState("");
    const [formTagsArray, setFormTagsArray] = useState<string[]>([]);
    const [serviceCategory, setServiceCategory] = useState<string>("");
    const [formServiceCategory, setFormServiceCategory] = useState<string>("work_permit");

    const hasWorkPermit = Boolean(
        serviceCategory === "work_permit" ||
        formServiceCategory === "work_permit" ||
        formTagsArray.includes("WORK") ||
        (profile.specializations && profile.specializations.toLowerCase().includes("work")) ||
        (typeof window !== "undefined" && (
            localStorage.getItem("expert_serviceCategory") === "work_permit" ||
            localStorage.getItem("service_category") === "work_permit" ||
            (localStorage.getItem("expert_expertiseTags") || "").includes("WORK")
        ))
    );

    // Clean Real Data States (Starts empty for launch; populates dynamically from user actions & localStorage)
    const [leadsList, setLeadsList] = useState<any[]>([]);
    const [enquiriesList, setEnquiriesList] = useState<any[]>([]);
    const [classifiedsList, setClassifiedsList] = useState<any[]>([]);
    const [editingAd, setEditingAd] = useState<any | null>(null);
    const [campaignsList, setCampaignsList] = useState<any[]>([]);
    const [reviewsList, setReviewsList] = useState<any[]>([]);
    const [disputesList, setDisputesList] = useState<any[]>([]);
    const [supportTickets, setSupportTickets] = useState<any[]>([]);
    const [ticketSubject, setTicketSubject] = useState("");
    const [ticketQuery, setTicketQuery] = useState("");
    const [isSubmittingTicket, setIsSubmittingTicket] = useState(false);
    const [servicesList, setServicesList] = useState<any[]>([
        { id: 1, name: "Initial Consultation (30 min)", price: "₹2,500", active: true },
        { id: 2, name: "Full Visa Application Support", price: "₹15,000", active: true },
    ]);
    const [consultationFeeInput, setConsultationFeeInput] = useState<string>("0");
    const [consultationCurrency, setConsultationCurrency] = useState<string>("EUR");
    const [budgetRangesList, setBudgetRangesList] = useState<string[]>([
        "Under €500",
        "€500 - €1,500",
        "€1,500 - €3,000",
        "€3,000+"
    ]);
    const [newBudgetRangeInput, setNewBudgetRangeInput] = useState("");
    const [isPremiumConsultant, setIsPremiumConsultant] = useState(false);
    const [isSavingPricing, setIsSavingPricing] = useState(false);

    const handleSaveConsultationPricing = async () => {
        const targetEmail = (providerEmail || profile.email || localStorage.getItem("expert_email") || "").trim();
        if (!targetEmail) {
            triggerToast("Please complete your profile email first.");
            return;
        }
        setIsSavingPricing(true);
        const numericFee = Math.max(0, Number(consultationFeeInput) || 0);
        try {
            const res = await fetch("/api/expert/update-profile", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: targetEmail,
                    business_name: profile.name || "Immigration Consultant",
                    consultation_fee: numericFee,
                    consultation_currency: consultationCurrency,
                    budget_ranges: budgetRangesList
                })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || data.status === "error") {
                throw new Error(data.message || "Failed to update consultation rates.");
            }
            triggerToast("Consultation price & budget ranges saved live!");
        } catch (err: any) {
            triggerToast(err?.message || "Could not save rates right now.");
        } finally {
            setIsSavingPricing(false);
        }
    };

    // Modal States
    const [isPostingAd, setIsPostingAd] = useState(false);
    const [isAddingLead, setIsAddingLead] = useState(false);
    
    // Form states for New Classified Ad
    const [adTitle, setAdTitle] = useState("");
    const [adCategory, setAdCategory] = useState("Study Abroad");
    const [adPrice, setAdPrice] = useState("FREE");

    // Form states for New Lead
    const [leadName, setLeadName] = useState("");
    const [leadVisa, setLeadVisa] = useState("Study Visa");
    const [leadCountry, setLeadCountry] = useState("Canada 🇨🇦");
    const [leadPhone, setLeadPhone] = useState("");
    const [leadStatus, setLeadStatus] = useState("New");

    // Interactive Chat state
    const [activeChatClient, setActiveChatClient] = useState("");
    const [messageInput, setMessageInput] = useState("");
    const [chatMessages, setChatMessages] = useState<Record<string, Array<{sender: string; text: string; time: string}>>>({});

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!messageInput.trim()) return;
        setMessageInput("");
    };

    useEffect(() => {
        if (typeof window !== "undefined") {
            const urlParams = new URLSearchParams(window.location.search);
            const tabFromUrl = urlParams.get("tab");
            const actionFromUrl = urlParams.get("action");
            if (tabFromUrl === "whatsapp") {
                window.location.href = "/biz/whatsapp";
                return;
            }
            if (tabFromUrl) {
                setActiveTab(tabFromUrl);
                if (tabFromUrl === "classifieds") {
                    setClassifiedsViewMode(actionFromUrl === "list" ? "list" : "form");
                }
            }

            const userStr = (localStorage.getItem("travltik_user"));
            const isLoggedInExpert = localStorage.getItem("expert_isLoggedIn");

            let parsedUser: any = null;
            try { parsedUser = userStr ? JSON.parse(userStr) : null; } catch(e) {}

            const isExpert = parsedUser?.type === "expert" || isLoggedInExpert === "true";
            
            if (!isExpert) {
                if (tabFromUrl === "classifieds") {
                    setActiveTab("classifieds");
                    setClassifiedsViewMode(actionFromUrl === "list" ? "list" : "form");
                } else {
                    window.location.href = parsedUser?.type === "seeker" ? "/dashboard" : "/login";
                    return;
                }
            }

            // Load real Expert Profile details from localStorage
            const savedEmail = localStorage.getItem("expert_email") || parsedUser?.email || "";
            if (savedEmail) setProviderEmail(savedEmail);

            const firstName = localStorage.getItem("expert_firstName") || "";
            const lastName = localStorage.getItem("expert_lastName") || "";
            const storedName = (firstName || lastName) ? `${firstName} ${lastName}`.trim() : "";
            const bizName = localStorage.getItem("expert_businessName") || "";
            const finalName = bizName || storedName || "Registered Consultant";
            const role = localStorage.getItem("expert_advisorType") || "Immigration & Visa Consultancy";
            const city = localStorage.getItem("expert_city") || localStorage.getItem("expert_officeAddress") || "Location Not Specified";
            const bio = localStorage.getItem("expert_aboutMe") || "Licensed immigration & visa consultant helping clients with study, work, and migration visas.";
            const image = localStorage.getItem("expert_profilePhoto") || localStorage.getItem("expert_profilePhotoUrl") || "";
            
            const loadedSpecs = (() => {
                try {
                    const tags = localStorage.getItem("expert_expertiseTags");
                    if (tags) {
                        const parsed = JSON.parse(tags);
                        if (Array.isArray(parsed) && parsed.length > 0) return parsed.join(", ");
                    }
                } catch(e) {}
                return "";
            })() || "Student Visas, Work Permits, PR Applications";

            // Load real Expert Countries Covered (Strip out legacy pre-added hardcoded defaults)
            let rawStoredCountries = (localStorage.getItem("expert_countriesExpertise") || "").trim();
            if (rawStoredCountries === "Canada, UK, Australia, USA" || rawStoredCountries === "Worldwide") {
                rawStoredCountries = "";
                localStorage.removeItem("expert_countriesExpertise");
            } else if (rawStoredCountries.includes("Canada, UK, Australia, USA")) {
                rawStoredCountries = rawStoredCountries
                    .replace(/Canada,\s*UK,\s*Australia,\s*USA,?\s*/gi, "")
                    .replace(/^,\s*|,\s*$/g, "")
                    .trim();
                localStorage.setItem("expert_countriesExpertise", rawStoredCountries);
            }
            const loadedCountries = rawStoredCountries;

            // Populate granular registration states for Edit Profile modal
            const savedPhone = localStorage.getItem("expert_contactNumber") || localStorage.getItem("expert_phone") || "";
            const savedArea = localStorage.getItem("expert_area") || "";
            const savedCityName = localStorage.getItem("expert_city") || "";
            const savedState = localStorage.getItem("expert_state") || "";
            const savedCountry = localStorage.getItem("expert_country") || "India";
            const savedZip = localStorage.getItem("expert_zip") || "";
            const savedOfficeAddress = localStorage.getItem("expert_officeAddress") || [savedArea, savedCityName, savedState, savedCountry, savedZip].filter(Boolean).join(", ") || city;
            const savedGovReg = localStorage.getItem("expert_govRegNumber") || "";
            const savedPortfolio = localStorage.getItem("expert_portfolioLink") || localStorage.getItem("expert_website") || "";
            let savedTags: string[] = [];
            try {
                const tagsStr = localStorage.getItem("expert_expertiseTags");
                if (tagsStr) {
                    const parsed = JSON.parse(tagsStr);
                    if (Array.isArray(parsed)) {
                        savedTags = parsed;
                        setFormTagsArray(parsed);
                    }
                }
            } catch(e) {}

            const savedServiceCat = localStorage.getItem("expert_serviceCategory") || localStorage.getItem("service_category") || "";
            if (savedServiceCat) {
                setServiceCategory(savedServiceCat);
                setFormServiceCategory(savedServiceCat);
            }

            setFormPhone(savedPhone);
            setFormArea(savedArea);
            setFormCityName(savedCityName);
            setFormState(savedState);
            setFormCountry(savedCountry);
            setFormZip(savedZip);
            setFormGovReg(savedGovReg);
            setFormPortfolio(savedPortfolio);

            const activeProfile = {
                name: finalName,
                role: role,
                city: savedCityName || city,
                area: savedArea,
                cityName: savedCityName,
                state: savedState,
                country: savedCountry,
                zip: savedZip,
                officeAddress: savedOfficeAddress,
                phone: savedPhone,
                email: savedEmail,
                govReg: savedGovReg,
                portfolio: savedPortfolio,
                experience: 5,
                bio: bio,
                specializations: loadedSpecs,
                tags: savedTags,
                countries: loadedCountries,
                image: image,
                serviceCategory: savedServiceCat
            };

            setProfile(activeProfile);
            setFormName(finalName);
            setFormRole(role);
            setFormCity(city);
            setFormBio(bio);
            setFormSpecs(loadedSpecs);
            setFormCountries(loadedCountries);
            setFormImage(image);

            // Check if Expert profile needs initial setup
            // User requirement:
            // "AGAR BHAI USNE NORMAL SIGN UP KIYA HAI REGISTERED KIYA HAI TOH VOH SAARI DETAILS USKE PROFILE ME SAVE HO JAYEGI , AGAR GOOGLE SIGN UP HAI TOH HAMARE PAAS USKI DETAILS NHI HAI TABHI PUCHO ."
            const signupMethod = localStorage.getItem("expert_signup_method");
            const isProfileCompleted = localStorage.getItem("expert_profile_completed") === "true";
            const hasPhone = Boolean(savedPhone);
            const hasAddress = Boolean(savedOfficeAddress && savedOfficeAddress !== "Location Not Specified");

            // Normal registered users have completed registration, or users with phone/address already saved
            const isNormalRegistered = signupMethod === "normal" || isProfileCompleted || (!signupMethod && (hasPhone || hasAddress));
            
            // Only auto-open modal if Google signup user lacking essential profile details
            const isGooglePendingDetails = (signupMethod === "google" || (!hasPhone && !hasAddress)) && !isNormalRegistered;

            setIsProfileIncomplete(isGooglePendingDetails);
            if (isGooglePendingDetails) {
                setIsEditingProfile(true);
            }

            // Load real Leads from localStorage
            try {
                const savedLeads = localStorage.getItem("expert_leads");
                if (savedLeads) {
                    const parsedLeads = JSON.parse(savedLeads);
                    if (Array.isArray(parsedLeads)) setLeadsList(parsedLeads);
                }
            } catch(e) {}

            // Load real Enquiries from localStorage
            try {
                const savedEnquiries = localStorage.getItem("expert_enquiries");
                if (savedEnquiries) {
                    const parsedEnquiries = JSON.parse(savedEnquiries);
                    if (Array.isArray(parsedEnquiries)) setEnquiriesList(parsedEnquiries);
                }
            } catch(e) {}

            // Fetch live consultation bookings & enquiries from Neon DB via /api/bookings
            const expertEmail = localStorage.getItem("expert_email") || parsedUser?.email || "";
            if (expertEmail) {
                fetch(`/api/bookings?expertEmail=${encodeURIComponent(expertEmail)}`)
                    .then(res => res.json())
                    .then(data => {
                        if (data.success && Array.isArray(data.bookings) && data.bookings.length > 0) {
                            const dbEnquiries = data.bookings.map((b: any) => ({
                                id: `db-b-${b.id}`,
                                bookingId: b.id,
                                name: b.seekerName || "Visa Applicant",
                                email: b.seekerEmail || "",
                                phone: b.seekerPhone || "Protected",
                                visa: b.visaCategory || "Visa Consultation",
                                caseStatus: b.caseStatus || "provider_requirements_pending",
                                date: b.createdAt ? new Date(b.createdAt).toLocaleDateString() : "Recent",
                                message: b.details || "Inquiry request submitted from website."
                            }));
                            setEnquiriesList(prev => [...dbEnquiries, ...prev.filter(p => !p.id.toString().startsWith('db-b-'))]);

                            const dbLeads = data.bookings.map((b: any) => ({
                                id: `db-l-${b.id}`,
                                bookingId: b.id,
                                name: b.seekerName || "Visa Applicant",
                                visa: b.visaCategory || "General Visa",
                                country: "Target Country",
                                phone: b.seekerPhone || "Protected",
                                caseStatus: b.caseStatus || "provider_requirements_pending",
                                status:
                                    (b.caseStatus || "provider_requirements_pending") === "in_progress"
                                        ? "Active & Unlocked"
                                        : (b.caseStatus || "") === "awaiting_user_approval"
                                        ? "Awaiting User Approval"
                                        : (b.caseStatus || "") === "changes_requested"
                                        ? "Changes Requested"
                                        : "Requirements Pending",
                                date: b.createdAt ? new Date(b.createdAt).toLocaleDateString() : "Today"
                            }));
                            setLeadsList(prev => [...dbLeads, ...prev.filter(p => !p.id.toString().startsWith('db-l-'))]);
                        }
                    })
                    .catch(err => console.warn("[ConsultantDashboard] API bookings fetch error:", err));
            }

            // Clean up any stale test dummy ad from browser cache and load strictly provider-scoped ads
            try {
                const isDummyAd = (a: any) => (a?.title || "").includes("7-Day Spanish Fiesta Tour") && (a?.expert_email || "").toLowerCase() === "contact.accelerate10x@gmail.com";
                ["active_classified_ads", "expert_activeAds"].forEach((k) => {
                    const raw = localStorage.getItem(k);
                    if (!raw) return;
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed) && parsed.some(isDummyAd)) {
                        localStorage.setItem(k, JSON.stringify(parsed.filter((a: any) => !isDummyAd(a))));
                    }
                });

                const emailLower = (expertEmail || "").trim().toLowerCase();
                const localRaw = emailLower ? localStorage.getItem("expert_activeAds") : null;
                const localAds = localRaw ? JSON.parse(localRaw) : [];
                if (emailLower && Array.isArray(localAds) && localAds.length > 0) {
                    const scopedLocal = localAds.filter((a: any) => a?.expert_email && a.expert_email.toLowerCase() === emailLower && !isDummyAd(a));
                    if (scopedLocal.length > 0) setClassifiedsList(scopedLocal);
                }
            } catch(e) {}

            fetchAndSyncExpertAds(expertEmail);
            fetchAndSyncCampaigns(expertEmail, finalName);

            // Load real Disputes from localStorage
            try {
                const savedDisputes = localStorage.getItem("expert_disputes");
                if (savedDisputes) {
                    const parsedDisputes = JSON.parse(savedDisputes);
                    if (Array.isArray(parsedDisputes)) setDisputesList(parsedDisputes);
                }
            } catch(e) {}

            // Load real Reviews from localStorage
            try {
                const savedReviews = localStorage.getItem("expert_reviews");
                if (savedReviews) {
                    const parsedReviews = JSON.parse(savedReviews);
                    if (Array.isArray(parsedReviews)) setReviewsList(parsedReviews);
                }
            } catch(e) {}

            // Load real Support Tickets from localStorage
            try {
                const savedTickets = localStorage.getItem("expert_support_tickets");
                if (savedTickets) {
                    const parsedTickets = JSON.parse(savedTickets);
                    if (Array.isArray(parsedTickets)) setSupportTickets(parsedTickets);
                }
            } catch(e) {}
        }
    }, []);

    const triggerToast = useCallback((msg: string) => {
        setToastMessage(msg);
        setShowSuccessToast(true);
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => setShowSuccessToast(false), 3000);
    }, []);

    const handleSaveProfile = (e: React.FormEvent) => {
        e.preventDefault();
        
        const finalFullAddress = [formArea, formCityName, formState, formCountry, formZip].filter(Boolean).join(", ") || formCity || "Location Not Specified";

        const isWpSelected = formServiceCategory === "work_permit" || formTagsArray.includes("WORK") || formRole.toLowerCase().includes("work");
        const resolvedCategory = isWpSelected ? "work_permit" : (formServiceCategory || "registered_consultant");

        const updatedProfile = {
            name: formName,
            role: formRole,
            city: formCityName || formCity || finalFullAddress,
            area: formArea,
            cityName: formCityName,
            state: formState,
            country: formCountry,
            zip: formZip,
            officeAddress: finalFullAddress,
            phone: formPhone,
            email: localStorage.getItem("expert_email") || providerEmail || "",
            govReg: formGovReg,
            portfolio: formPortfolio,
            experience: 5,
            bio: formBio,
            specializations: formTagsArray.length > 0 ? formTagsArray.join(", ") : formSpecs,
            tags: formTagsArray,
            countries: formCountries,
            image: formImage,
            serviceCategory: resolvedCategory
        };
        setProfile(updatedProfile);
        setServiceCategory(resolvedCategory);

        localStorage.setItem("expert_profile_completed", "true");
        localStorage.setItem("expert_signup_method", "normal");
        localStorage.setItem("expert_serviceCategory", resolvedCategory);
        localStorage.setItem("service_category", resolvedCategory);
        localStorage.setItem("expert_businessName", formName);
        localStorage.setItem("expert_advisorType", formRole);
        localStorage.setItem("expert_officeAddress", finalFullAddress);
        localStorage.setItem("expert_area", formArea);
        localStorage.setItem("expert_city", formCityName);
        localStorage.setItem("expert_state", formState);
        localStorage.setItem("expert_country", formCountry);
        localStorage.setItem("expert_zip", formZip);
        localStorage.setItem("expert_contactNumber", formPhone);
        localStorage.setItem("expert_phone", formPhone);
        localStorage.setItem("expert_govRegNumber", formGovReg);
        localStorage.setItem("expert_portfolioLink", formPortfolio);
        localStorage.setItem("expert_aboutMe", formBio);
        localStorage.setItem("expert_expertiseTags", JSON.stringify(formTagsArray));
        localStorage.setItem("expert_countriesExpertise", formCountries);
        localStorage.setItem("expert_profilePhoto", formImage);

        // Update active user & profile updates dictionary
        try {
            const currentEmail = localStorage.getItem("expert_email") || "";
            localStorage.setItem("travltik_user", JSON.stringify({
                name: formName,
                email: currentEmail,
                role: "expert",
                advisor_type: formRole,
                type: "expert",
                service_category: resolvedCategory,
                serviceCategory: resolvedCategory
            }));
            const key = formName.toLowerCase().trim();
            const existingUpdates = JSON.parse(localStorage.getItem("travltik_expert_profile_updates") || "{}");
            existingUpdates[key] = {
                name: formName,
                role: formRole,
                city: formCityName || finalFullAddress,
                bio: formBio,
                tags: formTagsArray,
                countries: formCountries.split(",").map(c => c.trim()),
                image: formImage,
                profile_photo: formImage,
                phone: formPhone
            };
            localStorage.setItem("travltik_expert_profile_updates", JSON.stringify(existingUpdates));

            const existingAll = JSON.parse(localStorage.getItem("travltik_all_experts") || "[]");
            const updatedAll = existingAll.map((x: any) => {
                if (x.name?.toLowerCase() === formName.toLowerCase() || x.id === "logged-in-expert") {
                    return { ...x, name: formName, role: formRole, city: formCityName || finalFullAddress, bio: formBio, image: formImage, tags: formTagsArray, countries: formCountries.split(",").map(c => c.trim()) };
                }
                return x;
            });
            localStorage.setItem("travltik_all_experts", JSON.stringify(updatedAll));

            // Sync to Neon PostgreSQL Database
            if (currentEmail) {
                fetch("/api/expert/update-profile", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        email: currentEmail,
                        business_name: formName,
                        contact_number: formPhone,
                        advisor_type: formRole,
                        about_me: formBio,
                        portfolio_link: formPortfolio,
                        office_address: finalFullAddress,
                        city: formCityName,
                        state: formState,
                        country: formCountry,
                        gov_registration_number: formGovReg,
                        expertise_tags: formTagsArray,
                        countries_expertise: formCountries,
                        profile_photo: formImage,
                        service_category: resolvedCategory
                    })
                }).catch(err => console.warn("Background DB sync warning:", err));
            }
        } catch (e) {}

        setIsProfileIncomplete(false);
        setIsEditingProfile(false);
        triggerToast(
            isWpSelected 
                ? "Profile saved! Work Permit option is now active on your dashboard." 
                : "Profile details saved & activated live on Find Experts directory!"
        );
    };

    const handleCreateAd = (e: React.FormEvent) => {
        e.preventDefault();
        if (!adTitle.trim()) return;
        const newAd = {
            id: Date.now(),
            title: adTitle.trim(),
            category: adCategory,
            price: adPrice,
            views: 0,
            status: "Active",
            img: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=400&auto=format&fit=crop"
        };
        const updated = [newAd, ...classifiedsList];
        setClassifiedsList(updated);
        localStorage.setItem("expert_activeAds", JSON.stringify(updated));
        setIsPostingAd(false);
        setAdTitle("");
        triggerToast("New Classified Ad published successfully!");
    };

    const fetchAndSyncCampaigns = useCallback((emailArg?: string, companyArg?: string) => {
        const emailLower = (emailArg || "").trim().toLowerCase();
        const companyLower = (companyArg || "").trim().toLowerCase();

        const readLocalCampaigns = () => {
            try {
                const rawJobs = JSON.parse(localStorage.getItem("travltik_published_jobs") || "[]");
                const rawOffers = JSON.parse(localStorage.getItem("travltik_published_offers") || "[]");
                const combined = [...(Array.isArray(rawOffers) ? rawOffers : []), ...(Array.isArray(rawJobs) ? rawJobs : [])];
                const seen = new Set<string>();
                return combined.filter((c: any) => {
                    const id = String(c?.id || "");
                    if (!id || seen.has(id)) return false;
                    seen.add(id);
                    if (!emailLower) return false;
                    const ce = (c?.expertEmail || c?.expert_email || "").toLowerCase();
                    return ce === emailLower;
                });
            } catch {
                return [];
            }
        };

        const localItems = readLocalCampaigns();
        if (localItems.length > 0) setCampaignsList(localItems);

        fetch("/api/jobs")
            .then(r => r.json())
            .then(data => {
                if (data?.status === "success" && Array.isArray(data.jobs)) {
                    const mineFromDb = data.jobs.filter((j: any) => {
                        const je = (j.expertEmail || j.expert_email || "").trim().toLowerCase();
                        const jc = (j.company || "").trim().toLowerCase();
                        if (emailLower && je) return je === emailLower;
                        if (companyLower && jc) return jc === companyLower;
                        return false;
                    });
                    setCampaignsList(prev => {
                        const seen = new Set(mineFromDb.map((d: any) => String(d.id)));
                        const localOnly = prev.filter((p: any) => !seen.has(String(p.id)));
                        return [...mineFromDb, ...localOnly];
                    });
                }
            })
            .catch(() => {});
    }, []);

    const normalizeClassifiedAd = useCallback((a: any) => {
        let parsedTags: string[] = [];
        if (Array.isArray(a?.hashtags)) {
            parsedTags = a.hashtags;
        } else if (typeof a?.hashtags === "string" && a.hashtags.trim()) {
            try {
                const arr = JSON.parse(a.hashtags);
                if (Array.isArray(arr)) parsedTags = arr;
            } catch {}
        }
        let parsedImages: string[] = [];
        if (Array.isArray(a?.images)) {
            parsedImages = a.images.map((s: any) => String(s || "").trim()).filter(Boolean);
        } else if (typeof a?.images === "string" && a.images.trim()) {
            try {
                const arr = JSON.parse(a.images);
                if (Array.isArray(arr)) parsedImages = arr.map((s: any) => String(s || "").trim()).filter(Boolean);
            } catch {}
        }
        const coverPhoto = String(a?.cover_photo || parsedImages[0] || "").trim();
        if (coverPhoto && !parsedImages.includes(coverPhoto)) {
            parsedImages.unshift(coverPhoto);
        }
        return {
            id: String(a.id),
            title: a.title || "Classified Offer",
            category: a.category || "Visa Service",
            price: a.price || "FREE",
            type: a.ad_type || a.type || "free",
            country: a.country || "",
            cover_photo: coverPhoto,
            images: parsedImages,
            description: a.description || "",
            hashtags: parsedTags,
            contact_phone: a.contact_phone || a.contactPhone || "",
            company: a.company || "",
            expert_email: a.expert_email || "",
            status: a.status || "active",
            created_at: a.created_at || "",
            views: a.views || 0
        };
    }, []);

    const fetchAndSyncExpertAds = useCallback((emailArg?: string) => {
        const queryEmail = (emailArg || "").trim();
        const url = `/api/ads/list?mine=1${queryEmail ? `&expertEmail=${encodeURIComponent(queryEmail)}` : ""}`;
        fetch(url)
            .then(r => r.json())
            .then(data => {
                if (data.status === "success" && Array.isArray(data.ads)) {
                    const dbAds = data.ads.map(normalizeClassifiedAd);
                    setClassifiedsList(prev => {
                        const seen = new Set(dbAds.map((d: any) => String(d.id)));
                        const emailLower = queryEmail.toLowerCase();
                        // Keep only recent numeric-less or matching local drafts if DB hasn't synced yet
                        const localOnly = prev.filter((p: any) => {
                            const pid = String(p.id);
                            if (seen.has(pid)) return false;
                            if (!pid.startsWith("ad-")) return false;
                            return Boolean(emailLower && p.expert_email && p.expert_email.toLowerCase() === emailLower);
                        });
                        const merged = [...dbAds, ...localOnly];
                        try {
                            localStorage.setItem("expert_activeAds", JSON.stringify(merged));
                        } catch {}
                        return merged;
                    });
                }
            })
            .catch(() => {});
    }, [normalizeClassifiedAd]);

    const handleDeleteAd = (id: number | string) => {
        const targetId = String(id);
        const updated = classifiedsList.filter(ad => String(ad.id) !== targetId);
        setClassifiedsList(updated);
        try {
            localStorage.setItem("expert_activeAds", JSON.stringify(updated));
            const rawActive = localStorage.getItem("active_classified_ads");
            if (rawActive) {
                const parsedActive = JSON.parse(rawActive);
                if (Array.isArray(parsedActive)) {
                    localStorage.setItem("active_classified_ads", JSON.stringify(parsedActive.filter((ad: any) => String(ad.id) !== targetId)));
                }
            }
        } catch {}

        fetch("/api/ads/delete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: targetId, expert_email: providerEmail || profile.email || "" })
        }).catch(() => {});

        triggerToast("Classified Ad removed.");
    };

    const resolveFlagCode = (countryName: string) => {
        const lower = (countryName || "").trim().toLowerCase();
        if (!lower) return "";
        if (lower === "uae" || lower === "united arab emirates") return "ae";
        if (lower === "uk" || lower === "united kingdom") return "gb";
        if (lower === "usa" || lower === "united states") return "us";
        const code = getCountryCodeByName(countryName);
        return code && code !== "un" ? code : "";
    };

    const renderClassifiedCard = (ad: any) => {
        const flagCode = resolveFlagCode(ad.country || "");
        const coverSrc = ad.cover_photo || (Array.isArray(ad.images) ? ad.images[0] : "") || "";
        const formattedDate = ad.created_at ? new Date(ad.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Active Listing";
        const isPremium = ad.type === "premium" || ad.ad_type === "premium";

        return (
            <div key={ad.id} className={`${AZ_CARD_HOVER} overflow-hidden flex flex-col justify-between group`}>
                <div>
                    <div className="relative h-36 w-full bg-gradient-to-br from-[#430f7a] via-[#581db5] to-[#00a878] overflow-hidden">
                        {coverSrc ? (
                            <img
                                src={coverSrc}
                                alt={ad.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                onError={(e) => { (e.currentTarget as HTMLElement).style.display = "none"; }}
                            />
                        ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-white/85 px-4 text-center">
                                <Megaphone className="w-7 h-7 mb-1.5 text-[#00c985]" />
                                <span className="text-[11px] font-bold uppercase tracking-wider text-white/80 line-clamp-1">{ad.category || "AbroadZen Offer"}</span>
                            </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1b1233]/65 via-transparent to-transparent pointer-events-none" />
                        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                            <span className="bg-white/95 text-[#430f7a] text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-xs truncate max-w-[160px]">
                                {ad.category || "Classified"}
                            </span>
                            <div className="flex items-center gap-1 shrink-0">
                                {isPremium && (
                                    <span className="bg-[#eee3fc] text-[#430f7a] border border-[#dccaf7] text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-xs">
                                        👑 Premium
                                    </span>
                                )}
                                <span className="inline-flex items-center gap-1 bg-[#e2f7ee] text-[#008f5a] border border-[#00b070]/30 text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-xs">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#00b070]" />
                                    Live
                                </span>
                            </div>
                        </div>
                        {ad.country && (
                            <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 bg-white/95 px-2.5 py-1 rounded-full shadow-xs text-[11px] font-extrabold text-[#1b1233]">
                                {flagCode && (
                                    <img
                                        src={`https://flagcdn.com/w40/${flagCode}.png`}
                                        alt={ad.country}
                                        className="w-4 h-3 object-cover rounded-[2px] border border-slate-200 shrink-0"
                                    />
                                )}
                                <span className="truncate max-w-[140px]">{ad.country}</span>
                            </div>
                        )}
                    </div>

                    <div className="p-4 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                            <h4 className="text-sm font-extrabold text-[#1b1233] line-clamp-2 leading-snug group-hover:text-[#581db5] transition-colors">
                                {ad.title}
                            </h4>
                        </div>

                        {ad.description && (
                            <p className="text-xs text-[#675f80] font-medium line-clamp-2 leading-relaxed">
                                {ad.description}
                            </p>
                        )}

                        {Array.isArray(ad.hashtags) && ad.hashtags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {ad.hashtags.slice(0, 3).map((tag: string, idx: number) => (
                                    <span key={idx} className="text-[10px] font-bold text-[#581db5] bg-[#f7f2fe] border border-[#dccaf7]/70 px-2 py-0.5 rounded-full">
                                        {tag.startsWith("#") ? tag : `#${tag}`}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="px-4 pb-4 pt-2.5 border-t border-[#f7f2fe] flex items-center justify-between gap-2 text-xs">
                    <div>
                        <span className="text-[10px] font-bold text-[#675f80] block">{formattedDate}</span>
                        <span className="font-black text-[#008f5a] text-xs">{ad.price || "FREE"}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                        <a
                            href={`/classifieds/${ad.id}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#f7f2fe] hover:bg-[#eee3fc] text-[#430f7a] border border-[#dccaf7] font-bold text-[11px] transition-colors"
                        >
                            <span>View</span>
                            <ExternalLink className="w-3 h-3" />
                        </a>
                        <button
                            type="button"
                            onClick={() => {
                                setEditingAd(ad);
                                setActiveTab("classifieds");
                                setClassifiedsViewMode("form");
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#e2f7ee] hover:bg-[#ccf0e1] text-[#008f5a] border border-[#00b070]/30 font-bold text-[11px] transition-colors cursor-pointer"
                            title="Edit Classified Ad"
                        >
                            <Edit2 className="w-3 h-3" />
                            <span>Edit</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => handleDeleteAd(ad.id)}
                            className="p-1.5 rounded-full text-rose-500 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                            title="Delete Classified Ad"
                            aria-label="Delete Classified Ad"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    const handleAddLead = (e: React.FormEvent) => {
        e.preventDefault();
        if (!leadName.trim()) return;
        const newLead = {
            id: Date.now(),
            name: leadName.trim(),
            visa: leadVisa,
            country: leadCountry,
            phone: leadPhone || "N/A",
            status: leadStatus
        };
        const updated = [newLead, ...leadsList];
        setLeadsList(updated);
        localStorage.setItem("expert_leads", JSON.stringify(updated));
        setIsAddingLead(false);
        setLeadName("");
        setLeadPhone("");
        triggerToast("New client lead added!");
    };

    const handleDeleteLead = (id: number) => {
        const updated = leadsList.filter(l => l.id !== id);
        setLeadsList(updated);
        localStorage.setItem("expert_leads", JSON.stringify(updated));
        triggerToast("Lead removed.");
    };

    const handleSubmitTicket = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!ticketSubject.trim() || !ticketQuery.trim()) return;

        setIsSubmittingTicket(true);
        const ticketId = `TK-${Math.floor(1000 + Math.random() * 9000)}`;
        const userEmail = providerEmail || localStorage.getItem("expert_email") || "hello@abroadzen.com";
        const userName = profile.name || "Registered Expert";

        const newTicket = {
            id: ticketId,
            subject: ticketSubject.trim(),
            query: ticketQuery.trim(),
            email: userEmail,
            name: userName,
            status: "Open",
            date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
        };

        try {
            await fetch('/api/support/ticket', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newTicket)
            });
        } catch (e) {}

        const updatedTickets = [newTicket, ...supportTickets];
        setSupportTickets(updatedTickets);
        localStorage.setItem("expert_support_tickets", JSON.stringify(updatedTickets));

        setTicketSubject("");
        setTicketQuery("");
        setIsSubmittingTicket(false);
        triggerToast(`Support ticket #${ticketId} created & saved to your dashboard!`);
    };

    const handleLogout = () => {
        if (typeof window !== "undefined") {
            localStorage.removeItem("expert_isLoggedIn");
            localStorage.removeItem("expert_email");
            localStorage.removeItem("travltik_user"); window.location.href = "/signup/service-provider";
        }
    };

    // Navigation Menu Specification - AbroadZen Brand System
    const navSections = useMemo(() => [
        {
            title: "GENERAL",
            items: [
                { id: "overview", label: "Dashboard", icon: LayoutDashboard },
                {
                    id: "case-workspace",
                    label: "Visa Workspace",
                    icon: FileText,
                    badge: workspaceCaseCount > 0 ? String(workspaceCaseCount) : "LIVE",
                    badgeColor: "bg-[#eee3fc] text-[#430f7a] border border-[#dccaf7] font-bold"
                },
                {
                    id: "work-permit",
                    label: "Campaigns",
                    icon: Megaphone,
                    isDropdown: true,
                    badge: campaignsList.length > 0 ? String(campaignsList.length) : (hasWorkPermit ? "ACTIVE" : "2"),
                    badgeColor: hasWorkPermit || campaignsList.length > 0
                        ? "bg-[#eee3fc] text-[#430f7a] border border-[#dccaf7] font-bold"
                        : "bg-[#f7f2fe] text-[#675f80] border border-[#dccaf7]/80",
                    subItems: [
                        { id: "current-campaign", label: "Current Campaign", mode: "current" as const },
                        { id: "all-campaigns", label: "All Campaigns", mode: "all" as const, count: campaignsList.length > 0 ? campaignsList.length : undefined }
                    ]
                },
                { id: "leads", label: "Leads", icon: Users, count: leadsList.length > 0 ? leadsList.length : undefined },
                { id: "enquiries", label: "Enquiries", icon: MessageSquare, count: enquiriesList.length > 0 ? enquiriesList.length : undefined },
                { id: "messages", label: "Messages", icon: Bell, badge: "LIVE", badgeColor: "bg-[#e2f7ee] text-[#008f5a] border border-[#00b070]/30" },
            ]
        },
        {
            title: "TOOLS",
            items: [
                { id: "services", label: "My Services", icon: Briefcase },
                { id: "classifieds", label: "Post Classified Ad", icon: LayoutGrid, count: classifiedsList.length > 0 ? classifiedsList.length : undefined },
                { id: "analytics", label: "Analytics", icon: BarChart3 },
                { id: "promotions", label: "Promotions", icon: Sparkles, badge: "BOOST", badgeColor: "bg-[#eee3fc] text-[#581db5] border border-[#dccaf7]" },
                { id: "reviews", label: "Reviews", icon: Star },
            ]
        },
        {
            title: "SUPPORT",
            items: [
                { id: "profile", label: "Profile & Business", icon: User },
                { id: "settings", label: "Settings", icon: Settings },
                { id: "disputes", label: "Disputes", icon: ShieldCheck },
                { id: "help", label: "Help & Support", icon: HelpCircle },
            ]
        }
    ], [hasWorkPermit, leadsList.length, enquiriesList.length, classifiedsList.length, campaignsList.length]);

    const allNavItems = useMemo(() => navSections.flatMap(s => s.items), [navSections]);

    // Dynamic Profile Strength derived from completed fields
    const profileStrength = useMemo(() => {
        let score = 35;
        if (profile.name && profile.name !== "Immigration Expert" && profile.name !== "Registered Consultant") score += 15;
        if (profile.phone) score += 10;
        if (profile.officeAddress && profile.officeAddress !== "Location Not Specified") score += 10;
        if (profile.specializations || (profile.tags && profile.tags.length > 0)) score += 10;
        if (profile.countries) score += 10;
        if (profile.govReg || profile.portfolio) score += 5;
        if (profile.bio && profile.bio.length > 30) score += 5;
        return Math.min(100, score);
    }, [profile]);

    // Quick Search Results (instant jump across tabs + matching leads/enquiries)
    const quickSearchResults = useMemo(() => {
        const q = consultantSearch.trim().toLowerCase();
        const campaignSubResults = [
            { type: "section" as const, id: "work-permit", campaignMode: "current" as const, label: "Current Campaign", sub: "Campaigns · Active offer & builder" },
            { type: "section" as const, id: "work-permit", campaignMode: "all" as const, label: "All Campaigns", sub: "Campaigns · View all published campaigns" },
            { type: "section" as const, id: "classifieds", classifiedMode: "list" as const, label: "My Posted Ads", sub: "Classifieds · Saved listings on AbroadZen" }
        ];
        const expandedSearchItems = [
            ...allNavItems.map(item => ({ type: "section" as const, id: item.id, label: item.label, sub: (item as any).href ? "Open tool" : "Jump to section", href: (item as any).href })),
            ...campaignSubResults
        ];
        const matchingTabs = expandedSearchItems
            .filter(item => !q || item.label.toLowerCase().includes(q) || item.id.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q))
            .slice(0, q ? 5 : 4);
        if (!q) return matchingTabs;
        const matchingLeads = leadsList
            .filter(l => (l.name || "").toLowerCase().includes(q) || (l.country || "").toLowerCase().includes(q) || (l.visa || "").toLowerCase().includes(q))
            .slice(0, 3)
            .map(l => ({ type: "lead" as const, id: "leads", label: l.name, sub: `Lead · ${l.visa} (${l.country})` }));
        const matchingEnquiries = enquiriesList
            .filter(e => (e.name || "").toLowerCase().includes(q) || (e.visa || "").toLowerCase().includes(q))
            .slice(0, 3)
            .map(e => ({ type: "enquiry" as const, id: "enquiries", label: e.name, sub: `Enquiry · ${e.visa || "Consultation"}` }));
        return [...matchingTabs, ...matchingLeads, ...matchingEnquiries];
    }, [consultantSearch, allNavItems, leadsList, enquiriesList]);

    return (
        <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_left,_#f7f2fe_0%,_#ffffff_42%,_#f1fbf6_100%)] font-sans flex flex-col text-[#1b1233] selection:bg-[#581db5] selection:text-white">
            
            {/* Success Notification Toast */}
            {showSuccessToast && (
                <div className="fixed top-5 right-5 z-[99999] bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white px-5 py-3 rounded-full shadow-[0_14px_30px_-10px_rgba(67,15,122,0.55)] border border-white/20 font-bold text-xs flex items-center gap-2.5 animate-fade-up">
                    <span className="w-5 h-5 rounded-full bg-[#00b070] flex items-center justify-center shrink-0">
                        <CheckCircle className="w-3.5 h-3.5 text-white" />
                    </span>
                    <span>{toastMessage}</span>
                </div>
            )}

            {/* Top Fixed Frosted Glass Navbar (Landing-Aligned) */}
            <header className="bg-white/95 backdrop-blur-xl border-b border-[#dccaf7]/60 sticky top-0 z-[60] px-4 sm:px-6 h-[68px] flex items-center justify-between shadow-[0_6px_24px_-16px_rgba(67,15,122,0.12)]">
                <div className="flex items-center gap-2.5 sm:gap-3">
                    <button 
                        type="button"
                        onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)} 
                        aria-label="Open Navigation Menu"
                        className="lg:hidden p-2 rounded-full text-[#430f7a] hover:bg-[#f7f2fe] transition-colors cursor-pointer shrink-0"
                    >
                        <Menu className="w-5 h-5 stroke-[2.2]" />
                    </button>
                    <a href="/" className="flex items-center gap-2">
                        <img src="/logo.png?v=17" alt="Abroad Zen Logo" className="h-9 sm:h-10 max-h-[44px] w-auto object-contain transition-transform duration-200 hover:scale-[1.03]" />
                    </a>
                </div>

                {/* Center Quick Jump & Search Pill */}
                <div className="relative flex-1 max-w-md hidden md:block mx-6" ref={searchBoxRef}>
                    <div className="relative flex items-center w-full">
                        <Search className="w-4 h-4 text-[#675f80] absolute left-4 pointer-events-none" />
                        <input 
                            ref={searchInputRef}
                            type="text" 
                            placeholder="Jump to tabs, leads, enquiries..." 
                            value={consultantSearch}
                            onFocus={() => setIsSearchFocused(true)}
                            onChange={(e) => {
                                setConsultantSearch(e.target.value);
                                setIsSearchFocused(true);
                            }}
                            className="w-full pl-10 pr-16 py-2.5 bg-[#f7f2fe]/75 hover:bg-[#f7f2fe] focus:bg-white border border-[#dccaf7]/80 focus:border-[#581db5] focus:ring-4 focus:ring-[#581db5]/10 rounded-full text-xs font-semibold text-[#1b1233] placeholder-[#675f80]/75 transition-all outline-none"
                        />
                        <div className="absolute right-3 flex items-center gap-1.5">
                            {consultantSearch && (
                                <button
                                    type="button"
                                    onClick={() => setConsultantSearch("")}
                                    className="p-0.5 rounded-full hover:bg-[#eee3fc] text-[#675f80] cursor-pointer"
                                    aria-label="Clear search"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            )}
                            <kbd className="text-[10px] font-mono font-bold text-[#430f7a] bg-white border border-[#dccaf7] px-2 py-0.5 rounded-full shadow-2xs pointer-events-none">⌘K</kbd>
                        </div>
                    </div>

                    {isSearchFocused && quickSearchResults.length > 0 && (
                        <div className="absolute left-0 right-0 mt-2 bg-white rounded-[22px] border border-[#dccaf7] shadow-[0_24px_50px_-16px_rgba(67,15,122,0.22)] py-2 z-[70] overflow-hidden">
                            <div className="px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#675f80]">
                                {consultantSearch.trim() ? "Matching Results" : "Quick Jump"}
                            </div>
                            {quickSearchResults.map((res, idx) => (
                                <button
                                    key={`${res.type}-${res.id}-${idx}`}
                                    type="button"
                                    onClick={() => {
                                        setIsSearchFocused(false);
                                        setConsultantSearch("");
                                        if ((res as any).href) {
                                            window.location.href = (res as any).href;
                                            return;
                                        }
                                        setActiveTab(res.id);
                                        if ((res as any).campaignMode) {
                                            setIsCampaignsMenuOpen(true);
                                            setCampaignViewMode((res as any).campaignMode);
                                        }
                                        if ((res as any).classifiedMode) {
                                            setClassifiedsViewMode((res as any).classifiedMode);
                                        }
                                    }}
                                    className="w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-[#f7f2fe] transition-colors cursor-pointer"
                                >
                                    <div className="min-w-0">
                                        <span className="text-xs font-bold text-[#1b1233] block truncate">{res.label}</span>
                                        <span className="text-[11px] font-medium text-[#675f80] block truncate">{res.sub}</span>
                                    </div>
                                    <ChevronRight className="w-3.5 h-3.5 text-[#581db5] shrink-0" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Right Topbar Navigation Actions */}
                <div className="flex items-center gap-2 sm:gap-2.5">
                    {/* View Public Directory Profile */}
                    <a 
                        href={`/expert/${profile.id || 'globalpath'}`}
                        target="_blank"
                        rel="noreferrer"
                        className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#430f7a] bg-[#f7f2fe] hover:bg-[#eee3fc] border border-[#dccaf7]/80 rounded-full transition-all hover:-translate-y-0.5 cursor-pointer"
                        title="View your public profile as seen by clients"
                    >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Public View</span>
                    </a>

                    {/* Quick Notifications Button & Dropdown */}
                    <div className="relative" ref={providerNotifRef}>
                        <button
                            type="button"
                            onClick={() => {
                                setIsProviderNotifOpen((prev) => !prev);
                                loadProviderNotifications();
                            }}
                            className="relative p-2.5 rounded-full text-[#430f7a] bg-white hover:bg-[#f7f2fe] border border-[#dccaf7]/70 transition-colors cursor-pointer"
                            aria-label="Notifications"
                        >
                            <Bell className="w-4 h-4" />
                            {providerUnreadCount > 0 && (
                                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#00b070] text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-white animate-pulse">
                                    {providerUnreadCount > 9 ? "9+" : providerUnreadCount}
                                </span>
                            )}
                        </button>

                        {isProviderNotifOpen && (
                            <div className="absolute right-0 mt-2.5 w-80 max-w-[90vw] bg-white rounded-[24px] border border-[#dccaf7] shadow-[0_24px_50px_-16px_rgba(67,15,122,0.25)] py-2 z-[70]">
                                <div className="px-4 py-2.5 border-b border-[#f7f2fe] flex items-center justify-between">
                                    <span className="text-xs font-extrabold text-[#1b1233]">
                                        Notifications {providerUnreadCount > 0 ? `(${providerUnreadCount})` : ""}
                                    </span>
                                    {providerUnreadCount > 0 && (
                                        <button
                                            type="button"
                                            onClick={async () => {
                                                await fetch("/api/notifications", {
                                                    method: "PATCH",
                                                    headers: { "Content-Type": "application/json" },
                                                    credentials: "include",
                                                    body: JSON.stringify({ markAllRead: true }),
                                                });
                                                loadProviderNotifications();
                                            }}
                                            className="text-[11px] font-bold text-[#581db5] hover:underline cursor-pointer"
                                        >
                                            Mark all read
                                        </button>
                                    )}
                                </div>
                                <div className="max-h-72 overflow-y-auto divide-y divide-[#f7f2fe]">
                                    {providerNotifications.length === 0 ? (
                                        <div className="px-4 py-6 text-center text-xs text-[#675f80]">
                                            No notifications yet.
                                        </div>
                                    ) : (
                                        providerNotifications.map((n) => (
                                            <button
                                                key={n.id}
                                                type="button"
                                                onClick={async () => {
                                                    if (!n.is_read) {
                                                        await fetch("/api/notifications", {
                                                            method: "PATCH",
                                                            headers: { "Content-Type": "application/json" },
                                                            credentials: "include",
                                                            body: JSON.stringify({ id: n.id }),
                                                        });
                                                        loadProviderNotifications();
                                                    }
                                                    setIsProviderNotifOpen(false);
                                                    if (n.booking_id) {
                                                        openBookingWorkspace(n.booking_id);
                                                    } else {
                                                        setActiveTab("messages");
                                                    }
                                                }}
                                                className={`w-full text-left px-4 py-3 hover:bg-[#faf8fd] transition-colors cursor-pointer ${
                                                    n.is_read ? "opacity-75" : "bg-[#f7f2fe]/45"
                                                }`}
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <span className="text-xs font-extrabold text-[#1b1233]">{n.title}</span>
                                                    {!n.is_read && <span className="w-2 h-2 rounded-full bg-[#00b070] shrink-0 mt-1" />}
                                                </div>
                                                <p className="text-[11px] text-[#675f80] mt-0.5 line-clamp-2">{n.message}</p>
                                            </button>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Quick Help Link */}
                    <button 
                        type="button"
                        onClick={() => setActiveTab("help")}
                        className="hidden md:flex p-2.5 rounded-full text-[#675f80] hover:text-[#430f7a] bg-white hover:bg-[#f7f2fe] border border-[#dccaf7]/70 transition-colors cursor-pointer"
                        aria-label="Help &amp; Support"
                    >
                        <HelpCircle className="w-4 h-4" />
                    </button>

                    <div className="h-5 w-px bg-[#dccaf7]/70 hidden sm:block mx-0.5" />

                    {/* Profile Dropdown Trigger */}
                    <div className="relative" ref={profileMenuRef}>
                        <div 
                            onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                            className="flex items-center gap-2.5 p-1 sm:p-1.5 pr-2.5 hover:bg-[#f7f2fe]/80 rounded-full cursor-pointer transition-all border border-transparent hover:border-[#dccaf7]"
                            role="button"
                            tabIndex={0}
                            aria-haspopup="true"
                            aria-expanded={isProfileMenuOpen}
                        >
                            {profile.image && !profile.image.includes("unsplash.com") && !headerAvatarFailed ? (
                                <img src={profile.image} alt={profile.name} onError={() => setHeaderAvatarFailed(true)} className="w-9 h-9 rounded-full object-cover border-2 border-[#dccaf7] shrink-0" />
                            ) : (
                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#430f7a] via-[#581db5] to-[#6c22c3] text-white text-sm font-black flex items-center justify-center border-2 border-[#dccaf7] shrink-0 shadow-xs">
                                    {(profile.name || "E").charAt(0).toUpperCase()}
                                </div>
                            )}
                            <div className="hidden md:block text-left">
                                <h4 className="text-xs font-extrabold text-[#1b1233] leading-tight truncate max-w-[140px]">{profile.name}</h4>
                                <span className="inline-flex items-center gap-1 bg-[#e2f7ee] text-[#008f5a] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#00b070]/25 mt-0.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#00b070]" />
                                    Service Provider
                                </span>
                            </div>
                            <ChevronDown className={`w-3.5 h-3.5 text-[#675f80] hidden sm:block transition-transform duration-200 ${isProfileMenuOpen ? 'rotate-180 text-[#430f7a]' : ''}`} />
                        </div>

                        {/* Profile Dropdown Menu */}
                        {isProfileMenuOpen && (
                            <div className="absolute right-0 mt-2.5 w-72 bg-white rounded-[24px] border border-[#dccaf7] shadow-[0_24px_50px_-16px_rgba(67,15,122,0.25)] py-2 z-[70]">
                                <div className="px-4 py-3.5 border-b border-[#f7f2fe] flex items-center gap-3">
                                    {profile.image && !profile.image.includes("unsplash.com") && !headerAvatarFailed ? (
                                        <img src={profile.image} alt={profile.name} onError={() => setHeaderAvatarFailed(true)} className="w-11 h-11 rounded-full object-cover border-2 border-[#dccaf7] shrink-0" />
                                    ) : (
                                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#430f7a] via-[#581db5] to-[#6c22c3] text-white text-base font-black flex items-center justify-center border-2 border-[#dccaf7] shrink-0 shadow-xs">
                                            {(profile.name || "E").charAt(0).toUpperCase()}
                                        </div>
                                    )}
                                    <div className="min-w-0 flex-1">
                                        <h4 className="text-xs font-black text-[#1b1233] truncate">{profile.name}</h4>
                                        <p className="text-[11px] text-[#675f80] truncate">{providerEmail || "hello@abroadzen.com"}</p>
                                        <span className="inline-block bg-[#e2f7ee] text-[#008f5a] text-[9.5px] font-bold px-2 py-0.5 rounded-full border border-[#00b070]/25 mt-1">Active Service Provider</span>
                                    </div>
                                </div>
                                <div className="p-1.5 space-y-0.5 text-xs font-bold text-[#1b1233]">
                                    <button 
                                        type="button"
                                        onClick={() => { setActiveTab("profile"); setIsProfileMenuOpen(false); }}
                                        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#f7f2fe] hover:text-[#430f7a] transition-colors text-left cursor-pointer"
                                    >
                                        <User className="w-4 h-4 text-[#6b34b3]" />
                                        <span>My Profile</span>
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={() => { setActiveTab("services"); setIsProfileMenuOpen(false); }}
                                        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#f7f2fe] hover:text-[#430f7a] transition-colors text-left cursor-pointer"
                                    >
                                        <Briefcase className="w-4 h-4 text-[#6b34b3]" />
                                        <span>My Services &amp; Packages</span>
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={() => { setActiveTab("leads"); setIsProfileMenuOpen(false); }}
                                        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#f7f2fe] hover:text-[#430f7a] transition-colors text-left cursor-pointer"
                                    >
                                        <Users className="w-4 h-4 text-[#6b34b3]" />
                                        <span>Client Leads &amp; Cases</span>
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={() => { setActiveTab("settings"); setIsProfileMenuOpen(false); }}
                                        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#f7f2fe] hover:text-[#430f7a] transition-colors text-left cursor-pointer"
                                    >
                                        <Settings className="w-4 h-4 text-[#6b34b3]" />
                                        <span>Settings &amp; Preferences</span>
                                    </button>
                                </div>
                                <div className="border-t border-[#f7f2fe] my-1"></div>
                                <div className="p-1.5">
                                    <button 
                                        type="button"
                                        onClick={() => { setIsProfileMenuOpen(false); handleLogout(); }}
                                        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-rose-600 hover:bg-rose-50 transition-colors text-left font-bold cursor-pointer"
                                    >
                                        <LogOut className="w-4 h-4 text-rose-500" />
                                        <span>Log Out / Sign Out</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <div className="flex flex-1 min-h-[calc(100vh-68px)] w-full">
                {/* Desktop Sticky Sidebar (AbroadZen Landing Style) */}
                <aside className={`hidden lg:flex bg-white/90 backdrop-blur-md border-r border-[#dccaf7]/60 flex-col shrink-0 select-none self-stretch min-h-[calc(100vh-68px)] transition-all duration-300 z-30 ${isSidebarCollapsed ? "w-20" : "w-72"}`}>
                    <div className="sticky top-[68px] h-[calc(100vh-68px)] flex flex-col justify-between w-full">
                        <div className="flex-1 overflow-y-auto p-4 space-y-5 no-scrollbar min-h-0">
                            <div className="flex items-center justify-between px-2 pb-2 border-b border-[#f7f2fe]">
                                {!isSidebarCollapsed ? (
                                    <span className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[#675f80]">Navigation</span>
                                ) : <div className="w-3" />}
                                <button 
                                    type="button"
                                    onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                                    title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                                    className="p-1.5 rounded-full border border-[#dccaf7]/80 hover:bg-[#f7f2fe] text-[#675f80] hover:text-[#430f7a] transition-colors cursor-pointer"
                                >
                                    <ChevronLeft className={`w-4 h-4 transition-transform ${isSidebarCollapsed ? "rotate-180" : ""}`} />
                                </button>
                            </div>

                            {/* Grouped Navigation Sections */}
                            <nav className="space-y-4">
                                {navSections.map((section, sIdx) => (
                                    <div key={sIdx} className="space-y-1">
                                        {!isSidebarCollapsed && (
                                            <h5 className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#675f80]/75 px-3.5 py-1">
                                                {section.title}
                                            </h5>
                                        )}
                                        <div className="space-y-1">
                                            {section.items.map((item: any) => {
                                                const isActive = activeTab === item.id;
                                                const IconComp = item.icon;
                                                if (item.isDropdown && Array.isArray(item.subItems)) {
                                                    return (
                                                        <div key={item.id} className="space-y-1">
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    if (isSidebarCollapsed) {
                                                                        setIsSidebarCollapsed(false);
                                                                        setIsCampaignsMenuOpen(true);
                                                                        return;
                                                                    }
                                                                    setIsCampaignsMenuOpen(prev => !prev);
                                                                }}
                                                                title={item.label}
                                                                aria-expanded={isCampaignsMenuOpen}
                                                                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-[13px] font-bold transition-all duration-200 cursor-pointer ${
                                                                    isActive
                                                                        ? "bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] text-white shadow-[0_10px_22px_-8px_rgba(88,29,181,0.5)]"
                                                                        : "text-[#4b4268] hover:text-[#430f7a] hover:bg-[#f7f2fe]"
                                                                }`}
                                                            >
                                                                <div className="flex items-center gap-3 min-w-0">
                                                                    <IconComp className={`w-4.5 h-4.5 shrink-0 ${isActive ? "text-[#00c985] stroke-[2.2]" : "text-[#675f80] stroke-[1.8]"}`} />
                                                                    {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
                                                                </div>
                                                                {!isSidebarCollapsed && (
                                                                    <ChevronDown className={`w-4 h-4 shrink-0 transition-transform duration-200 ${isCampaignsMenuOpen ? "rotate-180" : ""} ${isActive ? "text-white/90" : "text-[#675f80]"}`} />
                                                                )}
                                                            </button>
                                                            {!isSidebarCollapsed && isCampaignsMenuOpen && (
                                                                <div className="pl-5 pr-1 py-1 space-y-1 border-l-2 border-[#dccaf7] ml-5">
                                                                    {item.subItems.map((sub: any) => {
                                                                        const isSubActive = activeTab === "work-permit" && campaignViewMode === sub.mode;
                                                                        return (
                                                                            <button
                                                                                key={sub.id}
                                                                                type="button"
                                                                                onClick={() => {
                                                                                    setActiveTab("work-permit");
                                                                                    setCampaignViewMode(sub.mode);
                                                                                    if (sub.mode === "all") fetchAndSyncCampaigns(providerEmail || profile.email, profile.name);
                                                                                }}
                                                                                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                                                                    isSubActive
                                                                                        ? "bg-[#eee3fc] text-[#430f7a] border border-[#dccaf7]"
                                                                                        : "text-[#675f80] hover:text-[#430f7a] hover:bg-[#f7f2fe]/80"
                                                                                }`}
                                                                            >
                                                                                <div className="flex items-center gap-2 min-w-0">
                                                                                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isSubActive ? "bg-[#00b070]" : "bg-[#c4a6f0]"}`} />
                                                                                    <span className="truncate">{sub.label}</span>
                                                                                </div>
                                                                                {sub.count !== undefined && (
                                                                                    <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-white text-[#430f7a] border border-[#dccaf7]/70">
                                                                                        {sub.count}
                                                                                    </span>
                                                                                )}
                                                                            </button>
                                                                        );
                                                                    })}
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                }
                                                return (
                                                    <button
                                                        key={item.id}
                                                        onClick={() => {
                                                            if ((item as any).href) {
                                                                window.location.href = (item as any).href;
                                                                return;
                                                            }
                                                            setActiveTab(item.id);
                                                            if (item.id === "classifieds") {
                                                                setEditingAd(null);
                                                                setClassifiedsViewMode("form");
                                                            }
                                                        }}
                                                        title={item.label}
                                                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-[13px] font-bold transition-all duration-200 cursor-pointer ${
                                                            isActive
                                                                ? "bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] text-white shadow-[0_10px_22px_-8px_rgba(88,29,181,0.5)]"
                                                                : "text-[#4b4268] hover:text-[#430f7a] hover:bg-[#f7f2fe]"
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-3 min-w-0">
                                                            <IconComp className={`w-4.5 h-4.5 shrink-0 ${isActive ? "text-[#00c985] stroke-[2.2]" : "text-[#675f80] stroke-[1.8]"}`} />
                                                            {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
                                                        </div>
                                                        {!isSidebarCollapsed && (
                                                            item.count !== undefined ? (
                                                                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full min-w-[22px] text-center ${
                                                                    isActive ? "bg-white/20 text-white" : "bg-[#f7f2fe] text-[#430f7a]"
                                                                }`}>
                                                                    {item.count}
                                                                </span>
                                                            ) : item.badge ? (
                                                                <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                                                                    isActive ? "bg-white/20 text-white border border-white/20" : (item.badgeColor || 'bg-[#f7f2fe] text-[#430f7a]')
                                                                }`}>
                                                                    {item.badge}
                                                                </span>
                                                            ) : null
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </nav>
                        </div>

                        {/* Pinned Bottom Actions */}
                        <div className="p-4 border-t border-[#f7f2fe] bg-white/80 shrink-0">
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl font-bold text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition-all cursor-pointer group"
                            >
                                <LogOut className="w-4.5 h-4.5 shrink-0 transition-transform group-hover:-translate-x-0.5" />
                                {!isSidebarCollapsed && <span className="text-[13px]">Logout</span>}
                            </button>
                        </div>
                    </div>
                </aside>

                {/* Mobile Drawer Navigation */}
                <div className={`fixed inset-0 z-[100] lg:hidden transition-all duration-300 ${isMobileSidebarOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}>
                    <div className="absolute inset-0 bg-[#1b1233]/50 backdrop-blur-xs" onClick={() => setIsMobileSidebarOpen(false)} />
                    <aside className={`absolute top-0 left-0 w-72 h-full bg-white shadow-2xl flex flex-col justify-between p-4 transform transition-transform duration-300 overflow-y-auto ${isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between pb-3 border-b border-[#f7f2fe]">
                                <img src="/logo.png?v=17" alt="Abroad Zen Logo" className="h-9 sm:h-10 max-h-[42px] w-auto object-contain" />
                                <button onClick={() => setIsMobileSidebarOpen(false)} className="p-1.5 rounded-full hover:bg-[#f7f2fe] text-[#675f80]">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <nav className="space-y-1">
                                {allNavItems.map((item: any) => {
                                    const isActive = activeTab === item.id;
                                    const IconComp = item.icon;
                                    if (item.isDropdown && Array.isArray(item.subItems)) {
                                        return (
                                            <div key={item.id} className="space-y-1">
                                                <button
                                                    type="button"
                                                    onClick={() => setIsCampaignsMenuOpen(prev => !prev)}
                                                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl font-bold text-xs transition-all cursor-pointer ${
                                                        isActive
                                                            ? "bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white shadow-md"
                                                            : "text-[#4b4268] hover:bg-[#f7f2fe] hover:text-[#430f7a]"
                                                    }`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <IconComp className={`w-4 h-4 ${isActive ? "text-[#00c985] stroke-[2.2]" : ""}`} />
                                                        <span>{item.label}</span>
                                                    </div>
                                                    <ChevronDown className={`w-4 h-4 transition-transform ${isCampaignsMenuOpen ? "rotate-180" : ""}`} />
                                                </button>
                                                {isCampaignsMenuOpen && (
                                                    <div className="pl-4 space-y-1 border-l-2 border-[#dccaf7] ml-4">
                                                        {item.subItems.map((sub: any) => {
                                                            const isSubActive = activeTab === "work-permit" && campaignViewMode === sub.mode;
                                                            return (
                                                                <button
                                                                    key={sub.id}
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setActiveTab("work-permit");
                                                                        setCampaignViewMode(sub.mode);
                                                                        if (sub.mode === "all") fetchAndSyncCampaigns(providerEmail || profile.email, profile.name);
                                                                        setIsMobileSidebarOpen(false);
                                                                    }}
                                                                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                                                                        isSubActive ? "bg-[#eee3fc] text-[#430f7a]" : "text-[#675f80] hover:bg-[#f7f2fe]"
                                                                    }`}
                                                                >
                                                                    <span>{sub.label}</span>
                                                                    {sub.count !== undefined && (
                                                                        <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-white text-[#430f7a]">
                                                                            {sub.count}
                                                                        </span>
                                                                    )}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    }
                                    return (
                                        <button
                                            key={item.id}
                                            onClick={() => {
                                                if ((item as any).href) {
                                                    window.location.href = (item as any).href;
                                                    return;
                                                }
                                                setActiveTab(item.id);
                                                if (item.id === "classifieds") {
                                                    setEditingAd(null);
                                                    setClassifiedsViewMode("form");
                                                }
                                                setIsMobileSidebarOpen(false);
                                            }}
                                            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl font-bold text-xs transition-all ${
                                                isActive
                                                    ? "bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white shadow-md"
                                                    : "text-[#4b4268] hover:bg-[#f7f2fe] hover:text-[#430f7a]"
                                            }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <IconComp className={`w-4 h-4 ${isActive ? "text-[#00c985] stroke-[2.2]" : ""}`} />
                                                <span>{item.label}</span>
                                            </div>
                                        </button>
                                    );
                                })}
                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl font-bold text-xs text-rose-600 hover:bg-rose-50 transition-all mt-4"
                                >
                                    <LogOut className="w-4 h-4" />
                                    <span>Logout</span>
                                </button>
                            </nav>
                        </div>
                    </aside>
                </div>

                {/* Main Content Workspace */}
                <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden"><div className="max-w-7xl mx-auto space-y-6 w-full">

                    {/* Sub-tab Incomplete Profile Nudge */}
                    {activeTab !== "work-permit" && activeTab !== "overview" && isProfileIncomplete && (
                        <div className={`${AZ_CARD} p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full animate-fade-up`}>
                            <div className="flex items-start gap-3.5">
                                <div className="w-10 h-10 rounded-2xl bg-[#f7f2fe] flex items-center justify-center text-[#430f7a] shrink-0 font-black text-lg border border-[#dccaf7]">
                                    <User className="w-5 h-5" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-extrabold text-[#1b1233] leading-tight">Complete your consultant profile to get listed</h4>
                                    <p className="text-xs font-medium text-[#675f80] mt-1 leading-relaxed">
                                        Add your office address, specialization tags, and bio to appear publicly on Find Experts.
                                    </p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setIsEditingProfile(true)}
                                className={`${AZ_BTN_PRIMARY} px-5 py-2.5 text-xs shrink-0 flex items-center gap-1.5 self-start sm:self-auto`}
                            >
                                <span>Complete Profile</span>
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    )}

                    {/* 1. TAB: OVERVIEW (AbroadZen Landing Page Aesthetic) */}
                    {activeTab === "overview" && (
                        <>
                            {/* Unified Landing-Style Hero Welcome Banner */}
                            <section className="relative overflow-hidden rounded-[28px] bg-white border border-[#dccaf7]/80 shadow-[0_20px_50px_-20px_rgba(67,15,122,0.16)] p-6 sm:p-8">
                                {/* Subtle Landing Ambient Orbs */}
                                <div className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-[#eee3fc]/70 blur-3xl" />
                                <div className="pointer-events-none absolute -bottom-24 left-12 w-64 h-64 rounded-full bg-[#e2f7ee]/80 blur-3xl" />

                                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                                    <div className="space-y-3 max-w-2xl">
                                        {/* Eyebrow Pill matching index.astro */}
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            {isProfileIncomplete ? (
                                                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-extrabold uppercase tracking-[0.1em] text-amber-800">
                                                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                                                    Setup Incomplete · Complete Profile
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#eee3fc] text-[11px] font-extrabold uppercase tracking-[0.1em] text-[#430f7a]">
                                                    <span className="w-2 h-2 rounded-full bg-[#00b070] shadow-[0_0_0_4px_rgba(0,176,112,0.2)]" />
                                                    Live Listing · Verified Partner
                                                </span>
                                            )}
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f1fbf6] border border-[#00b070]/25 text-[11px] font-bold text-[#008f5a]">
                                                <ShieldCheck className="w-3.5 h-3.5" /> Escrow Protected
                                            </span>
                                        </div>

                                        <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-[#1b1233] tracking-[-0.03em] leading-[1.15]">
                                            Grow your practice,{" "}
                                            <span className="text-[#581db5] italic font-semibold" style={AZ_SERIF_STYLE}>
                                                {profile.name}
                                            </span>
                                        </h1>

                                        <p className="text-xs sm:text-sm font-medium text-[#675f80] leading-relaxed max-w-xl">
                                            {isProfileIncomplete
                                                ? "Finish your agency bio, office address, and visa specializations to unlock public discovery across Find Experts."
                                                : "Your agency is live across AbroadZen. Track inbound visa enquiries, publish work permit offers, and manage escrow cases from one place."}
                                        </p>

                                        <div className="flex flex-wrap items-center gap-3 pt-1">
                                            {isProfileIncomplete ? (
                                                <button
                                                    type="button"
                                                    onClick={() => setIsEditingProfile(true)}
                                                    className={`${AZ_BTN_PRIMARY} px-6 py-2.5 text-xs inline-flex items-center gap-2`}
                                                >
                                                    <span>Complete Profile to Go Live</span>
                                                    <ChevronRight className="w-4 h-4" />
                                                </button>
                                            ) : (
                                                <a
                                                    href="/find-experts"
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className={`${AZ_BTN_PRIMARY} px-6 py-2.5 text-xs inline-flex items-center gap-2`}
                                                >
                                                    <span>View Live Listing</span>
                                                    <ArrowUpRight className="w-4 h-4" />
                                                </a>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => setIsEditingProfile(true)}
                                                className={`${AZ_BTN_OUTLINE} px-5 py-2.5 text-xs inline-flex items-center gap-1.5`}
                                            >
                                                <Edit2 className="w-3.5 h-3.5" />
                                                <span>Edit Profile</span>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Right Hero Controls: Time Filter + Mini Readiness Pill */}
                                    <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 shrink-0">
                                        <div className="relative" ref={timePeriodRef}>
                                            <button 
                                                type="button"
                                                onClick={() => setTimePeriodOpen(!timePeriodOpen)}
                                                className="bg-white/90 border border-[#dccaf7] hover:border-[#581db5] px-4 py-2 rounded-full text-xs font-bold text-[#1b1233] flex items-center gap-2 shadow-xs cursor-pointer transition-colors"
                                            >
                                                <Calendar className="w-3.5 h-3.5 text-[#581db5]" />
                                                <span>{timePeriod}</span>
                                                <ChevronDown className={`w-3.5 h-3.5 text-[#675f80] transition-transform ${timePeriodOpen ? "rotate-180" : ""}`} />
                                            </button>
                                            {timePeriodOpen && (
                                                <div className="absolute right-0 top-full mt-2 bg-white border border-[#dccaf7] rounded-2xl shadow-xl py-1.5 z-50 w-44 font-sans text-xs overflow-hidden">
                                                    {["This Month", "Last 7 Days", "Last 30 Days", "This Year"].map(p => (
                                                        <button 
                                                            key={p} 
                                                            type="button"
                                                            onClick={() => { setTimePeriod(p); setTimePeriodOpen(false); }}
                                                            className={`w-full text-left px-4 py-2 font-bold transition-colors cursor-pointer ${timePeriod === p ? "bg-[#f7f2fe] text-[#430f7a]" : "hover:bg-[#f7f2fe]/60 text-[#1b1233]"}`}
                                                        >
                                                            {p}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <div className="hidden sm:flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-white/80 border border-[#dccaf7]/70 shadow-2xs text-xs">
                                            <span className="text-[#675f80] font-semibold">Profile Score:</span>
                                            <span className="font-black text-[#008f5a]">{profileStrength}%</span>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Work Permit & Growth Engine Strip (Clean Flex Layout — Zero Button Clipping) */}
                            <div className="rounded-[24px] bg-gradient-to-r from-[#f7f2fe] via-white to-[#f1fbf6] border border-[#dccaf7]/80 p-5 shadow-[0_14px_34px_-18px_rgba(67,15,122,0.14)] flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#430f7a] to-[#581db5] text-white flex items-center justify-center shadow-md shadow-[#430f7a]/20 shrink-0">
                                        <Briefcase className="w-5 h-5" />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap mb-0.5">
                                            <h3 className="text-sm sm:text-base font-extrabold text-[#1b1233] tracking-tight">Campaigns &amp; Work Permit Offers</h3>
                                            <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${hasWorkPermit ? 'bg-[#e2f7ee] text-[#008f5a] border-[#00b070]/30' : 'bg-[#eee3fc] text-[#430f7a] border-[#dccaf7]'}`}>
                                                {hasWorkPermit ? 'Category Active' : 'Available Service'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-[#675f80] font-medium leading-relaxed">
                                            Publish verified work permit job offers, set escrow milestones, and manage active recruitment campaigns.
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setActiveTab("work-permit");
                                            setIsCampaignsMenuOpen(true);
                                            setCampaignViewMode("all");
                                            fetchAndSyncCampaigns(providerEmail || profile.email, profile.name);
                                        }}
                                        className={`${AZ_BTN_OUTLINE} px-4 py-2.5 text-xs`}
                                    >
                                        All Campaigns ({campaignsList.length})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setActiveTab("work-permit");
                                            setIsCampaignsMenuOpen(true);
                                            setCampaignViewMode("current");
                                        }}
                                        className={`${AZ_BTN_PRIMARY} inline-flex items-center gap-1.5 px-4 py-2.5 text-xs`}
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>Current Campaign</span>
                                    </button>
                                </div>
                            </div>

                            {/* Section 1: Dynamic Landing-Style KPI Cards */}
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                                <div className={`${AZ_CARD_HOVER} p-5 flex flex-col items-center text-center cursor-pointer group`} onClick={() => setActiveTab("leads")}>
                                    <div className="w-11 h-11 rounded-2xl bg-[#f7f2fe] border border-[#dccaf7] flex items-center justify-center text-[#581db5] mb-3 group-hover:scale-105 transition-transform">
                                        <User className="w-5 h-5" />
                                    </div>
                                    <span className="text-2xl sm:text-3xl font-black text-[#1b1233] leading-tight tabular-nums">{leadsList.length}</span>
                                    <span className="text-xs font-bold text-[#675f80] mt-1">Total Leads</span>
                                </div>

                                <div className={`${AZ_CARD_HOVER} p-5 flex flex-col items-center text-center cursor-pointer group`} onClick={() => setActiveTab("enquiries")}>
                                    <div className="w-11 h-11 rounded-2xl bg-[#e2f7ee] border border-[#00b070]/25 flex items-center justify-center text-[#008f5a] mb-3 group-hover:scale-105 transition-transform">
                                        <MessageSquare className="w-5 h-5" />
                                    </div>
                                    <span className="text-2xl sm:text-3xl font-black text-[#1b1233] leading-tight tabular-nums">{enquiriesList.length}</span>
                                    <span className="text-xs font-bold text-[#675f80] mt-1">New Enquiries</span>
                                </div>

                                <div className={`${AZ_CARD_HOVER} p-5 flex flex-col items-center text-center cursor-pointer group`} onClick={() => setActiveTab("analytics")}>
                                    <div className="w-11 h-11 rounded-2xl bg-[#f7f2fe] border border-[#dccaf7] flex items-center justify-center text-[#430f7a] mb-3 group-hover:scale-105 transition-transform">
                                        <Eye className="w-5 h-5" />
                                    </div>
                                    <span className="text-2xl sm:text-3xl font-black text-[#1b1233] leading-tight tabular-nums">{profileViewsCount}</span>
                                    <span className="text-xs font-bold text-[#675f80] mt-1">Profile Views<br/><span className="text-[10px] font-medium text-[#675f80]/75">{timePeriod}</span></span>
                                </div>

                                <div className={`${AZ_CARD_HOVER} p-5 flex flex-col items-center text-center cursor-pointer group`} onClick={() => setActiveTab("reviews")}>
                                    <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-500 mb-3 group-hover:scale-105 transition-transform">
                                        <Star className="w-5 h-5 fill-amber-400" />
                                    </div>
                                    <span className="text-2xl sm:text-3xl font-black text-[#1b1233] leading-tight tabular-nums">{reviewsList.length > 0 ? "4.5" : "0.0"}</span>
                                    <span className="text-xs font-bold text-[#675f80] mt-1">Avg. Rating</span>
                                </div>

                                <div className={`${AZ_CARD_HOVER} p-5 flex flex-col items-center text-center col-span-2 sm:col-span-1 cursor-pointer group`} onClick={() => setActiveTab("disputes")}>
                                    <div className="w-11 h-11 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-center justify-center text-rose-500 mb-3 group-hover:scale-105 transition-transform">
                                        <AlertTriangle className="w-5 h-5" />
                                    </div>
                                    <span className="text-2xl sm:text-3xl font-black text-[#1b1233] leading-tight tabular-nums">{disputesList.length}</span>
                                    <span className="text-xs font-bold text-[#675f80] mt-1">Ongoing Disputes</span>
                                </div>
                            </div>

                            {/* Section 2: Analytics + Recent Enquiries + Dynamic Profile Strength */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                                <div className={`lg:col-span-5 ${AZ_CARD} p-6 space-y-4`}>
                                    <div className="flex items-center justify-between gap-2 flex-wrap">
                                        <h3 className="text-sm font-extrabold text-[#1b1233] tracking-tight">Leads &amp; Enquiries Activity</h3>
                                        <div className="flex items-center gap-3 text-[11px] font-bold">
                                            <span className="flex items-center gap-1.5 text-[#008f5a]"><span className="w-2 h-2 rounded-full bg-[#00b070]" /> Enquiries</span>
                                            <span className="flex items-center gap-1.5 text-[#581db5]"><span className="w-2 h-2 rounded-full bg-[#581db5]" /> Qualified Leads</span>
                                        </div>
                                    </div>

                                    <div className="h-44 w-full relative overflow-hidden flex flex-col items-center justify-center border border-[#dccaf7]/70 rounded-2xl bg-gradient-to-b from-[#f7f2fe]/55 to-[#f1fbf6]/45 p-4 text-center">
                                        <svg className="absolute bottom-0 inset-x-0 w-full h-24 opacity-45 pointer-events-none" viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true">
                                            <path d="M0 78 C 60 66, 110 74, 170 50 C 230 28, 290 48, 400 22 L 400 90 L 0 90 Z" fill="#eee3fc" />
                                            <path d="M0 78 C 60 66, 110 74, 170 50 C 230 28, 290 48, 400 22" fill="none" stroke="#581db5" strokeWidth="2.5" strokeDasharray="4 4" />
                                            <path d="M0 84 C 80 80, 150 64, 220 68 C 300 72, 340 44, 400 38" fill="none" stroke="#00b070" strokeWidth="2.5" />
                                        </svg>
                                        <div className="relative z-10 flex flex-col items-center">
                                            <div className="w-9 h-9 rounded-full bg-white border border-[#dccaf7] flex items-center justify-center text-[#581db5] shadow-2xs mb-2">
                                                <BarChart3 className="w-4 h-4" />
                                            </div>
                                            <p className="text-xs font-extrabold text-[#1b1233]">Activity Tracking Ready</p>
                                            <p className="text-[11px] text-[#675f80] font-medium mt-0.5 max-w-[240px]">Real-time trend plots appear automatically once enquiries &amp; leads come in.</p>
                                        </div>
                                    </div>
                                </div>

                                <div className={`lg:col-span-4 ${AZ_CARD} p-6 space-y-4 flex flex-col justify-between`}>
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-sm font-extrabold text-[#1b1233] tracking-tight">Recent Enquiries</h3>
                                        <button onClick={() => setActiveTab("enquiries")} className="text-xs font-bold text-[#581db5] hover:text-[#430f7a] hover:underline cursor-pointer">View All</button>
                                    </div>

                                    {enquiriesList.length > 0 ? (
                                        <div className="space-y-2.5">
                                            {enquiriesList.slice(0, 4).map((enq, idx) => (
                                                <div key={idx} className="flex items-center justify-between p-3 rounded-2xl bg-[#f7f2fe]/50 hover:bg-[#f7f2fe] transition-colors border border-[#dccaf7]/60">
                                                    <div className="min-w-0">
                                                        <h4 className="text-xs font-extrabold text-[#1b1233] truncate">{enq.name}</h4>
                                                        <span className="text-[11px] font-medium text-[#675f80] block truncate">{enq.visa}</span>
                                                    </div>
                                                    <span className="bg-[#e2f7ee] text-[#008f5a] border border-[#00b070]/25 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shrink-0">New</span>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center border border-[#dccaf7]/60 rounded-2xl bg-[#f7f2fe]/35 space-y-2.5">
                                            <div className="w-9 h-9 rounded-full bg-white border border-[#dccaf7] flex items-center justify-center text-[#00b070]">
                                                <MessageSquare className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-extrabold text-[#1b1233]">No Recent Enquiries Yet</p>
                                                <p className="text-[11px] text-[#675f80] font-medium mt-0.5">Promote a classified offer to get faster inbound queries.</p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setActiveTab("classifieds")}
                                                className="text-[11px] font-bold text-[#430f7a] bg-white px-3.5 py-1.5 rounded-full border border-[#dccaf7] hover:border-[#581db5] transition-colors cursor-pointer"
                                            >
                                                + Post Classified Offer
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div className={`lg:col-span-3 ${AZ_CARD} p-6 flex flex-col justify-between items-center text-center`}>
                                    <div className="w-full flex items-center justify-between">
                                        <h3 className="text-sm font-extrabold text-[#1b1233] tracking-tight">Profile Strength</h3>
                                        <span className="text-[10px] font-bold text-[#581db5] bg-[#f7f2fe] px-2 py-0.5 rounded-full">Live</span>
                                    </div>

                                    <div className="relative w-28 h-28 my-2 flex items-center justify-center">
                                        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                                            <defs>
                                                <linearGradient id="azStrengthGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                                    <stop offset="0%" stopColor="#00b070" />
                                                    <stop offset="100%" stopColor="#581db5" />
                                                </linearGradient>
                                            </defs>
                                            <path
                                                className="text-[#eee3fc]"
                                                strokeWidth="3.5"
                                                stroke="currentColor"
                                                fill="none"
                                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                            />
                                            <path
                                                stroke="url(#azStrengthGrad)"
                                                strokeDasharray={`${profileStrength}, 100`}
                                                strokeWidth="3.5"
                                                strokeLinecap="round"
                                                fill="none"
                                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                            />
                                        </svg>
                                        <span className="absolute text-xl font-black text-[#1b1233] tabular-nums">{profileStrength}%</span>
                                    </div>

                                    <div className="space-y-1">
                                        <span className={`text-xs font-extrabold px-3 py-0.5 rounded-full border inline-block ${profileStrength >= 80 ? "text-[#008f5a] bg-[#e2f7ee] border-[#00b070]/30" : "text-[#430f7a] bg-[#f7f2fe] border-[#dccaf7]"}`}>
                                            {profileStrength >= 85 ? "Excellent" : profileStrength >= 65 ? "Good" : "Add Details"}
                                        </span>
                                        <p className="text-[11px] font-medium text-[#675f80] max-w-[180px] mx-auto">
                                            {profileStrength >= 85 ? "Agency details verified & live." : "Complete bio & license for top rank."}
                                        </p>
                                    </div>

                                    <button onClick={() => setIsEditingProfile(true)} className="text-xs font-bold text-[#581db5] hover:text-[#430f7a] hover:underline flex items-center gap-1 mt-2 cursor-pointer">
                                        <span>Edit Profile</span>
                                        <span>&rarr;</span>
                                    </button>
                                </div>
                            </div>

                            {/* Section 3B: My Posted Classifieds & Offers (Live Saved Showcase) */}
                            <div className={`${AZ_CARD} p-6 space-y-5`}>
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f7f2fe] pb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-2xl bg-[#f7f2fe] border border-[#dccaf7] flex items-center justify-center text-[#581db5] shrink-0">
                                            <Megaphone className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h3 className="text-base font-extrabold text-[#1b1233] tracking-tight">
                                                    My Posted Classifieds &amp; Ads
                                                </h3>
                                                <span className="inline-flex items-center gap-1 bg-[#e2f7ee] text-[#008f5a] border border-[#00b070]/25 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#00b070]" />
                                                    {classifiedsList.length} {classifiedsList.length === 1 ? "Ad Live" : "Ads Live"}
                                                </span>
                                            </div>
                                            <p className="text-xs font-medium text-[#675f80] mt-0.5">
                                                Every classified ad &amp; tour offer you publish stays saved here and goes live on AbroadZen.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                                        {classifiedsList.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={() => { setActiveTab("classifieds"); setClassifiedsViewMode("list"); }}
                                                className={`${AZ_BTN_OUTLINE} px-4 py-2 text-xs`}
                                            >
                                                Manage All ({classifiedsList.length})
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => { setEditingAd(null); setActiveTab("classifieds"); setClassifiedsViewMode("form"); }}
                                            className={`${AZ_BTN_PRIMARY} inline-flex items-center gap-1.5 px-4 py-2 text-xs`}
                                        >
                                            <Plus className="w-3.5 h-3.5" />
                                            <span>Post New Ad</span>
                                        </button>
                                    </div>
                                </div>

                                {classifiedsList.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                        {classifiedsList.slice(0, 6).map(renderClassifiedCard)}
                                    </div>
                                ) : (
                                    <div className="p-8 text-center border border-[#dccaf7]/70 rounded-2xl bg-[#f7f2fe]/35 space-y-3">
                                        <LayoutGrid className="w-9 h-9 text-[#9a6bdc] mx-auto" />
                                        <div>
                                            <h4 className="text-sm font-extrabold text-[#1b1233]">No Classified Ads Posted Yet</h4>
                                            <p className="text-xs text-[#675f80] font-medium max-w-md mx-auto mt-1">
                                                Post work permits, tours, study admissions, or visa packages — all published ads appear right here and on the public site.
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => { setEditingAd(null); setActiveTab("classifieds"); setClassifiedsViewMode("form"); }}
                                            className={`${AZ_BTN_PRIMARY} px-5 py-2 text-xs inline-flex items-center gap-1.5`}
                                        >
                                            <Plus className="w-3.5 h-3.5" />
                                            <span>Post Your First Classified Ad</span>
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Section 4: Business Details Summary Card */}
                            <div className={`${AZ_CARD} p-6 space-y-4`}>
                                <div className="flex items-center justify-between border-b border-[#f7f2fe] pb-3.5">
                                    <div className="flex items-center gap-2">
                                        <Building2 className="w-4 h-4 text-[#581db5]" />
                                        <h3 className="text-sm font-extrabold text-[#1b1233] tracking-tight">Business Details</h3>
                                    </div>
                                    <button onClick={() => setIsEditingProfile(true)} className="text-xs font-bold text-[#581db5] hover:text-[#430f7a] hover:underline flex items-center gap-1 cursor-pointer">
                                        <Edit2 className="w-3.5 h-3.5" /> Edit Details
                                    </button>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 text-xs">
                                    <div>
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                            <span className="font-extrabold text-[#1b1233]">{profile.name}</span>
                                            <span className="bg-[#e2f7ee] text-[#008f5a] text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-[#00b070]/25">✔ Verified</span>
                                        </div>
                                        <span className="text-[#675f80] font-medium mt-1 block">{profile.city}</span>
                                    </div>

                                    <div>
                                        <span className="text-[#675f80] font-bold block text-[10.5px] uppercase tracking-wider">Agency Type</span>
                                        <span className="font-extrabold text-[#1b1233] block mt-1">{profile.role}</span>
                                    </div>

                                    <div>
                                        <span className="text-[#675f80] font-bold block text-[10.5px] uppercase tracking-wider">Countries Covered</span>
                                        <span className="font-extrabold text-[#1b1233] block mt-1">{profile.countries || "Worldwide"}</span>
                                    </div>

                                    <div>
                                        <span className="text-[#675f80] font-bold block text-[10.5px] uppercase tracking-wider">Specializations</span>
                                        <span className="font-extrabold text-[#1b1233] block mt-1 truncate">{profile.specializations || "Visa & Immigration"}</span>
                                    </div>
                                </div>

                                <div className="border-t border-[#f7f2fe] pt-3.5 text-center text-xs font-semibold text-[#675f80]">
                                    Need help? Visit our <button onClick={() => setActiveTab("help")} className="text-[#581db5] font-bold hover:underline cursor-pointer">Help Center</button> or <button onClick={() => setActiveTab("help")} className="text-[#008f5a] font-bold hover:underline cursor-pointer">Contact Support</button>
                                </div>
                            </div>
                        </>
                    )}

                    {/* 1B. TAB: VISA APPLICATION WORKSPACE */}
                    {activeTab === "case-workspace" && (
                        <Suspense fallback={<TabLoadingFallback />}>
                            <VisaApplicationWorkspace
                                initialBookingId={workspaceBookingId}
                                onCaseCountChange={setWorkspaceCaseCount}
                            />
                        </Suspense>
                    )}

                    {/* 2. TAB: CAMPAIGNS (Current Campaign & All Campaigns) */}
                    {activeTab === "work-permit" && (
                        <div className="space-y-5 animate-fade-up">
                            <div className={`${AZ_CARD} px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
                                <div className="flex items-center gap-2.5">
                                    <Megaphone className="w-4 h-4 text-[#581db5]" />
                                    <span className="text-sm font-extrabold text-[#1b1233]">Campaigns Workspace</span>
                                    <span className="text-[11px] font-extrabold text-[#008f5a] bg-[#e2f7ee] border border-[#00b070]/25 px-2.5 py-0.5 rounded-full">
                                        {campaignsList.length} Active
                                    </span>
                                </div>
                                <div className="inline-flex items-center bg-[#f7f2fe] p-1 rounded-full border border-[#dccaf7]/80 self-start sm:self-auto">
                                    <button
                                        type="button"
                                        onClick={() => setCampaignViewMode("current")}
                                        className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                                            campaignViewMode === "current"
                                                ? "bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white shadow-sm"
                                                : "text-[#4b4268] hover:text-[#430f7a]"
                                        }`}
                                    >
                                        Current Campaign
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setCampaignViewMode("all");
                                            fetchAndSyncCampaigns(providerEmail || profile.email, profile.name);
                                        }}
                                        className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                                            campaignViewMode === "all"
                                                ? "bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white shadow-sm"
                                                : "text-[#4b4268] hover:text-[#430f7a]"
                                        }`}
                                    >
                                        All Campaigns ({campaignsList.length})
                                    </button>
                                </div>
                            </div>

                            {campaignViewMode === "current" ? (
                                <div className="space-y-5">
                                    {campaignsList.length > 0 && (
                                        <div className={`${AZ_CARD} p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-l-4 border-l-[#00b070]`}>
                                            <div className="space-y-1 min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="inline-flex items-center gap-1 bg-[#e2f7ee] text-[#008f5a] border border-[#00b070]/25 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-[#00b070]" />
                                                        Current Active Campaign
                                                    </span>
                                                    {campaignsList[0].country && (
                                                        <span className="text-[11px] font-bold text-[#430f7a] bg-[#f7f2fe] px-2.5 py-0.5 rounded-full border border-[#dccaf7]">
                                                            {campaignsList[0].country}
                                                        </span>
                                                    )}
                                                </div>
                                                <h3 className="text-sm sm:text-base font-extrabold text-[#1b1233] truncate">{campaignsList[0].title}</h3>
                                                <p className="text-xs text-[#675f80] font-medium">
                                                    {campaignsList[0].salary || "Competitive Salary"} · {campaignsList[0].type || "Full-time"}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2 shrink-0">
                                                <a
                                                    href="/jobs"
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className={`${AZ_BTN_OUTLINE} px-4 py-2 text-xs inline-flex items-center gap-1.5`}
                                                >
                                                    <span>View Live</span>
                                                    <ExternalLink className="w-3.5 h-3.5" />
                                                </a>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setCampaignViewMode("all");
                                                        fetchAndSyncCampaigns(providerEmail || profile.email, profile.name);
                                                    }}
                                                    className={`${AZ_BTN_PRIMARY} px-4 py-2 text-xs`}
                                                >
                                                    All Campaigns ({campaignsList.length})
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                    <Suspense fallback={<TabLoadingFallback />}>
                                        <WorkPermitOrderForm
                                            isEmbedded={true}
                                            onCancel={() => setActiveTab("overview")}
                                            onPublished={(job) => {
                                                setCampaignsList((prev) => [job, ...prev.filter((p: any) => String(p.id) !== String(job.id))]);
                                            }}
                                        />
                                    </Suspense>
                                </div>
                            ) : (
                                <div className={`${AZ_CARD} p-6 space-y-6`}>
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f7f2fe] pb-4">
                                        <div>
                                            <h2 className="text-xl font-extrabold text-[#1b1233] tracking-tight">All Campaigns ({campaignsList.length})</h2>
                                            <p className="text-xs font-medium text-[#675f80]">All active &amp; published work permit and recruitment campaigns on AbroadZen</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setCampaignViewMode("current")}
                                            className={`${AZ_BTN_PRIMARY} px-5 py-2.5 text-xs flex items-center gap-1.5 self-start sm:self-auto`}
                                        >
                                            <Plus className="w-4 h-4" /> Launch New Campaign
                                        </button>
                                    </div>

                                    {campaignsList.length > 0 ? (
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                            {campaignsList.map((camp: any) => {
                                                const flagCode = resolveFlagCode(camp.country || camp.location || "");
                                                return (
                                                    <div key={camp.id} className={`${AZ_CARD_HOVER} p-5 flex flex-col justify-between gap-4`}>
                                                        <div className="space-y-3">
                                                            <div className="flex items-center justify-between gap-2">
                                                                <span className="inline-flex items-center gap-1.5 bg-[#f7f2fe] text-[#430f7a] border border-[#dccaf7] text-[11px] font-extrabold px-2.5 py-1 rounded-full">
                                                                    {flagCode && (
                                                                        <img src={`https://flagcdn.com/w40/${flagCode}.png`} alt={camp.country} className="w-4 h-3 object-cover rounded-[2px]" />
                                                                    )}
                                                                    <span>{camp.country || camp.location || "Global"}</span>
                                                                </span>
                                                                <span className="inline-flex items-center gap-1 bg-[#e2f7ee] text-[#008f5a] border border-[#00b070]/25 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full">
                                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#00b070]" />
                                                                    Live
                                                                </span>
                                                            </div>
                                                            <div>
                                                                <h3 className="text-sm font-extrabold text-[#1b1233] line-clamp-2">{camp.title}</h3>
                                                                <p className="text-xs font-bold text-[#008f5a] mt-1">{camp.salary || "Salary Negotiable"}</p>
                                                            </div>
                                                            {camp.desc && (
                                                                <p className="text-xs text-[#675f80] line-clamp-2 font-medium">{camp.desc}</p>
                                                            )}
                                                        </div>
                                                        <div className="pt-3 border-t border-[#f7f2fe] flex items-center justify-between text-xs">
                                                            <span className="font-bold text-[#675f80]">{camp.type || "Full-time"}</span>
                                                            <a
                                                                href="/jobs"
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="inline-flex items-center gap-1 text-[#581db5] font-bold hover:underline"
                                                            >
                                                                <span>View on /jobs</span>
                                                                <ExternalLink className="w-3.5 h-3.5" />
                                                            </a>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <div className="p-12 text-center border border-[#dccaf7]/70 rounded-2xl bg-[#f7f2fe]/35 space-y-3">
                                            <Megaphone className="w-10 h-10 text-[#9a6bdc] mx-auto" />
                                            <h3 className="text-base font-extrabold text-[#1b1233]">No Campaigns Published Yet</h3>
                                            <p className="text-xs text-[#675f80] font-medium max-w-md mx-auto">
                                                Launch your first overseas work permit or recruitment campaign and manage candidates cleanly with milestone escrow.
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() => setCampaignViewMode("current")}
                                                className={`${AZ_BTN_PRIMARY} px-5 py-2.5 text-xs inline-flex items-center gap-1.5`}
                                            >
                                                <Plus className="w-4 h-4" /> Create Current Campaign
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === "profile" && (
                        <div className="space-y-6">
                            {/* Header Bar */}
                            <div className={`${AZ_CARD} p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
                                <div>
                                    <h2 className="text-xl font-extrabold text-[#1b1233] tracking-tight">Profile &amp; Business Details</h2>
                                    <p className="text-xs font-medium text-[#675f80] mt-0.5">Review and manage your registered agency profile, contact information, office address, and service categories</p>
                                </div>
                                <button 
                                    onClick={() => setIsEditingProfile(true)} 
                                    className={`${AZ_BTN_PRIMARY} px-5 py-2.5 text-xs flex items-center gap-2 shrink-0`}
                                >
                                    <Edit2 className="w-3.5 h-3.5" /> 
                                    <span>Edit Profile &amp; Business</span>
                                </button>
                            </div>

                            {/* Main Agency Profile Card */}
                            <div className={`${AZ_CARD} p-6 space-y-5`}>
                                <div className="flex flex-col sm:flex-row gap-5 items-start">
                                    {profile.image && !profile.image.includes("unsplash.com") ? (
                                        <img src={profile.image} alt={profile.name} className="w-20 h-20 rounded-2xl object-cover border-2 border-[#dccaf7] shadow-sm shrink-0" />
                                    ) : (
                                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#430f7a] via-[#581db5] to-[#6c22c3] text-white text-3xl font-black flex items-center justify-center border-2 border-[#dccaf7] shadow-sm shrink-0">
                                            {(profile.name || "E").charAt(0).toUpperCase()}
                                        </div>
                                    )}
                                    <div className="space-y-2 flex-1">
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <h3 className="text-lg sm:text-xl font-black text-[#1b1233]">{profile.name}</h3>
                                            <span className="bg-[#e2f7ee] text-[#008f5a] text-xs font-extrabold px-2.5 py-0.5 rounded-full border border-[#00b070]/25">✔ Verified Agency</span>
                                            {profile.serviceCategory && (
                                                <span className="bg-[#eee3fc] text-[#430f7a] text-xs font-bold px-2.5 py-0.5 rounded-full border border-[#dccaf7] capitalize">
                                                    {profile.serviceCategory.replace(/_/g, " ")}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs font-bold text-[#581db5]">{profile.role} • {profile.cityName || profile.city}</p>
                                        <p className="text-xs text-[#675f80] leading-relaxed font-medium pt-1">
                                            {profile.bio || "Licensed immigration & visa consultant helping clients with study, work, and migration visas."}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Official Contact & Business Details Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {/* Contact Details */}
                                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
                                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                        <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                            <Phone className="w-3.5 h-3.5 text-[#00a896]" /> Contact & Communication
                                        </h4>
                                        <button onClick={() => setIsEditingProfile(true)} className="text-[11px] font-bold text-[#00a896] hover:underline">Edit</button>
                                    </div>

                                    <div className="space-y-3 text-xs">
                                        <div className="flex items-center justify-between py-1.5 border-b border-slate-50">
                                            <span className="text-slate-500 font-semibold">Contact / WhatsApp:</span>
                                            <span className="font-bold text-slate-900">{profile.phone || formPhone || "Not Specified"}</span>
                                        </div>
                                        <div className="flex items-center justify-between py-1.5 border-b border-slate-50">
                                            <span className="text-slate-500 font-semibold">Business Email:</span>
                                            <span className="font-bold text-slate-900">{profile.email || providerEmail || "Not Specified"}</span>
                                        </div>
                                        <div className="flex items-center justify-between py-1.5 border-b border-slate-50">
                                            <span className="text-slate-500 font-semibold">Government Reg / License:</span>
                                            <span className="font-bold text-slate-900">{profile.govReg || formGovReg || "Not Specified"}</span>
                                        </div>
                                        <div className="flex items-center justify-between py-1.5">
                                            <span className="text-slate-500 font-semibold">Website / Portfolio:</span>
                                            {profile.portfolio || formPortfolio ? (
                                                <a 
                                                    href={profile.portfolio || formPortfolio} 
                                                    target="_blank" 
                                                    rel="noreferrer" 
                                                    className="font-bold text-blue-600 hover:underline flex items-center gap-1 max-w-[200px] truncate"
                                                >
                                                    {profile.portfolio || formPortfolio} <ExternalLink className="w-3 h-3 shrink-0" />
                                                </a>
                                            ) : (
                                                <span className="font-bold text-slate-400">Not Specified</span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Office Address */}
                                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
                                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                        <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                            <MapPin className="w-3.5 h-3.5 text-[#00a896]" /> Office / Practice Location
                                        </h4>
                                        <button onClick={() => setIsEditingProfile(true)} className="text-[11px] font-bold text-[#00a896] hover:underline">Edit</button>
                                    </div>

                                    <div className="space-y-3 text-xs">
                                        <div className="py-1.5 border-b border-slate-50">
                                            <span className="text-slate-500 font-semibold block mb-0.5">Full Office Address:</span>
                                            <span className="font-bold text-slate-900 block leading-snug">{profile.officeAddress || "Location Not Specified"}</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-3 py-1.5 border-b border-slate-50">
                                            <div>
                                                <span className="text-slate-500 font-semibold block mb-0.5">Area / Street:</span>
                                                <span className="font-bold text-slate-900 block">{profile.area || formArea || "Not Specified"}</span>
                                            </div>
                                            <div>
                                                <span className="text-slate-500 font-semibold block mb-0.5">City / District:</span>
                                                <span className="font-bold text-slate-900 block">{profile.cityName || formCityName || profile.city || "Not Specified"}</span>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-3 gap-2 py-1.5">
                                            <div>
                                                <span className="text-slate-500 font-semibold block mb-0.5">State:</span>
                                                <span className="font-bold text-slate-900 block">{profile.state || formState || "Not Specified"}</span>
                                            </div>
                                            <div>
                                                <span className="text-slate-500 font-semibold block mb-0.5">Country:</span>
                                                <span className="font-bold text-slate-900 block">{profile.country || formCountry || "India"}</span>
                                            </div>
                                            <div>
                                                <span className="text-slate-500 font-semibold block mb-0.5">ZIP Code:</span>
                                                <span className="font-bold text-slate-900 block">{profile.zip || formZip || "Not Specified"}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Specializations & Global Coverage */}
                            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-5">
                                <div>
                                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2.5 flex items-center gap-2">
                                        <Briefcase className="w-3.5 h-3.5 text-[#00a896]" /> Field of Expertise & Services
                                    </h4>
                                    {profile.tags && profile.tags.length > 0 ? (
                                        <div className="flex flex-wrap gap-2">
                                            {profile.tags.map((tag: string, idx: number) => (
                                                <span key={idx} className="bg-slate-900 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-xs">
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-xs font-bold text-slate-700 bg-slate-50 p-3 rounded-xl">
                                            {profile.specializations || "No specific tags added yet."}
                                        </p>
                                    )}
                                </div>

                                <div className="border-t border-slate-100 pt-4">
                                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2.5 flex items-center gap-2">
                                        <Globe className="w-3.5 h-3.5 text-[#00a896]" /> Countries Covered
                                    </h4>
                                    {profile.countries ? (
                                        <div className="flex flex-wrap gap-2">
                                            {profile.countries.split(",").map((c: string) => c.trim()).filter(Boolean).map((ctry: string, idx: number) => (
                                                <span key={idx} className="bg-teal-50 text-[#00a896] text-xs font-extrabold px-3 py-1.5 rounded-xl border border-teal-200">
                                                    {ctry}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-xs text-slate-400 font-semibold bg-slate-50 p-3 rounded-xl">
                                            Worldwide / All Countries
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Bottom Helper / Update Callout */}
                            <div className="relative overflow-hidden bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] rounded-[24px] p-6 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[0_16px_40px_-14px_rgba(67,15,122,0.5)]">
                                <div>
                                    <h4 className="text-sm font-extrabold">Need to update your agency details or add licenses?</h4>
                                    <p className="text-xs text-white/80 mt-1">All changes made to your business profile sync instantly across client inquiries and directories.</p>
                                </div>
                                <button 
                                    onClick={() => setIsEditingProfile(true)}
                                    className="bg-white hover:bg-[#f7f2fe] text-[#430f7a] px-6 py-2.5 rounded-full text-xs font-extrabold shrink-0 shadow-sm transition-all cursor-pointer"
                                >
                                    Update Details Now
                                </button>
                            </div>
                        </div>
                    )}

                    {/* 3. TAB: LEADS */}
                    {activeTab === "leads" && (
                        <div className={`${AZ_CARD} p-6 space-y-6`}>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f7f2fe] pb-4">
                                <div>
                                    <h2 className="text-xl font-extrabold text-[#1b1233] tracking-tight">Client Leads Manager ({leadsList.length} Active Leads)</h2>
                                    <p className="text-xs font-medium text-[#675f80]">Track and convert prospective visa applicants &amp; consultation leads</p>
                                </div>
                                <button onClick={() => setIsAddingLead(true)} className={`${AZ_BTN_PRIMARY} px-5 py-2.5 text-xs inline-flex items-center gap-1.5 self-start sm:self-auto`}>
                                    <Plus className="w-4 h-4" /> Add New Lead
                                </button>
                            </div>

                            {leadsList.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead>
                                            <tr className="bg-[#f7f2fe]/80 border-b border-[#dccaf7]/70 text-[#430f7a] uppercase font-extrabold">
                                                <th className="p-3 rounded-tl-xl">Client Name</th>
                                                <th className="p-3">Visa Type</th>
                                                <th className="p-3">Destination</th>
                                                <th className="p-3">Contact</th>
                                                <th className="p-3">Status</th>
                                                <th className="p-3 text-right rounded-tr-xl">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#f7f2fe]">
                                            {leadsList.map((lead) => (
                                                <tr key={lead.id} className="hover:bg-[#f7f2fe]/40 font-semibold transition-colors">
                                                    <td className="p-3 font-extrabold text-[#1b1233]">{lead.name}</td>
                                                    <td className="p-3 text-[#4b4268]">{lead.visa}</td>
                                                    <td className="p-3 text-[#1b1233] font-bold">{lead.country}</td>
                                                    <td className="p-3 text-[#675f80]">{lead.phone}</td>
                                                    <td className="p-3">
                                                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                                                            lead.status === "Requirements Pending" || lead.status === "New"
                                                                ? "bg-amber-50 text-amber-800 border border-amber-200"
                                                                : lead.status === "Awaiting User Approval" || lead.status === "Contacted"
                                                                ? "bg-[#eee3fc] text-[#430f7a]"
                                                                : lead.status === "Changes Requested"
                                                                ? "bg-rose-50 text-rose-700 border border-rose-200"
                                                                : "bg-[#e2f7ee] text-[#008f5a]"
                                                        }`}>
                                                            {lead.status}
                                                        </span>
                                                    </td>
                                                    <td className="p-3 text-right space-x-2">
                                                        {String(lead.id).startsWith("db-l-") && (
                                                            <button
                                                                onClick={() => openBookingWorkspace(parseInt(String(lead.id).replace("db-l-", ""), 10))}
                                                                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                                                                    lead.caseStatus === "provider_requirements_pending" || lead.caseStatus === "changes_requested"
                                                                        ? "bg-[#ff9877] text-[#1b1233] hover:opacity-90"
                                                                        : "bg-[#eee3fc] hover:bg-[#dccaf7] text-[#430f7a]"
                                                                }`}
                                                            >
                                                                {lead.caseStatus === "provider_requirements_pending" || lead.caseStatus === "changes_requested"
                                                                    ? "Submit Requirements"
                                                                    : "Case Workspace"}
                                                            </button>
                                                        )}
                                                        <button onClick={() => { setActiveChatClient(lead.name); setActiveTab("messages"); }} className="bg-[#430f7a] hover:bg-[#581db5] text-white px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer">
                                                            Chat
                                                        </button>
                                                        <button onClick={() => handleDeleteLead(lead.id)} className="text-rose-600 hover:underline text-xs cursor-pointer">
                                                            Delete
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="p-12 text-center border border-[#dccaf7]/70 rounded-2xl bg-[#f7f2fe]/35 space-y-3">
                                    <Users className="w-10 h-10 text-[#9a6bdc] mx-auto" />
                                    <h3 className="text-base font-extrabold text-[#1b1233]">No Client Leads Found</h3>
                                    <p className="text-xs text-[#675f80] font-medium max-w-md mx-auto">Add your client leads to start tracking consultation requests and visa application stages.</p>
                                    <button onClick={() => setIsAddingLead(true)} className={`${AZ_BTN_PRIMARY} px-5 py-2.5 text-xs`}>
                                        + Add New Lead
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* 4. TAB: ENQUIRIES */}
                    {activeTab === "enquiries" && (
                        <div className={`${AZ_CARD} p-6 space-y-6`}>
                            <div className="flex items-center justify-between border-b border-[#f7f2fe] pb-4">
                                <div>
                                    <h2 className="text-xl font-extrabold text-[#1b1233] tracking-tight">Client Enquiries ({enquiriesList.length})</h2>
                                    <p className="text-xs font-medium text-[#675f80]">Incoming inquiries submitted from your Abroad Zen listing</p>
                                </div>
                            </div>

                            {enquiriesList.length > 0 ? (
                                <div className="grid grid-cols-1 gap-4">
                                    {enquiriesList.map((enq, i) => (
                                        <div key={i} className="p-4 bg-[#f7f2fe]/45 border border-[#dccaf7]/70 rounded-2xl space-y-2">
                                            <div className="flex items-center justify-between gap-2 flex-wrap">
                                                <span className="font-extrabold text-sm text-[#1b1233]">{enq.name}</span>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    {enq.caseStatus === "provider_requirements_pending" && (
                                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200">
                                                            Requirements Pending
                                                        </span>
                                                    )}
                                                    {enq.caseStatus === "awaiting_user_approval" && (
                                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#eee3fc] text-[#581db5]">
                                                            Awaiting Approval
                                                        </span>
                                                    )}
                                                    {enq.caseStatus === "in_progress" && (
                                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#e2f7ee] text-[#008f5a]">
                                                            Active
                                                        </span>
                                                    )}
                                                    <span className="text-xs font-medium text-[#675f80]">{enq.time || enq.date}</span>
                                                    {String(enq.id || "").startsWith("db-b-") && (
                                                        <button
                                                            type="button"
                                                            onClick={() => openBookingWorkspace(parseInt(String(enq.id).replace("db-b-", ""), 10))}
                                                            className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                                                                enq.caseStatus === "provider_requirements_pending" || enq.caseStatus === "changes_requested"
                                                                    ? "bg-[#ff9877] text-[#1b1233]"
                                                                    : "bg-[#430f7a] hover:bg-[#581db5] text-white"
                                                            }`}
                                                        >
                                                            {enq.caseStatus === "provider_requirements_pending" || enq.caseStatus === "changes_requested"
                                                                ? "Submit Requirements →"
                                                                : "Open Case Workspace →"}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                            <p className="text-xs font-medium text-[#4b4268]">{enq.text || enq.message}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-12 text-center border border-[#dccaf7]/70 rounded-2xl bg-[#f7f2fe]/35 space-y-3">
                                    <MessageSquare className="w-10 h-10 text-[#9a6bdc] mx-auto" />
                                    <h3 className="text-base font-extrabold text-[#1b1233]">No Client Enquiries Yet</h3>
                                    <p className="text-xs text-[#675f80] font-medium max-w-md mx-auto">When prospective clients send inquiries from your Abroad Zen listing, they will appear here in real-time.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* 5. TAB: MY SERVICES */}
                    {activeTab === "services" && (
                        <div className="space-y-5">
                            <div className={`${AZ_CARD} p-6 space-y-6`}>
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f7f2fe] pb-4">
                                    <div>
                                        <h2 className="text-xl font-extrabold text-[#1b1233] tracking-tight">Consultation Pricing &amp; Budget Ranges</h2>
                                        <p className="text-xs font-medium text-[#675f80]">Decide your consultation fee and client budget tiers shown on your public profile</p>
                                    </div>
                                    <button
                                        type="button"
                                        disabled={isSavingPricing}
                                        onClick={handleSaveConsultationPricing}
                                        className={`${AZ_BTN_PRIMARY} px-5 py-2.5 text-xs self-start sm:self-auto flex items-center gap-1.5`}
                                    >
                                        <Save className="w-3.5 h-3.5" />
                                        <span>{isSavingPricing ? "Saving..." : "Save Rates Live"}</span>
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    {/* Consultation Fee */}
                                    <div className="p-4 rounded-2xl bg-[#faf8ff] border border-[#dccaf7]/80 space-y-3">
                                        <label className="block text-xs font-extrabold uppercase tracking-wider text-[#430f7a]">
                                            Your 1-on-1 Consultation Fee
                                        </label>
                                        <div className="flex gap-2.5">
                                            <select
                                                value={consultationCurrency}
                                                onChange={(e) => setConsultationCurrency(e.target.value)}
                                                className="px-3 py-2.5 rounded-xl bg-white border border-[#dccaf7] text-xs font-bold text-[#1b1233] outline-none focus:border-[#581db5]"
                                            >
                                                {SUPPORTED_CURRENCIES.map(c => (
                                                    <option key={c.code} value={c.code}>{c.label}</option>
                                                ))}
                                            </select>
                                            <input
                                                type="number"
                                                min="0"
                                                step="1"
                                                value={consultationFeeInput}
                                                onChange={(e) => setConsultationFeeInput(e.target.value)}
                                                placeholder="e.g. 50"
                                                className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-white border border-[#dccaf7] text-sm font-extrabold text-[#1b1233] outline-none focus:border-[#581db5]"
                                            />
                                        </div>
                                        <p className="text-[11px] text-[#675f80] font-medium leading-relaxed">
                                            Client preview:{" "}
                                            <strong className="text-[#430f7a]">
                                                {Number(consultationFeeInput) > 0
                                                    ? `${formatConsultationPrice(Number(consultationFeeInput), consultationCurrency)} + €2 booking fee`
                                                    : "Free Consultation + €2 booking fee"}
                                            </strong>{" "}
                                            {isPremiumConsultant
                                                ? "(€2 fee waived — you are a Premium Consultant)"
                                                : "(€2 fee is free for Premium Members & Premium Consultants)"}
                                        </p>
                                    </div>

                                    {/* Budget Ranges Decided by Consultant */}
                                    <div className="p-4 rounded-2xl bg-[#faf8ff] border border-[#dccaf7]/80 space-y-3">
                                        <label className="block text-xs font-extrabold uppercase tracking-wider text-[#430f7a]">
                                            Client Budget Ranges (Quote Dropdown)
                                        </label>
                                        <div className="flex flex-wrap gap-1.5">
                                            {budgetRangesList.map((range, idx) => (
                                                <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#dccaf7] text-xs font-bold text-[#1b1233]">
                                                    <span>{range}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => setBudgetRangesList(prev => prev.filter((_, i) => i !== idx))}
                                                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                                                        aria-label="Remove budget range"
                                                    >
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                </span>
                                            ))}
                                        </div>
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={newBudgetRangeInput}
                                                onChange={(e) => setNewBudgetRangeInput(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter") {
                                                        e.preventDefault();
                                                        if (newBudgetRangeInput.trim()) {
                                                            setBudgetRangesList(prev => [...prev, newBudgetRangeInput.trim()]);
                                                            setNewBudgetRangeInput("");
                                                        }
                                                    }
                                                }}
                                                placeholder="e.g. €500 - €1,500"
                                                className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white border border-[#dccaf7] text-xs font-semibold text-[#1b1233] outline-none focus:border-[#581db5]"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (newBudgetRangeInput.trim()) {
                                                        setBudgetRangesList(prev => [...prev, newBudgetRangeInput.trim()]);
                                                        setNewBudgetRangeInput("");
                                                    }
                                                }}
                                                className={`${AZ_BTN_OUTLINE} px-4 py-2 text-xs shrink-0`}
                                            >
                                                + Add
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className={`${AZ_CARD} p-6 space-y-4`}>
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f7f2fe] pb-4">
                                    <div>
                                        <h3 className="text-lg font-extrabold text-[#1b1233] tracking-tight">Service Packages &amp; Escrow Rates</h3>
                                        <p className="text-xs font-medium text-[#675f80]">Standard milestone service offerings on your profile</p>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    {servicesList.map(s => (
                                        <div key={s.id} className="flex items-center justify-between p-4 bg-[#f7f2fe]/45 rounded-2xl border border-[#dccaf7]/70">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-3 h-3 rounded-full ${s.active ? "bg-[#00b070]" : "bg-slate-300"}`} />
                                                <span className="text-xs font-bold text-[#1b1233]">{s.name}</span>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className="font-black text-sm text-[#1b1233]">{s.price}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 6. TAB: POST CLASSIFIED AD / OFFERS */}
                    {activeTab === "classifieds" && (
                        <div className="space-y-5">
                            <div className={`${AZ_CARD} px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
                                <div className="flex items-center gap-2.5">
                                    <LayoutGrid className="w-4 h-4 text-[#581db5]" />
                                    <span className="text-sm font-extrabold text-[#1b1233]">Classifieds Workspace</span>
                                    <span className="text-[11px] font-extrabold text-[#008f5a] bg-[#e2f7ee] border border-[#00b070]/25 px-2.5 py-0.5 rounded-full">
                                        {classifiedsList.length} Saved
                                    </span>
                                </div>
                                <div className="inline-flex items-center bg-[#f7f2fe] p-1 rounded-full border border-[#dccaf7]/80 self-start sm:self-auto">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingAd(null);
                                            setClassifiedsViewMode("list");
                                        }}
                                        className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                                            classifiedsViewMode === "list"
                                                ? "bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white shadow-sm"
                                                : "text-[#4b4268] hover:text-[#430f7a]"
                                        }`}
                                    >
                                        My Posted Ads ({classifiedsList.length})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingAd(null);
                                            setClassifiedsViewMode("form");
                                        }}
                                        className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                                            classifiedsViewMode === "form"
                                                ? "bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white shadow-sm"
                                                : "text-[#4b4268] hover:text-[#430f7a]"
                                        }`}
                                    >
                                        {editingAd ? "Editing Ad" : "+ Post New Ad"}
                                    </button>
                                </div>
                            </div>

                            {classifiedsViewMode === "form" ? (
                                <Suspense fallback={<TabLoadingFallback />}>
                                    <PostClassifiedAdForm
                                        key={editingAd?.id || "new"}
                                        initialData={editingAd}
                                        expertEmail={providerEmail || profile.email}
                                        expertName={profile.name}
                                        onBack={() => {
                                            setEditingAd(null);
                                            setClassifiedsViewMode("list");
                                        }}
                                        onAdCreated={(newAd) => {
                                            const wasEditingId = editingAd?.id ? String(editingAd.id) : "";
                                            const normalized = normalizeClassifiedAd(newAd);
                                            setClassifiedsList(prev => {
                                                const updated = [
                                                    normalized,
                                                    ...prev.filter(p => String(p.id) !== String(normalized.id) && (!wasEditingId || String(p.id) !== wasEditingId))
                                                ];
                                                try { localStorage.setItem("expert_activeAds", JSON.stringify(updated)); } catch {}
                                                return updated;
                                            });
                                            setEditingAd(null);
                                            setClassifiedsViewMode("list");
                                            fetchAndSyncExpertAds(providerEmail || profile.email);
                                            triggerToast(wasEditingId ? "Classified Ad updated & saved!" : "Classified Ad published & saved in your dashboard!");
                                        }}
                                    />
                                </Suspense>
                            ) : (
                                <div className={`${AZ_CARD} p-6 space-y-6`}>
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f7f2fe] pb-4">
                                        <div>
                                            <h2 className="text-xl font-extrabold text-[#1b1233] tracking-tight">My Active Classifieds &amp; Offers ({classifiedsList.length})</h2>
                                            <p className="text-xs font-medium text-[#675f80]">Saved listings from your account — synced live with AbroadZen</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => { setEditingAd(null); setClassifiedsViewMode("form"); }}
                                            className={`${AZ_BTN_PRIMARY} px-5 py-2.5 text-xs flex items-center gap-1.5 self-start sm:self-auto`}
                                        >
                                            <Plus className="w-4 h-4" /> Post New Classified Ad
                                        </button>
                                    </div>

                                    {classifiedsList.length > 0 ? (
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                            {classifiedsList.map(renderClassifiedCard)}
                                        </div>
                                    ) : (
                                        <div className="p-12 text-center border border-[#dccaf7]/70 rounded-2xl bg-[#f7f2fe]/35 space-y-3">
                                            <LayoutGrid className="w-10 h-10 text-[#9a6bdc] mx-auto" />
                                            <h3 className="text-base font-extrabold text-[#1b1233]">No Active Classified Ads</h3>
                                            <p className="text-xs text-[#675f80] font-medium max-w-md mx-auto">Create and publish study visa, job permit, tour, or consultancy listings to attract clients on Abroad Zen.</p>
                                            <button
                                                type="button"
                                                onClick={() => { setEditingAd(null); setClassifiedsViewMode("form"); }}
                                                className={`${AZ_BTN_PRIMARY} px-5 py-2.5 text-xs`}
                                            >
                                                + Post New Classified Ad
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* 7. TAB: REVIEWS & RATINGS */}
                    {activeTab === "reviews" && (
                        <div className={`${AZ_CARD} p-6 space-y-6`}>
                            <div className="flex items-center justify-between border-b border-[#f7f2fe] pb-4">
                                <div>
                                    <h2 className="text-xl font-extrabold text-[#1b1233] tracking-tight">Reviews &amp; Ratings</h2>
                                    <p className="text-xs font-medium text-[#675f80]">Client feedback from completed consultations</p>
                                </div>
                            </div>

                            {reviewsList.length > 0 ? (
                                <div className="space-y-4">
                                    {reviewsList.map((r, i) => (
                                        <div key={i} className="p-4 bg-[#f7f2fe]/45 rounded-2xl border border-[#dccaf7]/70 space-y-1.5">
                                            <div className="flex items-center justify-between">
                                                <span className="font-extrabold text-sm text-[#1b1233]">{r.name}</span>
                                                <span className="text-xs text-[#675f80] font-semibold">{r.date}</span>
                                            </div>
                                            <div className="flex items-center gap-1 text-amber-400">
                                                {"★".repeat(r.rating)}
                                            </div>
                                            <p className="text-xs text-[#4b4268] font-medium">{r.text}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-12 text-center border border-[#dccaf7]/70 rounded-2xl bg-[#f7f2fe]/35 space-y-3">
                                    <Star className="w-10 h-10 text-amber-400 mx-auto" />
                                    <h3 className="text-base font-extrabold text-[#1b1233]">No Client Reviews Yet</h3>
                                    <p className="text-xs text-[#675f80] font-medium max-w-md mx-auto">When clients complete consultation sessions and leave ratings, their reviews will appear here.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* 8. TAB: PROMOTIONS */}
                    {activeTab === "promotions" && (
                        <div className={`${AZ_CARD} p-6 space-y-6`}>
                            <div className="flex items-center justify-between border-b border-[#f7f2fe] pb-4">
                                <div>
                                    <h2 className="text-xl font-extrabold text-[#1b1233] tracking-tight">Promotions &amp; Home Page Boost</h2>
                                    <p className="text-xs font-medium text-[#675f80]">Boost your agency listing to the top position on Abroad Zen homepage</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                <div className="p-6 bg-[#f1fbf6] border border-[#00b070]/25 rounded-[24px] space-y-3 text-center">
                                    <Megaphone className="w-8 h-8 text-[#008f5a] mx-auto" />
                                    <h3 className="font-extrabold text-sm text-[#1b1233]">Featured Home Page Spot</h3>
                                    <p className="text-xs text-[#675f80]">Get 10x higher visibility on top search results</p>
                                    <button onClick={() => triggerToast("Activated Featured Spot!")} className={`${AZ_BTN_PRIMARY} w-full py-2.5 text-xs`}>
                                        Activate (₹1,999/mo)
                                    </button>
                                </div>

                                <div className="p-6 bg-amber-50/70 border border-amber-200/80 rounded-[24px] space-y-3 text-center">
                                    <Sparkles className="w-8 h-8 text-amber-600 mx-auto" />
                                    <h3 className="font-extrabold text-sm text-[#1b1233]">Top Verified Badge</h3>
                                    <p className="text-xs text-[#675f80]">Show priority gold verified trust badge to clients</p>
                                    <button onClick={() => triggerToast("Activated Top Badge!")} className="w-full bg-amber-500 hover:bg-amber-600 text-white py-2.5 rounded-full text-xs font-bold transition-colors cursor-pointer">
                                        Activate (₹999/mo)
                                    </button>
                                </div>

                                <div className="p-6 bg-[#f7f2fe] border border-[#dccaf7] rounded-[24px] space-y-3 text-center">
                                    <TrendingUp className="w-8 h-8 text-[#581db5] mx-auto" />
                                    <h3 className="font-extrabold text-sm text-[#1b1233]">Banner Spotlight</h3>
                                    <p className="text-xs text-[#675f80]">Display full hero banner ad across destination pages</p>
                                    <button onClick={() => triggerToast("Activated Banner Spotlight!")} className={`${AZ_BTN_PRIMARY} w-full py-2.5 text-xs`}>
                                        Activate (₹3,499/mo)
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 9. TAB: ANALYTICS */}
                    {activeTab === "analytics" && (
                        <div className={`${AZ_CARD} p-6 space-y-6`}>
                            <div className="flex items-center justify-between border-b border-[#f7f2fe] pb-4">
                                <div>
                                    <h2 className="text-xl font-extrabold text-[#1b1233] tracking-tight">Performance Analytics</h2>
                                    <p className="text-xs font-medium text-[#675f80]">Track monthly views, inquiry growth, and conversion rates</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                                <div className="p-5 bg-[#f7f2fe]/60 rounded-2xl border border-[#dccaf7]/70">
                                    <span className="text-xs text-[#675f80] font-bold block">Total Profile Views</span>
                                    <span className="text-2xl font-black text-[#1b1233] block mt-1 tabular-nums">{profileViewsCount}</span>
                                </div>
                                <div className="p-5 bg-[#f1fbf6] rounded-2xl border border-[#00b070]/25">
                                    <span className="text-xs text-[#675f80] font-bold block">Lead Conversion Rate</span>
                                    <span className="text-2xl font-black text-[#008f5a] block mt-1 tabular-nums">
                                        {leadsList.length > 0 && Number(profileViewsCount) > 0
                                            ? `${((leadsList.length / Number(profileViewsCount)) * 100).toFixed(1)}%`
                                            : "0.0%"}
                                    </span>
                                </div>
                                <div className="p-5 bg-[#f7f2fe]/60 rounded-2xl border border-[#dccaf7]/70">
                                    <span className="text-xs text-[#675f80] font-bold block">Escrow Earnings</span>
                                    <span className="text-2xl font-black text-[#1b1233] block mt-1 tabular-nums">₹0</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 10. TAB: DISPUTES */}
                    {activeTab === "disputes" && (
                        <div className={`${AZ_CARD} p-6 space-y-6`}>
                            <div className="flex items-center justify-between border-b border-[#f7f2fe] pb-4">
                                <div>
                                    <h2 className="text-xl font-extrabold text-[#1b1233] tracking-tight">Disputes &amp; Escrow Resolution</h2>
                                    <p className="text-xs font-medium text-[#675f80]">Resolve client disputes and milestone escrow holds</p>
                                </div>
                            </div>

                            {disputesList.length > 0 ? (
                                <div className="space-y-3">
                                    {disputesList.map((d, i) => (
                                        <div key={i} className="p-4 bg-[#f7f2fe]/45 border border-[#dccaf7]/70 rounded-2xl space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-black text-[#1b1233]">{d.id}</span>
                                                <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full">{d.status}</span>
                                            </div>
                                            <p className="text-xs font-semibold text-[#4b4268]">Client: {d.client} | Issue: {d.issue}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-12 text-center border border-[#dccaf7]/70 rounded-2xl bg-[#f1fbf6]/60 space-y-3">
                                    <ShieldCheck className="w-10 h-10 text-[#00b070] mx-auto" />
                                    <h3 className="text-base font-extrabold text-[#1b1233]">No Ongoing Disputes</h3>
                                    <p className="text-xs text-[#675f80] font-medium max-w-md mx-auto">All client transactions and escrow milestone payments are in good standing.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* 11. TAB: MESSAGES */}
                    {activeTab === "messages" && (
                        <div className={`${AZ_CARD} p-6 space-y-6`}>
                            <div className="flex items-center justify-between border-b border-[#f7f2fe] pb-4">
                                <div>
                                    <h2 className="text-xl font-extrabold text-[#1b1233] tracking-tight">Messages &amp; Client Chat</h2>
                                    <p className="text-xs font-medium text-[#675f80]">Real-time messaging with client leads</p>
                                </div>
                            </div>

                            {Object.keys(chatMessages).length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 h-[420px]">
                                    <div className="md:col-span-4 border-r border-[#f7f2fe] pr-3 space-y-2 overflow-y-auto">
                                        {Object.keys(chatMessages).map(clientName => (
                                            <button
                                                key={clientName}
                                                onClick={() => setActiveChatClient(clientName)}
                                                className={`w-full text-left p-3 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${activeChatClient === clientName ? "bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white border-[#581db5]" : "bg-[#f7f2fe]/50 border-[#dccaf7]/70 text-[#1b1233] hover:bg-[#f7f2fe]"}`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span>{clientName}</span>
                                                    <span className={`text-[10px] ${activeChatClient === clientName ? "text-white/80" : "text-[#675f80]"}`}>Active</span>
                                                </div>
                                            </button>
                                        ))}
                                    </div>

                                    <div className="md:col-span-8 flex flex-col justify-between bg-[#f7f2fe]/35 rounded-2xl p-4 border border-[#dccaf7]/70">
                                        <div className="border-b border-[#dccaf7]/60 pb-2 font-black text-xs text-[#1b1233]">
                                            Chatting with {activeChatClient}
                                        </div>

                                        <div className="flex-1 overflow-y-auto py-3 space-y-2.5">
                                            {(chatMessages[activeChatClient] || []).map((msg, i) => (
                                                <div key={i} className={`flex ${msg.sender === "me" ? "justify-end" : "justify-start"}`}>
                                                    <div className={`max-w-[80%] p-3 rounded-2xl text-xs font-medium ${msg.sender === "me" ? "bg-[#430f7a] text-white" : "bg-white border border-[#dccaf7] text-[#1b1233]"}`}>
                                                        <p>{msg.text}</p>
                                                        <span className="text-[9px] opacity-70 block text-right mt-1">{msg.time}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <form onSubmit={handleSendMessage} className="flex gap-2 pt-2">
                                            <input 
                                                type="text" 
                                                value={messageInput} 
                                                onChange={(e) => setMessageInput(e.target.value)} 
                                                placeholder="Type your response message..." 
                                                className="flex-1 px-4 py-2 bg-white border border-[#dccaf7] rounded-full text-xs outline-none focus:border-[#581db5]"
                                            />
                                            <button type="submit" className={`${AZ_BTN_PRIMARY} px-5 py-2 text-xs flex items-center gap-1`}>
                                                <Send className="w-3.5 h-3.5" /> Send
                                            </button>
                                        </form>
                                    </div>
                                </div>
                            ) : (
                                <div className="p-12 text-center border border-[#dccaf7]/70 rounded-2xl bg-[#f7f2fe]/35 space-y-3">
                                    <Bell className="w-10 h-10 text-[#9a6bdc] mx-auto" />
                                    <h3 className="text-base font-extrabold text-[#1b1233]">No Active Conversations Yet</h3>
                                    <p className="text-xs text-[#675f80] font-medium max-w-md mx-auto">When clients contact you or submit inquiries, chat threads will open automatically here.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* 12. TAB: SETTINGS */}
                    {activeTab === "settings" && (
                        <div className={`${AZ_CARD} p-6 space-y-6`}>
                            <div className="flex items-center justify-between border-b border-[#f7f2fe] pb-4">
                                <div>
                                    <h2 className="text-xl font-extrabold text-[#1b1233] tracking-tight">Account &amp; Security Settings</h2>
                                    <p className="text-xs font-medium text-[#675f80]">Update password, notification preferences, and bank details</p>
                                </div>
                            </div>

                            <div className="space-y-4 max-w-lg">
                                <div>
                                    <label className="text-xs font-bold text-[#1b1233] mb-1.5 block">Account Email Address</label>
                                    <input type="email" disabled value={providerEmail || profile.email || "hello@abroadzen.com"} className="w-full px-4 py-2.5 bg-[#f7f2fe]/70 border border-[#dccaf7] rounded-2xl text-xs font-bold text-[#675f80]" />
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-[#1b1233] mb-1.5 block">Change Password</label>
                                    <input type="password" placeholder="Enter new password" className="w-full px-4 py-2.5 border border-[#dccaf7] focus:border-[#581db5] rounded-2xl text-xs font-medium text-[#1b1233] outline-none" />
                                </div>

                                <button onClick={() => triggerToast("Settings saved!")} className={`${AZ_BTN_PRIMARY} px-6 py-2.5 text-xs`}>
                                    Save Settings
                                </button>
                            </div>
                        </div>
                    )}

                    {/* 14. TAB: HELP & SUPPORT */}
                    {activeTab === "help" && (
                        <div className={`${AZ_CARD} p-6 space-y-6`}>
                            <div className="flex items-center justify-between border-b border-[#f7f2fe] pb-4">
                                <div>
                                    <h2 className="text-xl font-extrabold text-[#1b1233] tracking-tight">Help &amp; Support Desk</h2>
                                    <p className="text-xs font-medium text-[#675f80]">Get assistance from Abroad Zen support team &amp; track your queries</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <h3 className="text-sm font-extrabold text-[#1b1233]">Frequently Asked Questions</h3>
                                    <div className="p-4 bg-[#f7f2fe]/55 border border-[#dccaf7]/70 rounded-2xl space-y-1">
                                        <h4 className="text-xs font-bold text-[#1b1233]">How do Escrow payouts work?</h4>
                                        <p className="text-xs text-[#675f80]">Client payments are held safely until milestone consultation is marked complete.</p>
                                    </div>
                                    <div className="p-4 bg-[#f7f2fe]/55 border border-[#dccaf7]/70 rounded-2xl space-y-1">
                                        <h4 className="text-xs font-bold text-[#1b1233]">How to get Verified Badge?</h4>
                                        <p className="text-xs text-[#675f80]">Upload your valid immigration license or government registration document in settings.</p>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <h3 className="text-sm font-extrabold text-[#1b1233]">Contact Support Team</h3>
                                    <form onSubmit={handleSubmitTicket} className="space-y-2.5">
                                        <input 
                                            type="text" 
                                            value={ticketSubject}
                                            onChange={(e) => setTicketSubject(e.target.value)}
                                            placeholder="Subject" 
                                            className="w-full p-3 border border-[#dccaf7] rounded-2xl text-xs font-medium outline-none focus:border-[#581db5]" 
                                            required 
                                        />
                                        <textarea 
                                            rows={3} 
                                            value={ticketQuery}
                                            onChange={(e) => setTicketQuery(e.target.value)}
                                            placeholder="Describe your query..." 
                                            className="w-full p-3 border border-[#dccaf7] rounded-2xl text-xs font-medium outline-none focus:border-[#581db5]" 
                                            required 
                                        />
                                        <button 
                                            type="submit" 
                                            disabled={isSubmittingTicket}
                                            className={`${AZ_BTN_PRIMARY} px-6 py-2.5 text-xs disabled:opacity-50`}
                                        >
                                            {isSubmittingTicket ? "Submitting Ticket..." : "Submit Ticket"}
                                        </button>
                                    </form>
                                </div>
                            </div>

                            {/* Submitted Tickets & Contact Queries List */}
                            <div className="pt-4 border-t border-slate-100 space-y-3">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-extrabold text-slate-900">My Support Tickets & Queries ({supportTickets.length})</h3>
                                </div>

                                {supportTickets.length > 0 ? (
                                    <div className="space-y-2.5">
                                        {supportTickets.map((ticket: any, idx: number) => (
                                            <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-sans">
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="bg-teal-100 text-[#00a896] text-[10px] font-black px-2 py-0.5 rounded-md border border-teal-200">
                                                            #{ticket.id}
                                                        </span>
                                                        <h4 className="text-xs font-extrabold text-slate-900">{ticket.subject}</h4>
                                                    </div>
                                                    <p className="text-xs text-slate-600 font-medium">{ticket.query}</p>
                                                    <span className="text-[10px] text-slate-400 font-semibold block">{ticket.date} · {ticket.email}</span>
                                                </div>
                                                <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-3 py-1 rounded-full border border-amber-200 self-start sm:self-auto shrink-0">
                                                    ● {ticket.status || "Open"}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-6 text-center border border-dashed border-slate-200 rounded-2xl text-xs text-slate-400 font-medium">
                                        No support tickets submitted yet. Submit a query above to track your tickets here.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    </div>
                </main>
            </div>

            {/* Profile Edit Modal */}
            {isEditingProfile && (
                <div data-lenis-prevent="true" className="fixed inset-0 z-[110] flex items-center justify-center p-3 sm:p-4 overflow-y-auto overscroll-contain">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setIsEditingProfile(false)} />
                    <div data-lenis-prevent="true" onWheel={(e) => e.stopPropagation()} className="relative bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-5 sm:p-7 space-y-4 z-10 max-h-[88vh] overflow-y-auto overscroll-contain my-auto" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h3 className="text-base sm:text-lg font-extrabold text-slate-900" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Edit Business & Profile Details</h3>
                            <button onClick={() => setIsEditingProfile(false)} className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSaveProfile} className="space-y-4 text-left">
                            
                            {/* Profile Photo / Business Logo */}
                            <div>
                                <label className="text-xs font-bold text-slate-700 mb-1 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Profile Photo / Business Logo</label>
                                <div className="flex items-center gap-3">
                                    {formImage && !formImage.includes("unsplash.com") ? (
                                        <img src={formImage} alt="Preview" className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0" />
                                    ) : (
                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#430f7a] via-[#581db5] to-[#6c22c3] text-white text-lg font-black flex items-center justify-center border-2 border-[#dccaf7] shrink-0">
                                            {(formName || "E").charAt(0).toUpperCase()}
                                        </div>
                                    )}
                                    <input 
                                        type="file" 
                                        accept="image/*"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                const reader = new FileReader();
                                                reader.onloadend = () => {
                                                    if (typeof reader.result === "string") {
                                                        setFormImage(reader.result);
                                                    }
                                                };
                                                reader.readAsDataURL(file);
                                            }
                                        }}
                                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-medium text-slate-700 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-teal-50 file:text-[#00a896] cursor-pointer" 
                                    />
                                </div>
                            </div>

                            {/* Business Name & Type of Business */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-bold text-slate-700 mb-1 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                                        Business / Consultancy Name *
                                    </label>
                                    <input 
                                        type="text" 
                                        value={formName} 
                                        onChange={(e) => setFormName(e.target.value)}
                                        placeholder="e.g. Apex Global Visa & Immigration"
                                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 outline-none focus:border-[#00a896]" 
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-700 mb-1 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Type of Business *</label>
                                    <select 
                                        value={formRole} 
                                        onChange={(e) => setFormRole(e.target.value)}
                                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 outline-none focus:border-black"
                                        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                                    >
                                        <option value="Immigration Consultant">Immigration Consultant</option>
                                        <option value="Visa Consultant">Visa Consultant</option>
                                        <option value="Registered Consultant">Registered Consultant</option>
                                        <option value="Authorised immigration / visa appeal lawyer">Authorised immigration / visa appeal lawyer</option>
                                        <option value="Freelancer">Freelancer</option>
                                        <option value="Law Firm / Legal Practice">Law Firm / Legal Practice</option>
                                        <option value="Education & Training Institute">Education & Training Institute</option>
                                        <option value="Recruitment & Manpower Agency">Recruitment & Manpower Agency</option>
                                        <option value="Travel & Tour Agency">Travel & Tour Agency</option>
                                    </select>
                                </div>
                            </div>

                            {/* Primary Service Category */}
                            <div>
                                <label className="text-xs font-bold text-slate-700 mb-1 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Primary Service Category *</label>
                                <select 
                                    value={formServiceCategory} 
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setFormServiceCategory(val);
                                        if (val === "work_permit" && !formTagsArray.includes("WORK")) {
                                            setFormTagsArray(prev => [...prev, "WORK"]);
                                        }
                                    }}
                                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 outline-none focus:border-blue-600 bg-white cursor-pointer"
                                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                                >
                                    <option value="work_permit">Work Permit (Employer Job Offers & Work Visas) ⭐</option>
                                    <option value="study_visa">Study Visa & University Admissions</option>
                                    <option value="tourist_visa">Visit / Tourist Visa Assistance</option>
                                    <option value="pr_migration">PR & Permanent Residency</option>
                                    <option value="visa_appeals">Visa Refusals & Appeals</option>
                                </select>
                                <p className="text-[11px] text-slate-400 mt-1 font-normal">
                                    Selecting "Work Permit" activates the Work Permit dashboard & offer publishing tool.
                                </p>
                            </div>

                            {/* Contact / WhatsApp Number */}
                            <div>
                                <label className="text-xs font-bold text-slate-700 mb-1 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Contact / WhatsApp Number *</label>
                                <div className="flex gap-2">
                                    <div className="w-32 shrink-0">
                                        <CountryCodeSelect
                                            value={formPhone.startsWith('+') ? (formPhone.split(' ')[0] || '+91') : '+91'}
                                            onChange={(code) => {
                                                const raw = formPhone.startsWith('+') ? formPhone.replace(/^\+\d+\s*/, '') : formPhone;
                                                setFormPhone(`${code} ${raw}`.trim());
                                            }}
                                            size="sm"
                                        />
                                    </div>
                                    <input 
                                        type="tel" 
                                        required
                                        value={formPhone.startsWith('+') ? formPhone.replace(/^\+\d+\s*/, '') : formPhone} 
                                        onChange={(e) => {
                                            const code = formPhone.startsWith('+') ? (formPhone.split(' ')[0] || '+91') : '+91';
                                            setFormPhone(`${code} ${e.target.value}`.trim());
                                        }} 
                                        placeholder="98765 43210"
                                        className="flex-1 px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 outline-none focus:border-black"
                                        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                                    />
                                </div>
                            </div>

                            {/* Office / Practice Location Address (Granular 5 Fields) */}
                            <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4 space-y-3" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                                <label className="text-xs font-bold text-slate-900 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Office / Practice Location Address *</label>
                                <div>
                                    <label className="text-[11px] font-semibold text-slate-700 mb-1 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Area / Locality / Street Address *</label>
                                    <input 
                                        type="text" 
                                        required
                                        value={formArea} 
                                        onChange={(e) => setFormArea(e.target.value)} 
                                        placeholder="e.g. Suite 402, MG Road"
                                        className="w-full px-3.5 py-2.5 border border-slate-200/90 rounded-2xl text-xs font-semibold text-slate-900 bg-white outline-none focus:border-[#00a896] shadow-2xs"
                                        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className="text-[11px] font-semibold text-slate-700 mb-1 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>City / District / Town *</label>
                                        <input 
                                            type="text" 
                                            required
                                            value={formCityName} 
                                            onChange={(e) => setFormCityName(e.target.value)} 
                                            placeholder="e.g. Mumbai"
                                            className="w-full px-3.5 py-2.5 border border-slate-200/90 rounded-2xl text-xs font-semibold text-slate-900 bg-white outline-none focus:border-[#00a896] shadow-2xs"
                                            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[11px] font-semibold text-slate-700 mb-1 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>State / Province *</label>
                                        <input 
                                            type="text" 
                                            required
                                            value={formState} 
                                            onChange={(e) => setFormState(e.target.value)} 
                                            placeholder="e.g. Maharashtra"
                                            className="w-full px-3.5 py-2.5 border border-slate-200/90 rounded-2xl text-xs font-semibold text-slate-900 bg-white outline-none focus:border-[#00a896] shadow-2xs"
                                            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className="text-[11px] font-semibold text-slate-700 mb-1 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Country *</label>
                                        <input 
                                            type="text" 
                                            required
                                            value={formCountry} 
                                            onChange={(e) => setFormCountry(e.target.value)} 
                                            placeholder="e.g. India"
                                            className="w-full px-3.5 py-2.5 border border-slate-200/90 rounded-2xl text-xs font-semibold text-slate-900 bg-white outline-none focus:border-[#00a896] shadow-2xs"
                                            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[11px] font-semibold text-slate-700 mb-1 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>ZIP / Postal Code *</label>
                                        <input 
                                            type="text" 
                                            required
                                            value={formZip} 
                                            onChange={(e) => setFormZip(e.target.value)} 
                                            placeholder="e.g. 400001"
                                            className="w-full px-3.5 py-2.5 border border-slate-200/90 rounded-2xl text-xs font-semibold text-slate-900 bg-white outline-none focus:border-[#00a896] shadow-2xs"
                                            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Area of Expertise (Specialities) Pills */}
                            <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                                <label className="text-xs font-bold text-slate-900 block mb-1" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Area of Expertise (Specialities) *</label>
                                <span className="text-[11px] text-slate-500 font-semibold block mb-2" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Select your specialities (e.g. Study Visa Experts, Work Permits Experts, Residency by Investment Experts, Visa Appeals Experts):</span>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                    {AREA_OF_EXPERTISE_OPTIONS.map(service => {
                                        const isChecked = formTagsArray.some(
                                            t => t === service.id || t === service.label || formatSpecialityLabel(t).toLowerCase() === service.label.toLowerCase()
                                        );
                                        return (
                                            <button
                                                key={service.id}
                                                type="button"
                                                onClick={() => {
                                                    if (isChecked) {
                                                        setFormTagsArray(prev => prev.filter(
                                                            t => t !== service.id && t !== service.label && formatSpecialityLabel(t).toLowerCase() !== service.label.toLowerCase()
                                                        ));
                                                    } else {
                                                        setFormTagsArray(prev => [...prev, service.label]);
                                                        if (service.id === "WORK") {
                                                            setFormServiceCategory("work_permit");
                                                        }
                                                    }
                                                }}
                                                className={`px-3 py-2.5 rounded-2xl border text-xs font-semibold text-center transition-all cursor-pointer ${
                                                    isChecked 
                                                        ? "bg-slate-900 border-[#00a896] text-white shadow-xs font-bold" 
                                                        : "bg-white border-slate-200/90 text-slate-700 hover:bg-teal-50/50 hover:border-[#00a896]"
                                                }`}
                                                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                                            >
                                                {service.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Countries Covered */}
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-xs font-bold text-slate-700 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Countries Covered *</label>
                                    {formCountries && (
                                        <button
                                            type="button"
                                            onClick={() => setFormCountries("")}
                                            className="text-[11px] font-semibold text-rose-600 hover:text-rose-800 underline cursor-pointer"
                                        >
                                            Clear All
                                        </button>
                                    )}
                                </div>
                                <select
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        if (val) {
                                            const currentList = formCountries ? formCountries.split(",").map(c => c.trim()).filter(Boolean) : [];
                                            if (!currentList.includes(val)) {
                                                setFormCountries([...currentList, val].join(", "));
                                            }
                                        }
                                        e.target.value = "";
                                    }}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 bg-white mb-1.5 cursor-pointer"
                                >
                                    <option value="">+ Add Country from Dropdown</option>
                                    <option value="Canada">Canada</option>
                                    <option value="United Kingdom">United Kingdom</option>
                                    <option value="United States">United States</option>
                                    <option value="Australia">Australia</option>
                                    <option value="Germany">Germany</option>
                                    <option value="New Zealand">New Zealand</option>
                                    <option value="UAE / Dubai">UAE / Dubai</option>
                                    <option value="Schengen Countries">Schengen Countries</option>
                                    <option value="Worldwide">Worldwide / All Countries</option>
                                </select>

                                {/* Removable Selected Country Badges */}
                                {formCountries && (
                                    <div className="flex flex-wrap gap-1.5 mb-2">
                                        {formCountries.split(",").map(c => c.trim()).filter(Boolean).map((ctry, idx) => (
                                            <span 
                                                key={idx} 
                                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-teal-50 text-[#00a896] text-xs font-bold border border-teal-200"
                                            >
                                                <span>{ctry}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const list = formCountries.split(",").map(c => c.trim()).filter(Boolean);
                                                        const updated = list.filter((_, i) => i !== idx);
                                                        setFormCountries(updated.join(", "));
                                                    }}
                                                    className="w-4 h-4 rounded-full flex items-center justify-center text-teal-700 hover:text-white hover:bg-rose-500 transition-colors font-black text-xs cursor-pointer"
                                                    title={`Remove ${ctry}`}
                                                >
                                                    ×
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <input 
                                    type="text" 
                                    value={formCountries} 
                                    onChange={(e) => setFormCountries(e.target.value)} 
                                    placeholder="Select from dropdown above or type e.g. Canada, Germany..."
                                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 outline-none focus:border-black" 
                                />
                            </div>

                            {/* Government Registration & Portfolio */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-bold text-slate-700 mb-1 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Government Registration Number / License (Optional)</label>
                                    <input 
                                        type="text" 
                                        value={formGovReg} 
                                        onChange={(e) => setFormGovReg(e.target.value)} 
                                        placeholder="License / Reg Number"
                                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 outline-none focus:border-black" 
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-700 mb-1 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Portfolio / Website Link (Optional)</label>
                                    <input 
                                        type="url" 
                                        value={formPortfolio} 
                                        onChange={(e) => setFormPortfolio(e.target.value)} 
                                        placeholder="https://yourwebsite.com"
                                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 outline-none focus:border-black" 
                                    />
                                </div>
                            </div>

                            {/* About Consultancy & Bio */}
                            <div>
                                <label className="text-xs font-bold text-slate-700 mb-1 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>About Consultancy & Bio</label>
                                <textarea 
                                    rows={3} 
                                    value={formBio} 
                                    onChange={(e) => setFormBio(e.target.value)} 
                                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 outline-none focus:border-black"
                                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                                />
                            </div>

                            <div className="flex gap-3 pt-2 border-t border-[#f7f2fe]">
                                <button type="button" onClick={() => setIsEditingProfile(false)} className={`${AZ_BTN_OUTLINE} flex-1 py-3 text-xs`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Cancel</button>
                                <button type="submit" className={`${AZ_BTN_PRIMARY} flex-1 py-3 text-xs`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Post an Ad / Offer Modal */}
            {isPostingAd && (
                <div data-lenis-prevent="true" className="fixed inset-0 z-[110] flex items-center justify-center p-4 overflow-y-auto overscroll-contain">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setIsPostingAd(false)} />
                    <div data-lenis-prevent="true" onWheel={(e) => e.stopPropagation()} className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 z-10 my-auto overscroll-contain" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h3 className="text-base font-extrabold text-slate-900" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Post New Classified / Offer</h3>
                            <button onClick={() => setIsPostingAd(false)} className="p-1 text-slate-400 hover:text-slate-700">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleCreateAd} className="space-y-3">
                            <div>
                                <label className="text-xs font-bold text-slate-700 mb-1 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Title / Heading *</label>
                                <input type="text" value={adTitle} onChange={(e) => setAdTitle(e.target.value)} placeholder="e.g. Study in Canada 2025 Special Deal" className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 outline-none focus:border-black" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }} required />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 mb-1 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Category *</label>
                                <select value={adCategory} onChange={(e) => setAdCategory(e.target.value)} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 outline-none focus:border-black" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                                    <option value="Study Abroad">Study Abroad</option>
                                    <option value="Jobs Abroad">Jobs Abroad</option>
                                    <option value="Accommodation">Accommodation</option>
                                    <option value="Business Opportunity">Business Opportunity</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 mb-1 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Price / Tagline</label>
                                <input type="text" value={adPrice} onChange={(e) => setAdPrice(e.target.value)} placeholder="e.g. FREE or ₹ 650 CAD / Month" className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 outline-none focus:border-black" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }} />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setIsPostingAd(false)} className={`${AZ_BTN_OUTLINE} flex-1 py-2.5 text-xs`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Cancel</button>
                                <button type="submit" className={`${AZ_BTN_PRIMARY} flex-1 py-2.5 text-xs`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Publish Listing</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Add New Lead Modal */}
            {isAddingLead && (
                <div data-lenis-prevent="true" className="fixed inset-0 z-[110] flex items-center justify-center p-4 overflow-y-auto overscroll-contain">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setIsAddingLead(false)} />
                    <div data-lenis-prevent="true" onWheel={(e) => e.stopPropagation()} className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 z-10 my-auto overscroll-contain" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h3 className="text-base font-extrabold text-slate-900" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Add New Client Lead</h3>
                            <button onClick={() => setIsAddingLead(false)} className="p-1 text-slate-400 hover:text-slate-700">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleAddLead} className="space-y-3">
                            <div>
                                <label className="text-xs font-bold text-slate-700 mb-1 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Client Full Name *</label>
                                <input type="text" value={leadName} onChange={(e) => setLeadName(e.target.value)} placeholder="e.g. Rajesh Kumar" className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 outline-none focus:border-black" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }} required />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 mb-1 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Visa Category</label>
                                <select value={leadVisa} onChange={(e) => setLeadVisa(e.target.value)} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 outline-none focus:border-black" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                                    <option value="Study Visa">Study Visa</option>
                                    <option value="Work Permit">Work Permit</option>
                                    <option value="Visitor Visa">Visitor Visa</option>
                                    <option value="Express Entry PR">Express Entry PR</option>
                                    <option value="Tourist Visa">Tourist Visa</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 mb-1 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Destination Country</label>
                                <select value={leadCountry} onChange={(e) => setLeadCountry(e.target.value)} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 outline-none focus:border-black" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                                    <option value="Canada 🇨🇦">Canada 🇨🇦</option>
                                    <option value="UK 🇬🇧">UK 🇬🇧</option>
                                    <option value="USA 🇺🇸">USA 🇺🇸</option>
                                    <option value="Australia 🇦🇺">Australia 🇦🇺</option>
                                    <option value="Germany 🇩🇪">Germany 🇩🇪</option>
                                    <option value="New Zealand 🇳🇿">New Zealand 🇳🇿</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 mb-1 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Contact Phone Number</label>
                                <div className="flex gap-2">
                                    <div className="w-28 shrink-0">
                                        <CountryCodeSelect
                                            value={leadPhone.startsWith('+') ? (leadPhone.split(' ')[0] || '+91') : '+91'}
                                            onChange={(code) => {
                                                const raw = leadPhone.startsWith('+') ? leadPhone.replace(/^\+\d+\s*/, '') : leadPhone;
                                                setLeadPhone(`${code} ${raw}`.trim());
                                            }}
                                            size="sm"
                                        />
                                    </div>
                                    <input 
                                        type="tel" 
                                        value={leadPhone.startsWith('+') ? leadPhone.replace(/^\+\d+\s*/, '') : leadPhone} 
                                        onChange={(e) => {
                                            const code = leadPhone.startsWith('+') ? (leadPhone.split(' ')[0] || '+91') : '+91';
                                            setLeadPhone(`${code} ${e.target.value}`.trim());
                                        }} 
                                        placeholder="98765 43210" 
                                        className="flex-1 px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 outline-none focus:border-black" 
                                        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }} 
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 mb-1 block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Initial Status</label>
                                <select value={leadStatus} onChange={(e) => setLeadStatus(e.target.value)} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 outline-none focus:border-black" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                                    <option value="New">New</option>
                                    <option value="Contacted">Contacted</option>
                                    <option value="Qualified">Qualified</option>
                                    <option value="Closed">Closed</option>
                                </select>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setIsAddingLead(false)} className={`${AZ_BTN_OUTLINE} flex-1 py-2.5 text-xs`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Cancel</button>
                                <button type="submit" className={`${AZ_BTN_PRIMARY} flex-1 py-2.5 text-xs`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Add Lead</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Provider Verification Modal (Lazy Mounted Only When Opened) */}
            {isVerificationModalOpen && (
                <Suspense fallback={null}>
                    <ProviderVerificationModal
                        isOpen={isVerificationModalOpen}
                        onClose={() => setIsVerificationModalOpen(false)}
                        expertEmail={providerEmail || profile.email || ""}
                        expertName={profile.name}
                    />
                </Suspense>
            )}
        </div>
    );
}

