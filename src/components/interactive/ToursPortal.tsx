import { useState, useEffect, useMemo } from "react";
import { 
    Star, MapPin, Calendar, Users, CheckCircle, Sparkles, Trophy, 
    Ship, Music, Umbrella, Search, ArrowRight, ChevronDown
} from "lucide-react";

function CustomSelect({ 
    label, 
    value, 
    onChange, 
    options 
}: { 
    label: string, 
    value: string, 
    onChange: (val: string) => void, 
    options: { value: string, label: string }[] 
}) {
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        const close = () => setIsOpen(false);
        window.addEventListener("click", close);
        return () => window.removeEventListener("click", close);
    }, [isOpen]);

    const activeOption = options.find(o => o.value === value) || options[0];

    return (
        <div className="relative w-full text-left" onClick={e => e.stopPropagation()}>
            <label className="text-[9px] font-bold text-gray-400 tracking-widest mb-1.5 block uppercase select-none">{label}</label>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#0c1a2e] outline-none text-left flex items-center justify-between shadow-xs cursor-pointer hover:border-slate-300 transition-colors h-[38px] select-none"
            >
                <span className="truncate">{activeOption ? activeOption.label : value}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-500 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <div className="absolute left-0 mt-1.5 w-full bg-white border border-slate-200 rounded-xl shadow-xl max-h-60 overflow-y-auto z-50 font-sans py-1">
                    {options.map(opt => (
                        <button
                            key={opt.value}
                            type="button"
                            onClick={() => { onChange(opt.value); setIsOpen(false); }}
                            className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-black hover:text-white transition-colors block cursor-pointer"
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

// Flag helper
const getFlagByCode = (code: string) => {
    const flags: Record<string, string> = {
        ID: "🇮🇩",
        AE: "🇦🇪",
        EU: "🇪🇺",
        TH: "🇹🇭",
        SG: "🇸🇬",
        MV: "🇲🇻",
        MY: "🇲🇾",
        VN: "🇻🇳",
        CH: "🇨🇭",
        GR: "🇬🇷",
        US: "🇺🇸",
        ZA: "🇿🇦",
        FR: "🇫🇷",
        ES: "🇪🇸",
        IT: "🇮🇹",
        TR: "🇹🇷",
        HU: "🇭🇺",
        CZ: "🇨🇿",
        NO: "🇳🇴",
        GB: "🇬🇧",
        RO: "🇷🇴"
    };
    return flags[code ? code.toUpperCase() : ""] || "🌎";
};

// Toast helper
function Toast({ message, visible, onClose }: { message: string, visible: boolean, onClose: () => void }) {
    useEffect(() => {
        if (visible) {
            const timer = setTimeout(onClose, 2600);
            return () => clearTimeout(timer);
        }
    }, [visible, onClose]);

    return (
        <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#0c1a2e] text-white px-6 py-3 rounded-full text-xs font-bold z-50 transition-all duration-300 shadow-2xl flex items-center gap-2 border border-red-900/50 ${
            visible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-4 scale-95 pointer-events-none"
        }`}>
            <Sparkles className="w-4 h-4 text-[#ef4444] animate-pulse" />
            {message}
        </div>
    );
}

// 1. Holiday Packages
const holidayTours = [
    {
        id: "h1", name: "Bali Paradise Getaway", destination: "Bali, Indonesia",
        countryCode: "ID", days: 5, nights: 4, price: 24999, originalPrice: 34000,
        rating: 4.8, reviews: 2156, group: "2–6 people",
        badge: "BESTSELLER", badgeColor: "#f97316",
        tagline: "Temples · Rice Terraces · Seminyak Beach",
        image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=900&h=600&fit=crop&q=85",
        includes: ["Visa Assistance", "4★ Resort", "Kecak Dance Show", "Ubud & Uluwatu Tour", "Airport Transfer"],
        tags: ["Beach", "Adventure"],
        description: "Rice terraces of Tegallalang, sea-temple of Uluwatu, and pristine Seminyak beach — all in 5 magical days. Visa-on-arrival handled."
    },
    {
        id: "h2", name: "Dubai City & Desert Safari", destination: "Dubai, UAE",
        countryCode: "AE", days: 6, nights: 5, price: 54999, originalPrice: 72000,
        rating: 4.9, reviews: 3847, group: "2–8 people",
        badge: "TRENDING", badgeColor: "#ef4444",
        tagline: "Burj Khalifa · Desert Dunes · Gold Souk",
        image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=900&h=600&fit=crop&q=85",
        includes: ["UAE Visa Included", "5★ Hotel", "Burj Khalifa 124th Floor", "Desert BBQ Safari", "Dhow Cruise Dinner"],
        tags: ["Luxury", "Shopping"],
        description: "Sunrise over sand dunes, 124th-floor views of Burj Khalifa, gold souk shopping, and a dhow cruise dinner on the Dubai Creek."
    },
    {
        id: "h3", name: "Europe 5-Country Grand Tour", destination: "Paris · Rome · Zurich · Munich · Amsterdam",
        countryCode: "EU", days: 14, nights: 13, price: 109999, originalPrice: 149000,
        rating: 4.7, reviews: 1289, group: "4–12 people",
        badge: "MOST LOVED", badgeColor: "#7c3aed",
        tagline: "Eiffel Tower · Vatican · Swiss Alps · Canals",
        image: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=900&h=600&fit=crop&q=85",
        includes: ["Schengen Visa", "3★ Hotels", "Eurail Train Pass", "Guided City Tours", "Airport Transfers"],
        tags: ["Multi-Country", "Culture"],
        description: "Eiffel Tower at dusk, Vatican City at sunrise, Swiss Alps by train, Oktoberfest in Munich, and tulip canals of Amsterdam — 14 unforgettable days."
    },
    {
        id: "h4", name: "Thailand Beach & Culture", destination: "Bangkok · Pattaya · Phuket",
        countryCode: "TH", days: 7, nights: 6, price: 21999, originalPrice: 29000,
        rating: 4.6, reviews: 4198, group: "2–6 people",
        badge: "BUDGET PICK", badgeColor: "#10b981",
        tagline: "Phi Phi Islands · Night Bazaar · Phuket Sunset",
        image: "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=900&h=600&fit=crop&q=85",
        includes: ["Visa on Arrival", "4★ Hotel", "Phi Phi Islands Tour", "Thai Cooking Class", "City Sightseeing"],
        tags: ["Beach", "Budget"],
        description: "Emerald seas at Phi Phi, street food in Bangkok's Chatuchak, Pattaya nightlife, and Phuket sunsets — the ultimate Thai adventure."
    },
    {
        id: "h5", name: "Singapore Family Escape", destination: "Singapore",
        countryCode: "SG", days: 5, nights: 4, price: 44999, originalPrice: 58000,
        rating: 4.9, reviews: 5312, group: "2–6 people",
        badge: "FAMILY FAV", badgeColor: "#ec4899",
        tagline: "Universal Studios · Sentosa · Gardens by the Bay",
        image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=900&h=600&fit=crop&q=85",
        includes: ["e-Visa Included", "4★ Hotel", "Universal Studios™", "Gardens by the Bay", "Cable Car Sentosa"],
        tags: ["Family", "City"],
        description: "Kids go wild at Universal Studios™, marvel at Supertree Grove light shows, ride the cable car to Sentosa Island, and feast at Hawker Centre."
    },
    {
        id: "h6", name: "Maldives Honeymoon Escape", destination: "Maldives",
        countryCode: "MV", days: 5, nights: 4, price: 84999, originalPrice: 115000,
        rating: 5.0, reviews: 1067, group: "Couples only",
        badge: "HONEYMOON", badgeColor: "#f43f5e",
        tagline: "Overwater Villa · Crystal Lagoon · Private Sandbank",
        image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=900&h=600&fit=crop&q=85",
        includes: ["Free Visa on Arrival", "Overwater Villa", "Snorkeling & Diving", "Candlelight Dinner", "Couple's Spa"],
        tags: ["Luxury", "Romantic"],
        description: "Wake up to turquoise lagoons from your glass-floor overwater bungalow. Snorkel with manta rays, enjoy couple's spa, and dine under the stars."
    },
    {
        id: "h7", name: "Malaysia & Kuala Lumpur", destination: "Kuala Lumpur · Langkawi · Penang",
        countryCode: "MY", days: 6, nights: 5, price: 28999, originalPrice: 38000,
        rating: 4.7, reviews: 2891, group: "2–8 people",
        badge: "NEW", badgeColor: "#14b8a6",
        tagline: "Petronas Towers · Langkawi Beach · Penang Street Food",
        image: "https://images.unsplash.com/photo-1506461883276-594a12b11cf3?w=900&h=600&fit=crop&q=85",
        includes: ["Visa Free for Indians", "4★ Hotel", "Petronas Towers", "Langkawi Cable Car", "Penang Heritage Walk"],
        tags: ["City", "Budget"],
        description: "Twin towers at night, pristine beaches of Langkawi, UNESCO heritage streets of Georgetown Penang, and world-class street food — no visa needed!"
    },
    {
        id: "h8", name: "Vietnam Heritage Trail", destination: "Hanoi · Ha Long Bay · Hoi An · Ho Chi Minh",
        countryCode: "VN", days: 9, nights: 8, price: 39999, originalPrice: 52000,
        rating: 4.8, reviews: 1644, group: "2–6 people",
        badge: "SCENIC", badgeColor: "#f59e0b",
        tagline: "Ha Long Bay Cruise · Lantern-lit Hoi An · Cu Chi Tunnels",
        image: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=900&h=600&fit=crop&q=85",
        includes: ["e-Visa Included", "Boutique Hotels", "Ha Long Bay Cruise", "Cooking Class Hoi An", "Cu Chi Tunnel Tour"],
        tags: ["Culture", "Adventure"],
        description: "Cruise limestone karsts on Ha Long Bay, cycle lantern-lit Hoi An ancient town, taste pho in Hanoi's Old Quarter, and explore Cu Chi tunnels."
    },
    {
        id: "h9", name: "Switzerland & Paris Combo", destination: "Zurich · Interlaken · Paris · Geneva",
        countryCode: "CH", days: 8, nights: 7, price: 89999, originalPrice: 118000,
        rating: 4.9, reviews: 987, group: "2–6 people",
        badge: "PREMIUM", badgeColor: "#4f46e5",
        tagline: "Jungfraujoch · Swiss Alps · Eiffel Tower · TGV Train",
        image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&h=600&fit=crop&q=85",
        includes: ["Schengen Visa", "4★ Hotels", "Jungfraujoch Pass", "Eiffel Tower Skip Line", "TGV Train Ticket"],
        tags: ["Luxury", "Multi-Country"],
        description: "Paraglide over Interlaken's emerald lakes, ride the cogwheel train to Jungfraujoch, then TGV to Paris for Eiffel Tower magic."
    },
];

// 2. Sport Tours
const sportTours = [
    { 
        id: "s5", 
        name: "Greece Cricket Tour", 
        sport: "cricket", 
        country: "greece", 
        month: "Upcoming Autumn Batch", 
        price: 250000, 
        originalPrice: 300000, 
        rating: 5.0, 
        reviews: 128, 
        days: 7, 
        nights: 6, 
        image: "/images/greece-cricket-card.png", 
        poster: "/images/greece-cricket-card.png",
        registrationFee: "INR 10,000/-",
        contactPhone: "76611989366",
        organizer: "RISINGAT SPORTS INDIA - HYDERABAD",
        includes: [
            "3 X T20 Matches Minimum", 
            "Invitations from official clubs or national level cricket boards", 
            "Star Hotel Stays Included", 
            "Visa Application Assistance", 
            "All Inclusive Package: ₹2.5 Lakhs",
            "Registration Fee: ₹10,000/-"
        ], 
        tags: ["Greece Cricket Tour", "3 X T20 Matches", "Schengen Visa", "Risingat Sports India"], 
        description: "Official Cricket Tour to Greece, Europe & Canada with Risingat Sports India. Includes minimum 3 x T20 matches against official clubs and national level cricket boards, star hotel stays, and complete Schengen visa application assistance. Registration fee: INR 10,000. All inclusive package: INR 2.5 Lakhs.",
        partnerLogo: "/images/rising_sports_logo.jpg" 
    },
    { id: "s1", name: "FIFA World Cup 2026 — USA Package", sport: "football", country: "usa", month: "June 2025", price: 185000, originalPrice: 220000, rating: 4.9, reviews: 142, days: 11, nights: 10, image: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=800&h=500&fit=crop", includes: ["Match tickets", "Hotel", "Visa included", "Transfers"], tags: ["Match tickets", "Hotel", "Visa included"], description: "Watch FIFA World Cup live! Includes match tickets, luxurious hotel stay, and complete USA tourist visa processing." },
    { id: "s2", name: "F1 Abu Dhabi Grand Prix Package", sport: "f1", country: "uae", month: "Dec 2025", price: 95000, originalPrice: 120000, rating: 4.8, reviews: 87, days: 5, nights: 4, image: "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&h=500&fit=crop", includes: ["Race tickets", "Paddock access", "5-star hotel"], tags: ["Race tickets", "Paddock access", "5-star hotel"], description: "Experience the thrilling F1 season finale in Abu Dhabi. Complete VIP paddock access and luxury stay with UAE visa." },
    { id: "s3", name: "Romania Cricket Tour", sport: "cricket", country: "romania", month: "July 2025", price: 72000, originalPrice: 90000, rating: 4.9, reviews: 204, days: 8, nights: 7, image: "/luxury_stadium.png", includes: ["3 T20 club matches", "Schengen / Romania visa", "Hotel & transfers"], tags: ["Cricket tour", "Visa included", "Transfers"], description: "Experience official T20 cricket matches in Bucharest, Romania. Includes prime fixture access against local leagues, comfortable hotel stays, city sightseeing, and complete visa assistance." },
    { id: "s4", name: "Paris 2026 Olympics Package", sport: "olympics", country: "uk", month: "July 2025", price: 210000, originalPrice: 250000, rating: 4.9, reviews: 56, days: 9, nights: 8, image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&h=500&fit=crop", includes: ["Event tickets", "Visa included", "Luxury hotel"], tags: ["Event tickets", "Visa included", "Luxury hotel"], description: "Spectate the greatest sports event on earth in Paris. Includes opening ceremony access and fast-track Schengen visa." }
];

// 3. Cruises
const cruiseTours = [
    { id: "c1", name: "Mediterranean Splendour — 10 Nights", type: "ocean", depart: "Singapore", duration: "10–14 Nights", price: 145000, originalPrice: 185000, rating: 4.9, reviews: 114, route: "Barcelona → Rome → Athens → Istanbul", countries: "🇪🇸🇮🇹🇬🇷🇹🇷 4 countries · Schengen + Turkey visa", image: "/images/cruise_med.png", description: "Breathtaking ocean voyage covering Spain, Italy, Greece, and Turkey. All port visas and Schengen handled smoothly." },
    { id: "c2", name: "Arabian Sea Explorer — 7 Nights", type: "ocean", depart: "Mumbai, India", duration: "6–9 Nights", price: 58000, originalPrice: 75000, rating: 4.7, reviews: 92, route: "Mumbai → Goa → Dubai → Abu Dhabi", countries: "🇮🇳🇦🇪 Mumbai to Dubai · UAE visa included", image: "/images/cruise_arabian.png", description: "Set sail from Mumbai to the modern skylines of UAE. Multi-port visa verification and entry permits fully sorted." },
    { id: "c3", name: "Danube River Voyage — 8 Nights", type: "river", depart: "Singapore", duration: "6–9 Nights", price: 120000, originalPrice: 150000, rating: 4.8, reviews: 108, route: "Vienna → Budapest → Prague", countries: "🇦🇹🇭🇺🇨🇿 3 countries · Single Schengen visa", image: "/images/cruise_danube.png", description: "Enchanting river cruise along Europe's historic waterways. Covers Austria, Hungary, and Czech Republic." },
    { id: "c4", name: "Norwegian Fjords Luxury — 7 Nights", type: "luxury", depart: "Mumbai, India", duration: "6–9 Nights", price: 225000, originalPrice: 280000, rating: 5.0, reviews: 43, route: "Bergen → Flåm → Geiranger", countries: "🇳🇴 Norway · Schengen · All-inclusive", image: "/images/cruise_norway.png", description: "Immerse in Norway's jaw-dropping cliffs and deep fjords. Complete five-star cruise suite with Schengen visa." }
];

// 4. Entertainment Events
const eventTours = [
    { id: "e1", name: "Coldplay — Music of the Spheres World Tour", type: "concert", country: "uk", month: "Jun 2025", price: 68000, originalPrice: 85000, rating: 4.9, reviews: 215, date: "14", monthName: "Jun", venue: "Wembley Stadium, London", meta: "UK Tourist Visa included", tags: ["UK Visa", "Hotel 3 nights", "Concert tickets"], badge: "Limited", image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&h=500&fit=crop", description: "Sing along to Coldplay live in London! Package includes confirmed concert tickets, premium hotel stay, and UK visa." },
    { id: "e2", name: "Coachella Valley Music & Arts Festival 2026", type: "festival", country: "usa", month: "Apr 2026", price: 135000, originalPrice: 170000, rating: 4.8, reviews: 98, date: "18", monthName: "Apr", venue: "Palm Springs, California", meta: "USA B-2 Visa Assistance", tags: ["USA Visa", "Festival tickets", "Hotel 5 nights"], badge: "Popular", image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&h=500&fit=crop", description: "Join the world's most glamorous music festival in California. Complete USA visa application filing included." },
    { id: "e3", name: "West End Theatre — London Exclusive", type: "theatre", country: "uk", month: "Jul 2025", price: 82000, originalPrice: 105000, rating: 4.8, reviews: 76, date: "22", monthName: "Jul", venue: "West End, London", meta: "UK Tourist Visa · 3 shows included", tags: ["UK Visa", "3 show tickets", "Hotel 4 nights"], badge: "Available", image: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800&h=500&fit=crop", description: "Enjoy the pinnacle of live theater in London. Includes tickets to 3 top-rated West End musicals and UK tourist visa." }
];

export function ToursPortal() {
    // Current Active Tab: 'holiday' | 'sports' | 'cruises' | 'events'
    const [activeTab, setActiveTab] = useState<"holiday" | "sports" | "cruises" | "events">(() => {
        if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search);
            const cat = params.get("category");
            const country = params.get("country");
            const autoGreece = sessionStorage.getItem("auto_open_greece_tour");
            if (autoGreece === "true" || cat === "sports" || country?.toLowerCase() === "greece") {
                return "sports";
            }
            if (cat === "cruises" || cat === "events" || cat === "holiday") return cat;
        }
        return "holiday";
    });
    const [toastMsg, setToastMsg] = useState("");
    const [isToastVisible, setIsToastVisible] = useState(false);

    // Search Fields: Holiday
    const [holidayDest, setHolidayDest] = useState("All");
    const [holidayTag, setHolidayTag] = useState("All");

    // Search Fields: Sports
    const [sportType, setSportType] = useState("All Sports");
    const [sportCountry, setSportCountry] = useState("Anywhere");
    const [sportMonth, setSportMonth] = useState("Any Month");
    const [activeSportFilter, setActiveSportFilter] = useState("all");

    // Search Fields: Cruises
    const [cruiseType, setCruiseType] = useState("All Types");
    const [cruiseDepart, setCruiseDepart] = useState("Any Port");
    const [cruiseDur, setCruiseDur] = useState("Any Duration");
    const [activeCruiseFilter, setActiveCruiseFilter] = useState("all");

    // Search Fields: Events
    const [eventType, setEventType] = useState("All Events");
    const [eventCountry, setEventCountry] = useState("Anywhere");
    const [eventMonth, setEventMonth] = useState("Any Month");
    const [eventBudget, setEventBudget] = useState("Any Budget");
    const [activeEventFilter, setActiveEventFilter] = useState("all");

    // Sorting
    const [sortBy, setSortBy] = useState("popular");

    const [selectedTour, setSelectedTour] = useState<any | null>(null);

    useEffect(() => {
        // Read URL query parameters or sessionStorage to set active tab & auto open tour
        if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search);
            const category = params.get("category");
            const country = params.get("country");
            const destination = params.get("destination") || "";
            const tripType = params.get("type") || "";
            const autoGreece = sessionStorage.getItem("auto_open_greece_tour");

            if (autoGreece === "true" || country?.toLowerCase() === "greece") {
                sessionStorage.removeItem("auto_open_greece_tour");
                setActiveTab("sports");
                setActiveSportFilter("cricket");
                const greeceTour = sportTours.find(t => t.id === "s5" || t.country === "greece");
                if (greeceTour) {
                    setSelectedTour(greeceTour);
                }
            } else if (category === "holiday" || category === "sports" || category === "cruises" || category === "events") {
                setActiveTab(category);
            }

            if (destination) {
                const dLow = destination.toLowerCase();
                if (dLow.includes("dubai") || dLow.includes("uae")) setHolidayDest("Dubai");
                else if (dLow.includes("europe") || dLow.includes("switzerland") || dLow.includes("schengen")) setHolidayDest("Europe");
                else if (dLow.includes("bali")) setHolidayDest("Bali");
                else if (dLow.includes("thailand")) setHolidayDest("Thailand");
                else if (dLow.includes("singapore") || dLow.includes("malaysia")) setHolidayDest("Singapore");
                else if (dLow.includes("maldives")) setHolidayDest("Maldives");
            }

            if (tripType) {
                const tLow = tripType.toLowerCase();
                if (tLow.includes("luxury")) setHolidayTag("Luxury");
                else if (tLow.includes("budget")) setHolidayTag("Budget");
                else if (tLow.includes("beach")) setHolidayTag("Beach");
            }
        }
    }, []);

    const triggerToast = (msg: string) => {
        setToastMsg(msg);
        setIsToastVisible(true);
    };

    const handleBooking = (tour: any) => {
        setSelectedTour(tour);
    };

    // Filter Logic
    const getFilteredTours = () => {
        if (activeTab === "holiday") {
            return holidayTours.filter(t => {
                if (holidayDest !== "All" && !t.destination.toLowerCase().includes(holidayDest.toLowerCase())) return false;
                if (holidayTag !== "All" && !t.tags.includes(holidayTag)) return false;
                return true;
            });
        }
        if (activeTab === "sports") {
            return sportTours.filter(t => {
                if (sportType !== "All Sports" && !t.name.toLowerCase().includes(sportType.replace(/[^a-zA-Z0-9 ]/g, '').trim().toLowerCase())) {
                    // Match sport category
                    const categoryMap: any = { "⚽ Football / FIFA": "football", "🏎️ Formula 1": "f1", "🏏 Cricket": "cricket", "🏊 Olympics": "olympics" };
                    if (t.sport !== categoryMap[sportType]) return false;
                }
                if (sportCountry !== "Anywhere" && t.country !== sportCountry.split(" ")[1].toLowerCase()) return false;
                if (sportMonth !== "Any Month" && t.month !== sportMonth) return false;
                if (activeSportFilter !== "all" && t.sport !== activeSportFilter) return false;
                return true;
            });
        }
        if (activeTab === "cruises") {
            return cruiseTours.filter(t => {
                const typeMap: any = { "🌊 Ocean Cruise": "ocean", "🏞️ River Cruise": "river", "💎 Luxury Liner": "luxury" };
                if (cruiseType !== "All Types" && t.type !== typeMap[cruiseType]) return false;
                if (cruiseDepart !== "Any Port" && t.depart !== cruiseDepart) return false;
                if (cruiseDur !== "Any Duration" && t.duration !== cruiseDur) return false;
                if (activeCruiseFilter !== "all" && t.type !== activeCruiseFilter) return false;
                return true;
            });
        }
        // events
        return eventTours.filter(t => {
            const typeMap: any = { "🎵 Concerts": "concert", "🎪 Festivals": "festival", "🎭 Theatre": "theatre" };
            if (eventType !== "All Events" && t.type !== typeMap[eventType]) return false;
            if (eventCountry !== "Anywhere" && t.country !== eventCountry.split(" ")[1].toLowerCase()) return false;
            if (eventMonth !== "Any Month" && t.month !== eventMonth) return false;
            if (eventBudget !== "Any Budget") {
                if (eventBudget === "Under ₹30K" && t.price >= 30000) return false;
                if (eventBudget === "₹30K–₹75K" && (t.price < 30000 || t.price > 75000)) return false;
                if (eventBudget === "₹75K–₹1.5L" && (t.price < 75000 || t.price > 150000)) return false;
            }
            if (activeEventFilter !== "all" && t.type !== activeEventFilter) return false;
            return true;
        });
    };

    const sortedTours: any[] = [...getFilteredTours()].sort((a, b) => {
        if (sortBy === "price-low") return a.price - b.price;
        if (sortBy === "price-high") return b.price - a.price;
        if (sortBy === "rating") return b.rating - a.rating;
        return b.reviews - a.reviews;
    });

    const heroMeta = useMemo(() => {
        if (activeTab === "sports") {
            return {
                eyebrow: "SPORTS & TOURNAMENT TRAVEL",
                titlePre: "Live the Game.",
                titleGrad: "Visas Sorted.",
                sub: "Official cricket tours, football championships, and international motorsport travel with hotels, match access, and visa assistance handled end-to-end.",
                stats: [
                    { k: "COVERAGE", v: "Worldwide Events" },
                    { k: "CATEGORY", v: "Sports Tours" },
                    { k: "HANDLING", v: "Visas & Tickets" },
                ],
            };
        }
        if (activeTab === "cruises") {
            return {
                eyebrow: "OCEAN & RIVER VOYAGES",
                titlePre: "Sail the World.",
                titleGrad: "Ports Sorted.",
                sub: "Mediterranean, Arabian Sea, Danube, and Norwegian fjord cruises with multi-port transit visas coordinated in one place.",
                stats: [
                    { k: "COVERAGE", v: "All Major Seas" },
                    { k: "CATEGORY", v: "Ocean & River" },
                    { k: "HANDLING", v: "Multi-Port Visas" },
                ],
            };
        }
        if (activeTab === "events") {
            return {
                eyebrow: "CONCERTS, FESTIVALS & SHOWS",
                titlePre: "See the Show.",
                titleGrad: "Visas Sorted.",
                sub: "Global concerts, West End shows, and cultural festivals with verified stays and visitor visa filing support.",
                stats: [
                    { k: "COVERAGE", v: "Global Venues" },
                    { k: "CATEGORY", v: "Live Events" },
                    { k: "HANDLING", v: "Confirmed Stays" },
                ],
            };
        }
        return {
            eyebrow: "CURATED HOLIDAYS & PACKAGES",
            titlePre: "Dream Holidays.",
            titleGrad: "Visas Sorted.",
            sub: "Explore verified international holiday packages, luxury stays, and visa-included itineraries across 120+ destinations.",
            stats: [
                { k: "VALID", v: "120+ Countries" },
                { k: "PURPOSE", v: "Tourism" },
                { k: "STAYS", v: "4–5★ Hotels" },
            ],
        };
    }, [activeTab]);

    return (
        <div className="bg-white min-h-screen text-[#1b1233]" style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}>
            <Toast message={toastMsg} visible={isToastVisible} onClose={() => setIsToastVisible(false)} />

            {/* Landing-Page Style Hero & Unified Search Card */}
            <section className="relative overflow-hidden border-b border-[#eee3fc] bg-gradient-to-b from-[#faf7ff] via-[#fdfcff] to-white pt-10 sm:pt-14 pb-10 sm:pb-12">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full opacity-45 blur-3xl"
                    style={{ background: "radial-gradient(circle, rgba(108,34,195,0.22) 0%, rgba(0,176,112,0.10) 60%, transparent 100%)" }}
                />

                <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#dccaf7] shadow-xs text-[11px] font-extrabold uppercase tracking-wider text-[#581db5] mb-4">
                        <span className="w-2 h-2 rounded-full bg-[#00b070]" />
                        <span>{heroMeta.eyebrow}</span>
                    </div>

                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1b1233] tracking-tight leading-[1.12] mb-3">
                        {heroMeta.titlePre}{" "}
                        <span className="bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#00b070] bg-clip-text text-transparent">
                            {heroMeta.titleGrad}
                        </span>
                    </h1>

                    <p className="text-sm sm:text-base text-[#675f80] font-medium max-w-2xl mx-auto leading-relaxed mb-6">
                        {heroMeta.sub}
                    </p>

                    {/* 3 Clean Trust Metrics matching Landing Page */}
                    <div className="inline-flex flex-wrap items-center justify-center gap-3 sm:gap-6 mb-7 px-5 py-2.5 rounded-full bg-white/90 border border-[#eee3fc] shadow-xs text-xs">
                        {heroMeta.stats.map((st, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#675f80]">{st.k}:</span>
                                <span className="font-extrabold text-[#430f7a]">{st.v}</span>
                            </div>
                        ))}
                    </div>

                    {/* Unified White Floating Search Card */}
                    <div id="search-filter-bar" className="bg-white rounded-[24px] border border-[#dccaf7]/80 shadow-[0_24px_60px_-16px_rgba(67,15,122,0.16)] p-4 sm:p-5 max-w-4xl mx-auto text-left">
                        {activeTab === "holiday" && (
                            <div className="flex flex-col md:flex-row gap-3.5 items-stretch md:items-end">
                                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                    <CustomSelect
                                        label="Destination"
                                        value={holidayDest}
                                        onChange={setHolidayDest}
                                        options={[
                                            { value: "All", label: "All Destinations" },
                                            { value: "Bali", label: "Bali, Indonesia" },
                                            { value: "Dubai", label: "Dubai, UAE" },
                                            { value: "Europe", label: "Europe Tour" },
                                            { value: "Thailand", label: "Thailand" },
                                            { value: "Singapore", label: "Singapore" },
                                            { value: "Maldives", label: "Maldives" }
                                        ]}
                                    />
                                    <CustomSelect
                                        label="Vacation Type"
                                        value={holidayTag}
                                        onChange={setHolidayTag}
                                        options={[
                                            { value: "All", label: "All Types" },
                                            { value: "Beach", label: "Beach Getaway" },
                                            { value: "Luxury", label: "Luxury Stay" },
                                            { value: "Budget", label: "Budget Friendly" },
                                            { value: "Family", label: "Family Holiday" }
                                        ]}
                                    />
                                </div>
                                <button
                                    onClick={() => triggerToast("Showing matching holiday packages")}
                                    className="w-full md:w-auto h-[38px] bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:opacity-95 text-white font-extrabold px-6 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer shrink-0"
                                >
                                    <Search className="w-3.5 h-3.5" /> Search Packages
                                </button>
                            </div>
                        )}

                        {activeTab === "sports" && (
                            <div id="sports-filter-bar" className="flex flex-col md:flex-row gap-3.5 items-stretch md:items-end">
                                <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                                    <CustomSelect
                                        label="Sport Type"
                                        value={sportType}
                                        onChange={setSportType}
                                        options={[
                                            { value: "All Sports", label: "All Sports" },
                                            { value: "⚽ Football / FIFA", label: "⚽ Football / FIFA" },
                                            { value: "🏎️ Formula 1", label: "🏎️ Formula 1" },
                                            { value: "🏏 Cricket", label: "🏏 Cricket Tours" },
                                            { value: "🏊 Olympics", label: "🏊 Olympics" }
                                        ]}
                                    />
                                    <CustomSelect
                                        label="Country"
                                        value={sportCountry}
                                        onChange={setSportCountry}
                                        options={[
                                            { value: "Anywhere", label: "Anywhere" },
                                            { value: "🇬🇷 Greece", label: "🇬🇷 Greece" },
                                            { value: "🇷🇴 Romania", label: "🇷🇴 Romania" },
                                            { value: "🇬🇧 UK", label: "🇬🇧 UK" },
                                            { value: "🇦🇪 UAE", label: "🇦🇪 UAE" },
                                            { value: "🇺🇸 USA", label: "🇺🇸 USA" }
                                        ]}
                                    />
                                    <CustomSelect
                                        label="Month"
                                        value={sportMonth}
                                        onChange={setSportMonth}
                                        options={[
                                            { value: "Any Month", label: "Any Month" },
                                            { value: "Upcoming Autumn Batch", label: "Upcoming Autumn Batch" },
                                            { value: "June 2025", label: "June 2025" },
                                            { value: "July 2025", label: "July 2025" },
                                            { value: "Dec 2025", label: "Dec 2025" }
                                        ]}
                                    />
                                </div>
                                <button
                                    onClick={() => triggerToast("Showing matching sport tours")}
                                    className="w-full md:w-auto h-[38px] bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:opacity-95 text-white font-extrabold px-6 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer shrink-0"
                                >
                                    <Search className="w-3.5 h-3.5" /> Search Sport Tours
                                </button>
                            </div>
                        )}

                        {activeTab === "cruises" && (
                            <div id="cruise-filter-bar" className="flex flex-col md:flex-row gap-3.5 items-stretch md:items-end">
                                <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                                    <CustomSelect
                                        label="Cruise Type"
                                        value={cruiseType}
                                        onChange={setCruiseType}
                                        options={[
                                            { value: "All Types", label: "All Types" },
                                            { value: "🌊 Ocean Cruise", label: "🌊 Ocean Cruise" },
                                            { value: "🏞️ River Cruise", label: "🏞️ River Cruise" },
                                            { value: "💎 Luxury Liner", label: "💎 Luxury Liner" }
                                        ]}
                                    />
                                    <CustomSelect
                                        label="Departure Port"
                                        value={cruiseDepart}
                                        onChange={setCruiseDepart}
                                        options={[
                                            { value: "Any Port", label: "Any Port" },
                                            { value: "Mumbai, India", label: "Mumbai, India" },
                                            { value: "Dubai, UAE", label: "Dubai, UAE" },
                                            { value: "Singapore", label: "Singapore" }
                                        ]}
                                    />
                                    <CustomSelect
                                        label="Duration"
                                        value={cruiseDur}
                                        onChange={setCruiseDur}
                                        options={[
                                            { value: "Any Duration", label: "Any Duration" },
                                            { value: "3–5 Nights", label: "3–5 Nights" },
                                            { value: "6–9 Nights", label: "6–9 Nights" },
                                            { value: "10–14 Nights", label: "10–14 Nights" }
                                        ]}
                                    />
                                </div>
                                <button
                                    onClick={() => triggerToast("Showing matching cruises")}
                                    className="w-full md:w-auto h-[38px] bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:opacity-95 text-white font-extrabold px-6 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer shrink-0"
                                >
                                    <Search className="w-3.5 h-3.5" /> Search Cruises
                                </button>
                            </div>
                        )}

                        {activeTab === "events" && (
                            <div id="event-filter-bar" className="flex flex-col md:flex-row gap-3.5 items-stretch md:items-end">
                                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
                                    <CustomSelect
                                        label="Event Type"
                                        value={eventType}
                                        onChange={setEventType}
                                        options={[
                                            { value: "All Events", label: "All Events" },
                                            { value: "🎵 Concerts", label: "🎵 Concerts" },
                                            { value: "🎪 Festivals", label: "🎪 Festivals" },
                                            { value: "🎭 Theatre", label: "🎭 Theatre" }
                                        ]}
                                    />
                                    <CustomSelect
                                        label="Country"
                                        value={eventCountry}
                                        onChange={setEventCountry}
                                        options={[
                                            { value: "Anywhere", label: "Anywhere" },
                                            { value: "🇬🇧 UK", label: "🇬🇧 UK" },
                                            { value: "🇺🇸 USA", label: "🇺🇸 USA" },
                                            { value: "🇦🇪 UAE", label: "🇦🇪 UAE" }
                                        ]}
                                    />
                                    <CustomSelect
                                        label="Month"
                                        value={eventMonth}
                                        onChange={setEventMonth}
                                        options={[
                                            { value: "Any Month", label: "Any Month" },
                                            { value: "Jun 2025", label: "Jun 2025" },
                                            { value: "Jul 2025", label: "Jul 2025" }
                                        ]}
                                    />
                                    <CustomSelect
                                        label="Budget"
                                        value={eventBudget}
                                        onChange={setEventBudget}
                                        options={[
                                            { value: "Any Budget", label: "Any Budget" },
                                            { value: "Under ₹30K", label: "Under ₹30K" },
                                            { value: "₹30K–₹75K", label: "₹30K–₹75K" },
                                            { value: "₹75K–₹1.5L", label: "₹75K–₹1.5L" }
                                        ]}
                                    />
                                </div>
                                <button
                                    onClick={() => triggerToast("Showing matching events")}
                                    className="w-full md:w-auto h-[38px] bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:opacity-95 text-white font-extrabold px-6 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer shrink-0"
                                >
                                    <Search className="w-3.5 h-3.5" /> Search Events
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* Category Navigation Bar */}
            <div className="bg-white/95 backdrop-blur-md border-b border-[#eee3fc] sticky top-[68px] z-20 shadow-xs">
                <div className="max-w-6xl mx-auto px-4 flex justify-between items-center overflow-x-auto h-14 scrollbar-none">
                    <div className="flex gap-2 shrink-0 py-2">
                        {/* Tab: Holiday */}
                        <button 
                            onClick={() => { setActiveTab("holiday"); setSortBy("popular"); }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-extrabold transition-all duration-300 ${
                                activeTab === "holiday" 
                                    ? "bg-[#FAF5FC] text-[#430f7a] border border-[#dccaf7] shadow-xs" 
                                    : "text-slate-600 hover:text-[#430f7a] hover:bg-slate-50 border border-transparent"
                            }`}
                        >
                            <Umbrella className="w-4 h-4 shrink-0 text-[#00b070]" />
                            Holiday Packages
                        </button>

                        {/* Tab: Sports */}
                        <button 
                            onClick={() => { setActiveTab("sports"); setSortBy("popular"); }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-extrabold transition-all duration-300 ${
                                activeTab === "sports" 
                                    ? "bg-[#FAF5FC] text-[#430f7a] border border-[#dccaf7] shadow-xs" 
                                    : "text-slate-600 hover:text-[#430f7a] hover:bg-slate-50 border border-transparent"
                            }`}
                        >
                            <Trophy className="w-4 h-4 shrink-0 text-amber-500" />
                            Sport Tours
                            <span className="bg-[#00b070] text-white text-[9px] px-1.5 py-0.5 rounded-full font-black">NEW</span>
                        </button>

                        {/* Tab: Cruises */}
                        <button 
                            onClick={() => { setActiveTab("cruises"); setSortBy("popular"); }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-extrabold transition-all duration-300 ${
                                activeTab === "cruises" 
                                    ? "bg-[#FAF5FC] text-[#430f7a] border border-[#dccaf7] shadow-xs" 
                                    : "text-slate-600 hover:text-[#430f7a] hover:bg-slate-50 border border-transparent"
                            }`}
                        >
                            <Ship className="w-4 h-4 shrink-0 text-sky-500" />
                            Cruises
                        </button>

                        {/* Tab: Events */}
                        <button 
                            onClick={() => { setActiveTab("events"); setSortBy("popular"); }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-extrabold transition-all duration-300 ${
                                activeTab === "events" 
                                    ? "bg-[#FAF5FC] text-[#430f7a] border border-[#dccaf7] shadow-xs" 
                                    : "text-slate-600 hover:text-[#430f7a] hover:bg-slate-50 border border-transparent"
                            }`}
                        >
                            <Music className="w-4 h-4 shrink-0 text-rose-500" />
                            Entertainment Events
                        </button>
                    </div>
                </div>
            </div>

            {/* Filter Category Chips & Category Title Rows */}
            <div className="max-w-6xl mx-auto px-4 mt-8">
                {activeTab === "holiday" && (
                    <div className="flex flex-wrap gap-2 mb-6">
                        <button onClick={() => setHolidayDest("All")} className={`px-4 py-2 rounded-full text-xs transition-all duration-250 cursor-pointer ${holidayDest === "All" ? "bg-[#430f7a] text-white font-extrabold shadow-sm border border-[#430f7a]" : "bg-white text-slate-700 font-bold border border-slate-200 hover:border-slate-300 hover:bg-slate-50"}`}>All Destinations</button>
                        {["Bali", "Dubai", "Europe", "Thailand", "Singapore", "Maldives", "Malaysia", "Vietnam", "Switzerland"].map(d => (
                            <button key={d} onClick={() => setHolidayDest(d)} className={`px-4 py-2 rounded-full text-xs transition-all duration-250 cursor-pointer ${holidayDest === d ? "bg-[#430f7a] text-white font-extrabold shadow-sm border border-[#430f7a]" : "bg-white text-slate-700 font-bold border border-slate-200 hover:border-slate-300 hover:bg-slate-50"}`}>{d}</button>
                        ))}
                    </div>
                )}

                {activeTab === "sports" && (
                    <div className="mb-6">
                        <div className="text-xs font-extrabold uppercase tracking-wider text-[#581db5] mb-2">Browse by Sport</div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {[
                                { key: "all", label: "All Sports", emoji: "🏆" },
                                { key: "football", label: "Football / FIFA", emoji: "⚽" },
                                { key: "f1", label: "Formula 1", emoji: "🏎️" },
                                { key: "cricket", label: "Cricket Tours", emoji: "🏏" }
                            ].map(item => (
                                <div 
                                    key={item.key} 
                                    onClick={() => { setActiveSportFilter(item.key); triggerToast(`Showing ${item.label} packages`); }}
                                    className={`p-3 rounded-2xl border text-center cursor-pointer transition-all duration-300 ${
                                        activeSportFilter === item.key 
                                            ? "border-[#581db5] bg-[#FAF5FC] shadow-sm" 
                                            : "border-[#eee3fc] bg-white hover:border-[#dccaf7]"
                                    }`}
                                >
                                    <div className="text-2xl mb-1">{item.emoji}</div>
                                    <div className={`text-xs font-bold ${activeSportFilter === item.key ? "text-[#430f7a]" : "text-slate-800"}`}>{item.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === "cruises" && (
                    <div className="flex flex-wrap gap-2 mb-6">
                        {[
                            { key: "all", label: "All Cruises" },
                            { key: "ocean", label: "🌊 Ocean Cruises" },
                            { key: "river", label: "🏞️ River Voyages" },
                            { key: "luxury", label: "💎 Luxury Liners" }
                        ].map(item => (
                            <button 
                                key={item.key} 
                                onClick={() => setActiveCruiseFilter(item.key)}
                                className={`px-4 py-2 rounded-full text-xs transition-all duration-250 cursor-pointer ${
                                    activeCruiseFilter === item.key 
                                        ? "bg-[#430f7a] text-white font-extrabold border border-[#430f7a] shadow-sm" 
                                        : "bg-white text-slate-700 font-bold border border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                                }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                )}

                {activeTab === "events" && (
                    <div className="flex flex-wrap gap-2 mb-6">
                        {[
                            { key: "all", label: "All Events" },
                            { key: "concert", label: "🎵 Concerts" },
                            { key: "festival", label: "🎪 Festivals" },
                            { key: "theatre", label: "🎭 Theatre" }
                        ].map(item => (
                            <button 
                                key={item.key} 
                                onClick={() => setActiveEventFilter(item.key)}
                                className={`px-4 py-2 rounded-full text-xs transition-all duration-250 cursor-pointer ${
                                    activeEventFilter === item.key 
                                        ? "bg-[#430f7a] text-white font-extrabold border border-[#430f7a] shadow-sm" 
                                        : "bg-white text-slate-700 font-bold border border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                                }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Results Grid / List */}
            <div className="max-w-6xl mx-auto px-4 pb-24">
                <div className="flex justify-between items-center mb-6">
                    <p className="text-xs font-medium text-slate-400 tracking-widest">
                        {sortedTours.length} package{sortedTours.length !== 1 ? "s" : ""} available
                    </p>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-gray-400 tracking-widest">Sort By</span>
                        <select 
                            value={sortBy} 
                            onChange={e => setSortBy(e.target.value)} 
                            className="bg-white border border-slate-200 rounded-xl py-1.5 pl-3 pr-8 text-xs font-bold text-navy outline-none appearance-none cursor-pointer shadow-sm"
                        >
                            <option value="popular">Most Popular</option>
                            <option value="rating">Highest Rated</option>
                            <option value="price-low">Price: Low → High</option>
                            <option value="price-high">Price: High → Low</option>
                        </select>
                    </div>
                </div>

                {/* 1. Holiday Packages — Landing Page White/Purple Cards */}
                {activeTab === "holiday" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {sortedTours.map(tour => (
                            <div
                                key={tour.id}
                                className="group bg-white rounded-[24px] overflow-hidden text-left border border-[#dccaf7]/70 hover:border-[#581db5]/45 shadow-[0_12px_32px_-16px_rgba(67,15,122,0.12)] hover:shadow-[0_22px_45px_-16px_rgba(67,15,122,0.22)] transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col"
                                onClick={() => handleBooking(tour)}
                            >
                                <div className="relative h-52 overflow-hidden bg-[#faf8fd]">
                                    <img
                                        src={tour.image}
                                        alt={tour.name}
                                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                        loading="lazy"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#1b1233]/45 via-transparent to-transparent" />
                                    {tour.badge && (
                                        <span
                                            className="absolute top-3.5 right-3.5 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full tracking-wide uppercase shadow-sm"
                                            style={{ background: tour.badgeColor || "#581db5" }}
                                        >
                                            {tour.badge}
                                        </span>
                                    )}
                                    <div className="absolute bottom-3 left-3.5 inline-flex items-center gap-2 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-xs border border-[#eee3fc]">
                                        <img
                                            src={`https://flagcdn.com/w80/${(tour.countryCode || "us").toLowerCase()}.png`}
                                            alt=""
                                            className="w-4 h-3 rounded-[2px] object-cover"
                                        />
                                        <span className="text-[11px] font-bold text-[#1b1233]">{tour.destination}</span>
                                    </div>
                                </div>

                                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                                    <div>
                                        <h3 className="text-base sm:text-[17px] font-extrabold text-[#1b1233] tracking-tight group-hover:text-[#581db5] transition-colors">
                                            {tour.name}
                                        </h3>
                                        <p className="text-xs text-[#675f80] font-medium mt-1 line-clamp-2 leading-relaxed">
                                            {tour.tagline || tour.description}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-3 gap-2 text-center bg-[#faf8fd] rounded-2xl py-2.5 px-2 border border-[#eee3fc]">
                                        <div>
                                            <span className="text-[10px] text-[#675f80] font-bold uppercase block">Duration</span>
                                            <span className="text-xs text-[#1b1233] font-extrabold">{tour.days}D/{tour.nights}N</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] text-[#675f80] font-bold uppercase block">Rating</span>
                                            <span className="text-xs text-amber-600 font-extrabold">★ {Number(tour.rating || 5).toFixed(1)}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] text-[#675f80] font-bold uppercase block">From</span>
                                            <span className="text-xs text-[#008f5a] font-black">₹{tour.price.toLocaleString('en-IN')}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* 2. Sport Tours — Landing Page White/Purple Cards */}
                {activeTab === "sports" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {sortedTours.map(tour => {
                            const countryMap: Record<string, string> = { greece: "gr", romania: "ro", usa: "us", uae: "ae", australia: "au", uk: "gb" };
                            const code = countryMap[tour.country?.toLowerCase() || ""] || "us";
                            return (
                                <div
                                    key={tour.id}
                                    className="group bg-white rounded-[24px] overflow-hidden text-left border border-[#dccaf7]/70 hover:border-[#581db5]/45 shadow-[0_12px_32px_-16px_rgba(67,15,122,0.12)] hover:shadow-[0_22px_45px_-16px_rgba(67,15,122,0.22)] transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col"
                                    onClick={() => handleBooking(tour)}
                                >
                                    <div className="relative h-52 overflow-hidden bg-[#faf8fd]">
                                        <img
                                            src={tour.image}
                                            alt={tour.name}
                                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                            loading="lazy"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#1b1233]/45 via-transparent to-transparent" />
                                        <span className="absolute top-3.5 right-3.5 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full tracking-wide uppercase bg-[#00b070] shadow-sm">
                                            {tour.sport?.toUpperCase() || "SPORTS"}
                                        </span>
                                        <div className="absolute bottom-3 left-3.5 inline-flex items-center gap-2 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-xs border border-[#eee3fc]">
                                            <img
                                                src={`https://flagcdn.com/w80/${code}.png`}
                                                alt=""
                                                className="w-4 h-3 rounded-[2px] object-cover"
                                            />
                                            <span className="text-[11px] font-bold text-[#1b1233] capitalize">{tour.country}</span>
                                        </div>
                                    </div>

                                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                                        <div>
                                            <h3 className="text-base sm:text-[17px] font-extrabold text-[#1b1233] tracking-tight group-hover:text-[#581db5] transition-colors">
                                                {tour.name}
                                            </h3>
                                            <p className="text-xs text-[#675f80] font-medium mt-1 line-clamp-2 leading-relaxed">
                                                {tour.description}
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-3 gap-2 text-center bg-[#faf8fd] rounded-2xl py-2.5 px-2 border border-[#eee3fc]">
                                            <div>
                                                <span className="text-[10px] text-[#675f80] font-bold uppercase block">Event</span>
                                                <span className="text-xs text-[#1b1233] font-extrabold uppercase truncate block">{tour.sport || "Sports"}</span>
                                            </div>
                                            <div>
                                                <span className="text-[10px] text-[#675f80] font-bold uppercase block">Rating</span>
                                                <span className="text-xs text-amber-600 font-extrabold">★ {Number(tour.rating || 5).toFixed(1)}</span>
                                            </div>
                                            <div>
                                                <span className="text-[10px] text-[#675f80] font-bold uppercase block">From</span>
                                                <span className="text-xs text-[#008f5a] font-black">₹{tour.price.toLocaleString('en-IN')}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* 3. Cruises — Landing Page White/Purple Cards */}
                {activeTab === "cruises" && (
                    <div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                            {sortedTours.map(tour => {
                                const countryMap: Record<string, string> = { c1: "es", c2: "ae", c3: "at", c4: "no" };
                                const code = countryMap[tour.id] || "us";
                                return (
                                    <div
                                        key={tour.id}
                                        className="group bg-white rounded-[24px] overflow-hidden text-left border border-[#dccaf7]/70 hover:border-[#581db5]/45 shadow-[0_12px_32px_-16px_rgba(67,15,122,0.12)] hover:shadow-[0_22px_45px_-16px_rgba(67,15,122,0.22)] transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col"
                                        onClick={() => handleBooking(tour)}
                                    >
                                        <div className="relative h-52 overflow-hidden bg-[#faf8fd]">
                                            <img
                                                src={tour.image}
                                                alt={tour.name}
                                                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                                loading="lazy"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-[#1b1233]/45 via-transparent to-transparent" />
                                            <span className="absolute top-3.5 right-3.5 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full tracking-wide uppercase bg-[#581db5] shadow-sm">
                                                CRUISE
                                            </span>
                                            <div className="absolute bottom-3 left-3.5 inline-flex items-center gap-2 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-xs border border-[#eee3fc]">
                                                <img
                                                    src={`https://flagcdn.com/w80/${code}.png`}
                                                    alt=""
                                                    className="w-4 h-3 rounded-[2px] object-cover"
                                                />
                                                <span className="text-[11px] font-bold text-[#1b1233]">{tour.route}</span>
                                            </div>
                                        </div>

                                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                                            <div>
                                                <h3 className="text-base sm:text-[17px] font-extrabold text-[#1b1233] tracking-tight group-hover:text-[#581db5] transition-colors">
                                                    {tour.name}
                                                </h3>
                                                <p className="text-xs text-[#675f80] font-medium mt-1 line-clamp-2 leading-relaxed">
                                                    {tour.description}
                                                </p>
                                            </div>

                                            <div className="grid grid-cols-3 gap-2 text-center bg-[#faf8fd] rounded-2xl py-2.5 px-2 border border-[#eee3fc]">
                                                <div>
                                                    <span className="text-[10px] text-[#675f80] font-bold uppercase block">Duration</span>
                                                    <span className="text-xs text-[#1b1233] font-extrabold truncate block">{tour.duration}</span>
                                                </div>
                                                <div>
                                                    <span className="text-[10px] text-[#675f80] font-bold uppercase block">Rating</span>
                                                    <span className="text-xs text-amber-600 font-extrabold">★ {Number(tour.rating || 5).toFixed(1)}</span>
                                                </div>
                                                <div>
                                                    <span className="text-[10px] text-[#675f80] font-bold uppercase block">From</span>
                                                    <span className="text-xs text-[#008f5a] font-black">₹{tour.price.toLocaleString('en-IN')}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Multi-Port Visa Banner */}
                        <div className="bg-[#faf8fd] border border-[#dccaf7]/80 rounded-3xl p-5 flex gap-4 items-start shadow-xs">
                            <div className="text-3xl shrink-0">🛂</div>
                            <div>
                                <h4 className="font-bold text-[#1b1233] text-xs sm:text-sm mb-1">Multi-Port Visa — We Handle It All</h4>
                                <p className="text-[11px] sm:text-xs text-[#675f80] leading-relaxed font-medium">
                                    Multi-country cruises require separate transit visas for each port country. Abroad Zen&apos;s expert travel coordinators submit and secure all required port visas for you in a single unified booking.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* 4. Entertainment Events — Landing Page White/Purple Cards */}
                {activeTab === "events" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {sortedTours.map(tour => {
                            const countryMap: Record<string, string> = { uk: "gb", usa: "us" };
                            const code = countryMap[tour.country?.toLowerCase() || ""] || "us";
                            return (
                                <div
                                    key={tour.id}
                                    className="group bg-white rounded-[24px] overflow-hidden text-left border border-[#dccaf7]/70 hover:border-[#581db5]/45 shadow-[0_12px_32px_-16px_rgba(67,15,122,0.12)] hover:shadow-[0_22px_45px_-16px_rgba(67,15,122,0.22)] transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col"
                                    onClick={() => handleBooking(tour)}
                                >
                                    <div className="relative h-52 overflow-hidden bg-[#faf8fd]">
                                        <img
                                            src={tour.image}
                                            alt={tour.name}
                                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                            loading="lazy"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#1b1233]/45 via-transparent to-transparent" />
                                        {tour.badge && (
                                            <span className="absolute top-3.5 right-3.5 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full tracking-wide uppercase bg-[#581db5] shadow-sm">
                                                {tour.badge}
                                            </span>
                                        )}
                                        <div className="absolute bottom-3 left-3.5 inline-flex items-center gap-2 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-xs border border-[#eee3fc]">
                                            <img
                                                src={`https://flagcdn.com/w80/${code}.png`}
                                                alt=""
                                                className="w-4 h-3 rounded-[2px] object-cover"
                                            />
                                            <span className="text-[11px] font-bold text-[#1b1233]">{tour.venue}</span>
                                        </div>
                                    </div>

                                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                                        <div>
                                            <h3 className="text-base sm:text-[17px] font-extrabold text-[#1b1233] tracking-tight group-hover:text-[#581db5] transition-colors">
                                                {tour.name}
                                            </h3>
                                            <p className="text-xs text-[#675f80] font-medium mt-1 line-clamp-2 leading-relaxed">
                                                {tour.description}
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-3 gap-2 text-center bg-[#faf8fd] rounded-2xl py-2.5 px-2 border border-[#eee3fc]">
                                            <div>
                                                <span className="text-[10px] text-[#675f80] font-bold uppercase block">Date</span>
                                                <span className="text-xs text-[#1b1233] font-extrabold">{tour.date} {tour.monthName}</span>
                                            </div>
                                            <div>
                                                <span className="text-[10px] text-[#675f80] font-bold uppercase block">Rating</span>
                                                <span className="text-xs text-amber-600 font-extrabold">★ {Number(tour.rating || 5).toFixed(1)}</span>
                                            </div>
                                            <div>
                                                <span className="text-[10px] text-[#675f80] font-bold uppercase block">From</span>
                                                <span className="text-xs text-[#008f5a] font-black">₹{tour.price.toLocaleString('en-IN')}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Tour Detail Modal */}
            {selectedTour && (
                <div
                    className="fixed inset-0 z-[999] bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto font-sans cursor-pointer"
                    onClick={() => setSelectedTour(null)}
                >
                    <div
                        className="bg-white rounded-[28px] max-w-2xl w-full p-4 sm:p-6 relative shadow-[0_28px_70px_-15px_rgba(15,23,42,0.45)] border border-[rgba(67,15,122,0.14)] my-auto max-h-[92vh] overflow-y-auto flex flex-col cursor-default"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            onClick={() => setSelectedTour(null)}
                            aria-label="Close modal"
                            className="absolute top-6 right-6 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#1b1233] font-bold flex items-center justify-center transition-all z-20 outline-none shadow-lg border border-black/5 cursor-pointer hover:scale-105"
                        >
                            ✕
                        </button>

                        {/* Full-Bleed Luxury Banner Image Container */}
                        <div className="relative rounded-2xl overflow-hidden mb-5 border border-[rgba(67,15,122,0.12)] shadow-md bg-[#0b041c] w-full h-[220px] sm:h-[290px] shrink-0">
                            <img src={selectedTour.poster || selectedTour.image} alt={selectedTour.name} className="w-full h-full object-cover object-center" />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0b041c]/80 via-[#0b041c]/15 to-transparent pointer-events-none" />
                            <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-2 pointer-events-none">
                                <span className="text-[10.5px] font-black text-white bg-white/20 backdrop-blur-md border border-white/30 px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                                    {selectedTour.sport ? `${selectedTour.sport.toUpperCase()} TOUR` : "FEATURED PACKAGE"}
                                </span>
                                {selectedTour.days && (
                                    <span className="text-[11px] font-bold text-white/95 bg-black/45 backdrop-blur-md px-3 py-1 rounded-full border border-white/15">
                                        {selectedTour.days} Days · {selectedTour.nights} Nights
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="text-left space-y-4">
                            <div>
                                <h2 className="font-sans font-black text-xl sm:text-2xl text-[#1b1233] tracking-tight leading-snug">{selectedTour.name}</h2>
                                <p className="text-xs sm:text-[13px] text-[#64748b] font-medium mt-1.5 leading-relaxed">{selectedTour.description}</p>
                            </div>

                            <div className="grid grid-cols-2 gap-3 bg-[#faf8fd] p-4 rounded-2xl border border-[rgba(67,15,122,0.10)]">
                                <div>
                                    <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">Package Price</span>
                                    <span className="font-sans font-black text-base sm:text-lg text-[#0c1a2e]">₹{selectedTour.price?.toLocaleString('en-IN')}</span>
                                    <span className="text-[10px] text-slate-400 font-bold block">All Inclusive Cost</span>
                                </div>
                                {selectedTour.registrationFee && (
                                    <div>
                                        <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">Registration Fee</span>
                                        <span className="font-sans font-extrabold text-sm sm:text-base text-emerald-600">{selectedTour.registrationFee}</span>
                                        <span className="text-[10px] text-slate-400 font-bold block">Seat Booking Fee</span>
                                    </div>
                                )}
                            </div>

                            {selectedTour.includes && (
                                <div>
                                    <h4 className="text-[11px] font-extrabold text-[#0c1a2e] uppercase tracking-wider mb-2">Package Highlights & Inclusions:</h4>
                                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-semibold text-slate-700">
                                        {selectedTour.includes.map((inc: string, idx: number) => (
                                            <li key={idx} className="flex items-start gap-2">
                                                <span className="text-emerald-500 font-bold shrink-0 mt-0.5">✓</span>
                                                <span className="leading-snug">{inc}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-3 items-center justify-between">
                                <div className="text-xs font-bold text-slate-600 text-center sm:text-left">
                                    Organized by: <span className="text-black">{selectedTour.organizer || "Abroad Zen Verified Partner"}</span>
                                </div>
                                <a
                                    href={`https://wa.me/91${selectedTour.contactPhone || "76611989366"}?text=Hi%20Risingat%20Sports,%20I%20am%20interested%20in%20the%20${encodeURIComponent(selectedTour.name)}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="w-full sm:w-auto bg-gradient-to-r from-[#370c63] to-[#130c3a] hover:from-[#4a1285] hover:to-[#1a104f] text-white font-extrabold text-xs px-6 py-3 rounded-full flex items-center justify-center gap-2 shadow-[0_6px_20px_rgba(55,12,99,0.45)] transition-all outline-none active:scale-95 shrink-0"
                                >
                                    <span>Register & Contact (+91 76611989366)</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}




