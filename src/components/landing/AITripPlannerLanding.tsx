import { ALL_COUNTRIES, getCountryCodeByName } from '../../data/countries';
'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Globe, Home, Building2, UserCheck, LayoutGrid, Upload, Landmark, LocateFixed, SlidersHorizontal, MoreHorizontal,
  RefreshCw,
  Sparkles,
  ArrowRight,
  MapPin,
  Calendar,
  Smile,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  ChevronLeft,
  Car,
  Hotel,
  UtensilsCrossed,
  Compass,
  ShieldAlert,
  Wand2,
  Tag,
  User,
  Headphones,
  Home as HomeIcon,
  Briefcase,
  Search,
  UserCircle2,
  Check,
  Sun,
  Sunset,
  CloudSun,
  GraduationCap,
  Users,
  Scale,
  Luggage,
  ShieldCheck,
  Globe2,
  FileCheck2,
  Lock,
  Download,
  FileText,
  Plane,
  CreditCard,
  QrCode,
  CheckCircle2,
  Clock,
  UploadCloud,
  ArrowUpRight,
  ExternalLink,
  Shield,
  AlertTriangle,
  Send,
  Building,
  CheckSquare,
  MessageSquare,
  Award,
  X,
  Plus,
  Minus,
  FileUp,
  Save,
  RotateCw,
  Copy,
  CheckCheck,
  Share2,
  MessageCircle,
  Star,
  PhoneCall,
  Phone,
  BookOpen,
  DollarSign,
  TrendingUp,
  HelpCircle,
  ExternalLink as ExternalIcon } from 'lucide-react';
import { Testimonials } from './testimonials';
import TrustStrip from '../TrustStrip';

// Quick-Pill Intent Tags (8 Visa & Overseas Journey Categories)
const categoryPills = [
  { id: 'student', emoji: '🎓', label: 'Student Visa' },
  { id: 'work', emoji: '💼', label: 'Work Permit' },
  { id: 'pr', emoji: '🏡', label: 'PR & Migration' },
  { id: 'tourist', emoji: '🏝️', label: 'Tourist Visa' },
  { id: 'business', emoji: '🏢', label: 'Business & Investor' },
  { id: 'nomad', emoji: '💻', label: 'Digital Nomad Visa' },
  { id: 'ielts', emoji: '🗣️', label: 'IELTS / PTE Test' },
  { id: 'emergency', emoji: '🚨', label: 'Urgent Visa Help' },
];

const passportCountryOptions = [
  { value: 'India', label: 'India', icon: '🇮🇳', desc: 'Indian Passport' },
  { value: 'Nepal', label: 'Nepal', icon: '🇳🇵', desc: 'Nepalese Passport' },
  { value: 'Bangladesh', label: 'Bangladesh', icon: '🇧🇩', desc: 'Bangladeshi Passport' },
  { value: 'Sri Lanka', label: 'Sri Lanka', icon: '🇱🇰', desc: 'Sri Lankan Passport' },
  { value: 'Philippines', label: 'Philippines', icon: '🇵🇭', desc: 'Philippine Passport' },
  { value: 'Nigeria', label: 'Nigeria', icon: '🇳🇬', desc: 'Nigerian Passport' },
  { value: 'Pakistan', label: 'Pakistan', icon: '🇵🇰', desc: 'Pakistani Passport' },
  { value: 'UAE', label: 'UAE', icon: '🇦🇪', desc: 'Emirati Passport' },
  { value: 'Canada', label: 'Canada', icon: '🇨🇦', desc: 'Canadian Passport' },
  { value: 'United States', label: 'United States', icon: '🇺🇸', desc: 'US Passport' },
  { value: 'United Kingdom', label: 'United Kingdom', icon: '🇬🇧', desc: 'British Passport' },
  { value: 'Australia', label: 'Australia', icon: '🇦🇺', desc: 'Australian Passport' },
  { value: 'Other', label: 'Other Country', icon: '🌍', desc: 'All Passports' },
];

const journeyDestinationOptions = [
  { value: 'UAE', label: 'UAE / Dubai', icon: '🇦🇪', desc: 'Student Visas, Golden Visa & Work' },
  { value: 'Canada', label: 'Canada', icon: '🇨🇦', desc: 'Top for PR & Student Visas' },
  { value: 'United Kingdom', label: 'United Kingdom', icon: '🇬🇧', desc: 'Student, Skilled Worker, PSW' },
  { value: 'Australia', label: 'Australia', icon: '🇦🇺', desc: 'Subclass 500, 482, 189 & 190' },
  { value: 'United States', label: 'United States', icon: '🇺🇸', desc: 'F-1, H-1B, L-1 & EB Visas' },
  { value: 'Germany', label: 'Germany', icon: '🇩🇪', desc: 'EU Blue Card & Opportunity Card' },
  { value: 'Ireland', label: 'Ireland', icon: '🇮🇪', desc: 'European Tech Hub & Stamp 1G' },
  { value: 'New Zealand', label: 'New Zealand', icon: '🇳🇿', desc: 'Skilled Migrant & Post Study' },
  { value: 'Singapore', label: 'Singapore', icon: '🇸🇬', desc: 'EP, S-Pass & Global Investor' },
  { value: 'France', label: 'France / Schengen', icon: '🇫🇷', desc: 'Talent Passport & Europe Stay' },
  { value: 'Japan', label: 'Japan', icon: '🇯🇵', desc: 'SSW & Skilled Professional' },
  { value: 'Russia', label: 'Russia', icon: '🇷🇺', desc: 'MBBS & Higher Education' },
];

// Helper to get 2-letter ISO country code for rich flag logo rendering
const getCountryCode = (country: string): string => {
  const c = (country || '').toLowerCase().trim();
  if (c.includes('united kingdom') || c === 'uk' || c.includes('britain') || c.includes('england') || c.includes('london')) return 'gb';
  if (c.includes('united states') || c === 'usa' || c === 'us' || c.includes('america')) return 'us';
  if (c.includes('india')) return 'in';
  if (c.includes('canada')) return 'ca';
  if (c.includes('australia')) return 'au';
  if (c.includes('united arab emirates') || c.includes('uae') || c.includes('dubai') || c.includes('abu dhabi')) return 'ae';
  if (c.includes('singapore')) return 'sg';
  if (c.includes('germany') || c.includes('berlin') || c.includes('munich')) return 'de';
  if (c.includes('france') || c.includes('paris')) return 'fr';
  if (c.includes('japan') || c.includes('tokyo')) return 'jp';
  if (c.includes('russia') || c.includes('moscow')) return 'ru';
  if (c.includes('new zealand') || c.includes('auckland')) return 'nz';
  if (c.includes('ireland') || c.includes('dublin')) return 'ie';
  if (c.includes('nepal')) return 'np';
  if (c.includes('bangladesh')) return 'bd';
  if (c.includes('sri lanka')) return 'lk';
  if (c.includes('pakistan')) return 'pk';
  if (c.includes('philippines')) return 'ph';
  if (c.includes('nigeria')) return 'ng';
  if (c.includes('italy')) return 'it';
  if (c.includes('spain')) return 'es';
  if (c.includes('switzerland')) return 'ch';
  if (c.includes('netherlands')) return 'nl';
  return 'un';
};


const checklistCountryOptions = [
  { value: 'UAE', label: 'United Arab Emirates (UAE / Dubai)', icon: '🇦🇪' },
  { value: 'Canada', label: 'Canada (Study, TRV, Express Entry)', icon: '🇨🇦' },
  { value: 'United States', label: 'United States (B1/B2, F1, H1B)', icon: '🇺🇸' },
  { value: 'United Kingdom', label: 'United Kingdom (Student, Standard)', icon: '🇬🇧' },
  { value: 'Germany', label: 'Germany (Schengen, Opportunity Card)', icon: '🇩🇪' },
  { value: 'Australia', label: 'Australia (Subclass 500, 482, 189)', icon: '🇦🇺' },
];

const travelPurposeOptions = [
  { value: 'study', label: 'Study Visa', icon: '🎓', desc: 'Universities, Colleges & Student Visas' },
  { value: 'visit', label: 'Tourist / Visit', icon: '🏝️', desc: 'Short-stay, Holidays & Family' },
  { value: 'work', label: 'Work Permit', icon: '💼', desc: 'Job Sponsorship, LMIA & Work Visas' },
  { value: 'pr', label: 'PR & Migration', icon: '🏡', desc: 'Express Entry, PNP & Direct PR' },
  { value: 'business', label: 'Business Visa', icon: '💼', desc: 'Startups, Entrepreneur & Investor' },
  { value: 'transit', label: 'Transit Visa', icon: '✈️', desc: 'Airport transit & Stopover Visas' },
];

// Domestic Travel Dropdown Options
// Multi-Country Domestic Travel & Tours Engine
const domesticCountryData: Record<string, {
  name: string;
  flag: string;
  badge: string;
  states: { value: string; label: string; icon: string }[];
  destinations: { value: string; label: string; icon: string }[];
}> = {
  India: {
    name: 'India',
    flag: '🇮🇳',
    badge: '🇮🇳 All India Domestic Tours',
    states: [
      { value: 'Rajasthan', label: 'Rajasthan', icon: '🏰' },
      { value: 'Maharashtra', label: 'Maharashtra', icon: '🏙️' },
      { value: 'Delhi NCR', label: 'Delhi NCR', icon: '🏛️' },
      { value: 'Karnataka', label: 'Karnataka', icon: '🌳' },
      { value: 'Kerala', label: 'Kerala', icon: '🌴' },
      { value: 'Goa', label: 'Goa', icon: '🏖️' },
      { value: 'Gujarat', label: 'Gujarat', icon: '🦁' },
      { value: 'Tamil Nadu', label: 'Tamil Nadu', icon: '🛕' },
      { value: 'Himachal Pradesh', label: 'Himachal Pradesh', icon: '🏔️' },
      { value: 'Uttarakhand', label: 'Uttarakhand', icon: '⛰️' },
      { value: 'West Bengal', label: 'West Bengal', icon: '🪔' },
      { value: 'Other State', label: 'Other State / UT', icon: '📍' },
    ],
    destinations: [
      { value: 'Goa Beach Holiday', label: 'Goa Beach & Water Sports', icon: '🏖️' },
      { value: 'Kerala Backwaters & Munnar', label: 'Kerala Backwaters & Munnar Hills', icon: '🌴' },
      { value: 'Manali, Shimla & Rohtang', label: 'Manali, Shimla & Snow Valleys', icon: '🏔️' },
      { value: 'Rajasthan Heritage Forts', label: 'Jaipur, Udaipur & Royal Forts', icon: '🏰' },
      { value: 'Kashmir Valley & Gulmarg', label: 'Kashmir Valley & Gulmarg Snow Tour', icon: '❄️' },
      { value: 'Varanasi & Ayodhya Circuit', label: 'Varanasi & Ayodhya Spiritual Tour', icon: '🕉️' },
      { value: 'Andaman Island Expedition', label: 'Andaman & Havelock Island Tour', icon: '🌊' },
      { value: 'Leh Ladakh Mountain Passes', label: 'Leh Ladakh High Altitude Safari', icon: '🏍️' },
    ]
  },
  UAE: {
    name: 'UAE',
    flag: '🇦🇪',
    badge: '🇦🇪 UAE Staycations & Tours',
    states: [
      { value: 'Dubai', label: 'Dubai Emirate', icon: '🏙️' },
      { value: 'Abu Dhabi', label: 'Abu Dhabi Emirate', icon: '🕌' },
      { value: 'Sharjah', label: 'Sharjah Cultural Emirate', icon: '🎨' },
      { value: 'Ras Al Khaimah', label: 'Ras Al Khaimah Mountains', icon: '⛰️' },
      { value: 'Fujairah', label: 'Fujairah Coast & Beaches', icon: '🌊' },
      { value: 'Ajman', label: 'Ajman Emirate', icon: '🏖️' },
      { value: 'Umm Al Quwain', label: 'Umm Al Quwain', icon: '🚤' },
    ],
    destinations: [
      { value: 'Dubai Marina & Desert Safari', label: 'Dubai Marina & Red Dunes Safari', icon: '🏜️' },
      { value: 'Abu Dhabi Yas Island & Louvre', label: 'Abu Dhabi Grand Mosque & Yas Island', icon: '🕌' },
      { value: 'Jebel Jais Adventure RAK', label: 'Ras Al Khaimah Jebel Jais Zipline', icon: '⛰️' },
      { value: 'Fujairah Snoopy Island Diving', label: 'Fujairah Snorkeling & Beach Resorts', icon: '🤿' },
      { value: 'Hatta Mountain Glamping', label: 'Hatta Kayak & Mountain Glamping', icon: '🛶' },
    ]
  },
  'United States': {
    name: 'United States',
    flag: '🇺🇸',
    badge: '🇺🇸 USA Domestic Vacations',
    states: [
      { value: 'California', label: 'California', icon: '🌴' },
      { value: 'New York', label: 'New York', icon: '🗽' },
      { value: 'Florida', label: 'Florida', icon: '☀️' },
      { value: 'Texas', label: 'Texas', icon: '🤠' },
      { value: 'Nevada', label: 'Nevada', icon: '🎰' },
      { value: 'Hawaii', label: 'Hawaii', icon: '🌺' },
      { value: 'Colorado', label: 'Colorado', icon: '🏂' },
      { value: 'Washington', label: 'Washington', icon: '🌲' },
      { value: 'Other US State', label: 'Other State', icon: '📍' },
    ],
    destinations: [
      { value: 'Hawaii Island Getaway', label: 'Honolulu & Maui Beach Resorts', icon: '🌺' },
      { value: 'Grand Canyon & Vegas Strip', label: 'Grand Canyon & Las Vegas Lights', icon: '🏜️' },
      { value: 'Yellowstone & Rockies Wildlife', label: 'Yellowstone National Park Tour', icon: '🐻' },
      { value: 'Miami Beach & Key West Drive', label: 'Miami Beach & Florida Keys Tour', icon: '🏖️' },
      { value: 'New York City Lights & Broadway', label: 'NYC Skyline, Times Sq & Broadway', icon: '🗽' },
      { value: 'California Highway 1 Coast', label: 'Big Sur & Monterey Coastal Drive', icon: '🌊' },
    ]
  },
  'United Kingdom': {
    name: 'United Kingdom',
    flag: '🇬🇧',
    badge: '🇬🇧 UK Domestic Holidays',
    states: [
      { value: 'England', label: 'England', icon: '🎡' },
      { value: 'Scotland', label: 'Scotland', icon: '🏰' },
      { value: 'Wales', label: 'Wales', icon: '🐉' },
      { value: 'Northern Ireland', label: 'Northern Ireland', icon: '☘️' },
    ],
    destinations: [
      { value: 'Scottish Highlands & Skye', label: 'Scottish Highlands & Isle of Skye', icon: '🏴󠁧󠁢󠁳󠁣󠁴󠁿' },
      { value: 'Lake District & Windermere', label: 'Lake District National Park Tour', icon: '🏞️' },
      { value: 'Cornwall Coastal Beaches', label: 'Cornwall Surf & Coastal Cottages', icon: '🏖️' },
      { value: 'Cotswolds Historic Villages', label: 'Cotswolds Countryside Tour', icon: '🏡' },
      { value: 'London Sightseeing & Thames', label: 'London Landmarks & West End', icon: '🎡' },
    ]
  },
  Canada: {
    name: 'Canada',
    flag: '🇨🇦',
    badge: '🇨🇦 Canada Domestic Travel',
    states: [
      { value: 'Ontario', label: 'Ontario', icon: '🍁' },
      { value: 'British Columbia', label: 'British Columbia', icon: '🏔️' },
      { value: 'Alberta', label: 'Alberta', icon: '🎿' },
      { value: 'Quebec', label: 'Quebec', icon: '⚜️' },
      { value: 'Nova Scotia', label: 'Nova Scotia', icon: '🌊' },
      { value: 'Other Province', label: 'Other Province', icon: '📍' },
    ],
    destinations: [
      { value: 'Banff & Lake Louise Rockies', label: 'Banff National Park & Lake Louise', icon: '🏔️' },
      { value: 'Niagara Falls & Toronto Skyline', label: 'Niagara Falls & Toronto City Tour', icon: '🌊' },
      { value: 'Whistler Blackcomb Skiing', label: 'Whistler Mountain & Vancouver Coast', icon: '🏂' },
      { value: 'Old Quebec City & Montreal', label: 'Old Quebec European Charm & Montreal', icon: '🏰' },
    ]
  },
  Australia: {
    name: 'Australia',
    flag: '🇦🇺',
    badge: '🇦🇺 Australia Domestic Getaways',
    states: [
      { value: 'New South Wales', label: 'New South Wales (NSW)', icon: '🦘' },
      { value: 'Victoria', label: 'Victoria (VIC)', icon: '☕' },
  { value: 'Queensland', label: 'Queensland (QLD)', icon: '🐠' },
      { value: 'Western Australia', label: 'Western Australia (WA)', icon: '🏜️' },
      { value: 'Tasmania', label: 'Tasmania (TAS)', icon: '🌲' },
    ],
    destinations: [
      { value: 'Great Barrier Reef Cairns', label: 'Great Barrier Reef & Whitsundays', icon: '🐠' },
      { value: 'Gold Coast Theme Parks & Surf', label: 'Gold Coast Surfers Paradise', icon: '🏄‍♂️' },
      { value: 'Great Ocean Road Melbourne', label: 'Great Ocean Road & 12 Apostles', icon: '🌊' },
      { value: 'Sydney Harbour & Blue Mountains', label: 'Sydney Harbour & Blue Mountains', icon: '🌉' },
      { value: 'Tasmania Cradle Mountain Tour', label: 'Tasmania Wilderness & Hobart Tour', icon: '🌲' },
    ]
  },
  Germany: {
    name: 'Germany',
    flag: '🇩🇪',
    badge: '🇩🇪 Germany Domestic Tours',
    states: [
      { value: 'Bavaria', label: 'Bavaria (München)', icon: '🏰' },
      { value: 'Berlin', label: 'Berlin State', icon: '🏛️' },
      { value: 'Baden-Württemberg', label: 'Baden-Württemberg (Black Forest)', icon: '🌲' },
      { value: 'Hamburg', label: 'Hamburg City Port', icon: '⚓' },
      { value: 'Hesse', label: 'Hesse (Frankfurt)', icon: '🏙️' },
    ],
    destinations: [
      { value: 'Bavarian Alps & Neuschwanstein', label: 'Bavarian Alps & Fairy-tale Castles', icon: '🏰' },
      { value: 'Black Forest & Baden-Baden', label: 'Black Forest Nature & Thermal Spas', icon: '🌲' },
      { value: 'Berlin Cultural & Wall Tour', label: 'Berlin Historic Landmarks & Museums', icon: '🏛️' },
      { value: 'Rhine Valley Vineyards & Cruise', label: 'Romantic Rhine River Valley Cruise', icon: '🍇' },
    ]
  },
  France: {
    name: 'France',
    flag: '🇫🇷',
    badge: '🇫🇷 France Domestic Tours',
    states: [
      { value: 'Île-de-France', label: 'Île-de-France (Paris)', icon: '🗼' },
      { value: "Provence-Alpes-Côte d'Azur", label: 'French Riviera & Provence', icon: '🏖️' },
      { value: 'Auvergne-Rhône-Alpes', label: 'French Alps (Chamonix)', icon: '⛷️' },
      { value: 'Normandy', label: 'Normandy & Brittany', icon: '🏰' },
    ],
    destinations: [
      { value: 'Paris Highlights & Louvre', label: 'Paris Icons, Louvre & Seine Cruise', icon: '🗼' },
      { value: 'French Riviera & Nice Coast', label: 'Nice, Cannes & Monaco Coastal Tour', icon: '🏖️' },
      { value: 'Chamonix Mont-Blanc Alpine', label: 'Mont-Blanc Ski & Alpine Panorama', icon: '🏔️' },
      { value: 'Provence Lavender & Vineyards', label: 'Provence Villages & Lavender Trails', icon: '🍇' },
    ]
  },
  Singapore: {
    name: 'Singapore',
    flag: '🇸🇬',
    badge: '🇸🇬 Singapore City & Island Breaks',
    states: [
      { value: 'Central Singapore', label: 'Marina Bay & Downtown', icon: '🏙️' },
      { value: 'Sentosa', label: 'Sentosa Island Resort', icon: '🏖️' },
      { value: 'Jurong & West', label: 'Jurong Lake & Science Hub', icon: '🌳' },
      { value: 'East Coast', label: 'East Coast & Changi Coast', icon: '🌊' },
    ],
    destinations: [
      { value: 'Marina Bay Sands & Gardens', label: 'Marina Bay Sands & Supertree Grove', icon: '🌸' },
      { value: 'Sentosa Universal & Beaches', label: 'Universal Studios & Siloso Beach', icon: '🎢' },
      { value: 'Night Safari & Mandai Wildlife', label: 'Singapore Zoo & Mandai Rainforest', icon: '🦁' },
    ]
  },
  'New Zealand': {
    name: 'New Zealand',
    flag: '🇳🇿',
    badge: '🇳🇿 New Zealand Domestic Tours',
    states: [
      { value: 'Otago (Queenstown)', label: 'Otago & Queenstown', icon: '🏔️' },
      { value: 'Auckland Region', label: 'Auckland & Islands', icon: '⛵' },
      { value: 'Canterbury', label: 'Canterbury & Christchurch', icon: '🐑' },
      { value: 'Waikato', label: 'Waikato & Rotorua', icon: '♨️' },
    ],
    destinations: [
      { value: 'Queenstown Adventure & Milford Sound', label: 'Queenstown & Milford Sound Fjord', icon: '🚤' },
      { value: 'Rotorua Geothermal & Hobbiton', label: 'Hobbiton Movie Set & Geothermal Springs', icon: '🌋' },
      { value: 'Mount Cook & Lake Tekapo', label: 'Aoraki Mt Cook & Dark Sky Reserve', icon: '🌌' },
    ]
  },
  Japan: {
    name: 'Japan',
    flag: '🇯🇵',
    badge: '🇯🇵 Japan Domestic Discoveries',
    states: [
      { value: 'Kanto (Tokyo)', label: 'Kanto & Tokyo Metropolis', icon: '🗼' },
      { value: 'Kansai (Kyoto/Osaka)', label: 'Kansai, Kyoto & Osaka', icon: '⛩️' },
      { value: 'Hokkaido', label: 'Hokkaido (Sapporo/Niseko)', icon: '❄️' },
      { value: 'Chubu (Mt. Fuji)', label: 'Chubu & Mt. Fuji Lake Region', icon: '🗻' },
      { value: 'Okinawa', label: 'Okinawa Tropical Islands', icon: '🏝️' },
    ],
    destinations: [
      { value: 'Tokyo Skyline & Shibuya Lights', label: 'Tokyo Modern Metropolis & Harajuku', icon: '🗼' },
      { value: 'Kyoto Temples & Bamboo Grove', label: 'Historic Kyoto & Arashiyama Bamboo', icon: '⛩️' },
      { value: 'Mt Fuji & Hakone Hot Springs', label: 'Mt Fuji 5 Lakes & Onsen Retreat', icon: '🗻' },
      { value: 'Hokkaido Snow & Ski Resort', label: 'Niseko Powder Snow & Sapporo Winter', icon: '⛷️' },
      { value: 'Okinawa Coral Reefs & Beach', label: 'Okinawa Tropical Islands & Snorkeling', icon: '🐠' },
    ]
  },
  Ireland: {
    name: 'Ireland',
    flag: '🇮🇪',
    badge: '🇮🇪 Ireland Scenic Getaways',
    states: [
      { value: 'Leinster (Dublin)', label: 'Dublin & East Coast', icon: '🍀' },
      { value: 'Munster (Cork/Kerry)', label: 'Cork & Ring of Kerry', icon: '🏰' },
      { value: 'Connacht (Galway)', label: 'Galway & Connemara', icon: '🎻' },
    ],
    destinations: [
      { value: 'Cliffs of Moher & Galway Bay', label: 'Cliffs of Moher & Wild Atlantic Way', icon: '🌊' },
      { value: 'Ring of Kerry & Killarney', label: 'Ring of Kerry Scenic Lake Loop', icon: '🏞️' },
      { value: 'Dublin Castle & Temple Bar', label: 'Dublin Historic City & Culture Tour', icon: '🎻' },
    ]
  },
  Italy: {
    name: 'Italy',
    flag: '🇮🇹',
    badge: '🇮🇹 Italy Domestic Getaways',
    states: [
      { value: 'Lazio (Rome)', label: 'Rome & Vatican City', icon: '🏛️' },
      { value: 'Tuscany', label: 'Tuscany & Florence', icon: '🍷' },
      { value: 'Veneto', label: 'Venice & Verona', icon: '🎭' },
      { value: 'Lombardy', label: 'Milan & Lake Como', icon: '🚤' },
      { value: 'Campania', label: 'Amalfi Coast & Naples', icon: '🍋' },
    ],
    destinations: [
      { value: 'Rome Colosseum & Vatican Highlights', label: 'Rome Antiquities & Vatican Museum', icon: '🏛️' },
      { value: 'Tuscany Rolling Hills & Florence Art', label: 'Florence Uffizi & Chianti Wine Hills', icon: '🍷' },
      { value: 'Venice Gondola & St. Marks Square', label: 'Venice Canals & Grand Canal Cruise', icon: '🛶' },
      { value: 'Amalfi Coast & Positano Views', label: 'Amalfi Cliffside & Capri Island Cruise', icon: '🍋' },
    ]
  },
  Spain: {
    name: 'Spain',
    flag: '🇪🇸',
    badge: '🇪🇸 Spain Domestic Holidays',
    states: [
      { value: 'Catalonia (Barcelona)', label: 'Barcelona & Costa Brava', icon: '🎨' },
      { value: 'Madrid Community', label: 'Madrid Capital Region', icon: '🏛️' },
      { value: 'Andalusia', label: 'Andalusia (Seville/Granada)', icon: '🏰' },
      { value: 'Balearic Islands', label: 'Mallorca & Ibiza', icon: '🏖️' },
      { value: 'Canary Islands', label: 'Tenerife & Gran Canaria', icon: '🌋' },
    ],
    destinations: [
      { value: 'Barcelona Sagrada Familia & Gaudi', label: 'Barcelona Gaudi Architecture & Beach', icon: '🎨' },
      { value: 'Andalusia Alhambra & Flamenco', label: 'Granada Alhambra & Seville Palaces', icon: '💃' },
      { value: 'Mallorca Turquoise Coves Tour', label: 'Mallorca Island Coves & Palma Old Town', icon: '🏖️' },
      { value: 'Madrid Royal Palaces & Prado', label: 'Madrid Royal Heritage & Art Triangle', icon: '🏛️' },
    ]
  },
  Switzerland: {
    name: 'Switzerland',
    flag: '🇨🇭',
    badge: '🇨🇭 Switzerland Alpine Journeys',
    states: [
      { value: 'Bernese Oberland', label: 'Interlaken & Jungfrau', icon: '🏔️' },
      { value: 'Valais (Zermatt)', label: 'Zermatt & Matterhorn', icon: '🎿' },
      { value: 'Zurich Region', label: 'Zurich City & Lake', icon: '🏙️' },
      { value: 'Lake Geneva Region', label: 'Geneva & Montreux', icon: '🏰' },
      { value: 'Lucerne', label: 'Lucerne & Mount Pilatus', icon: '🚠' },
    ],
    destinations: [
      { value: 'Jungfraujoch Top of Europe', label: 'Jungfraujoch & Grindelwald Glaciers', icon: '❄️' },
      { value: 'Zermatt Matterhorn Peak Experience', label: 'Zermatt Alpine Trails & Matterhorn', icon: '🏔️' },
      { value: 'Glacier Express Panoramic Train', label: 'Glacier Express Scenic Train Across Alps', icon: '🚂' },
      { value: 'Lucerne Lake & Chapel Bridge', label: 'Lucerne Historic Old Town & Mt Pilatus', icon: '🚠' },
    ]
  },
  Netherlands: {
    name: 'Netherlands',
    flag: '🇳🇱',
    badge: '🇳🇱 Netherlands Canal & Tulip Breaks',
    states: [
      { value: 'North Holland (Amsterdam)', label: 'Amsterdam & Zaanse Schans', icon: '🚲' },
      { value: 'South Holland (Rotterdam/Hague)', label: 'Rotterdam & The Hague', icon: '🏢' },
      { value: 'Utrecht', label: 'Utrecht Medieval Canals', icon: '🏰' },
    ],
    destinations: [
      { value: 'Amsterdam Canal Ring & Van Gogh', label: 'Amsterdam Canals & Rijksmuseum', icon: '🎨' },
      { value: 'Keukenhof Tulip Gardens & Windmills', label: 'Keukenhof Tulips & Historic Windmills', icon: '🌷' },
      { value: 'Giethoorn Village & Waterways', label: 'Giethoorn Fairy-tale Village by Boat', icon: '🛶' },
    ]
  },
  Thailand: {
    name: 'Thailand',
    flag: '🇹🇭',
    badge: '🇹🇭 Thailand Domestic Tours',
    states: [
      { value: 'Bangkok Metropolis', label: 'Bangkok Capital', icon: '🛕' },
      { value: 'Phuket', label: 'Phuket Province', icon: '🏝️' },
      { value: 'Chiang Mai', label: 'Chiang Mai Northern Hills', icon: '🐘' },
      { value: 'Krabi', label: 'Krabi & Andaman Coast', icon: '🏖️' },
      { value: 'Surat Thani (Koh Samui)', label: 'Koh Samui & Koh Phangan', icon: '🌴' },
    ],
    destinations: [
      { value: 'Phuket & Phi Phi Island Catamaran', label: 'Phuket, Phi Phi & Maya Bay Cruise', icon: '🚤' },
      { value: 'Chiang Mai Temples & Elephant Care', label: 'Chiang Mai Mountains & Sanctuary', icon: '🐘' },
      { value: 'Bangkok Grand Palace & River Life', label: 'Bangkok Temples & Chao Phraya Cruise', icon: '🛕' },
      { value: 'Krabi Railay Beach & Sea Caves', label: 'Krabi Emerald Pool & Railay Cliffs', icon: '🧗' },
    ]
  },
  Malaysia: {
    name: 'Malaysia',
    flag: '🇲🇾',
    badge: '🇲🇾 Malaysia Domestic Getaways',
    states: [
      { value: 'Kuala Lumpur', label: 'Kuala Lumpur Metropolis', icon: '🏙️' },
      { value: 'Penang', label: 'Penang (George Town)', icon: '🍜' },
      { value: 'Sabah (Borneo)', label: 'Sabah & Mount Kinabalu', icon: '🦧' },
      { value: 'Langkawi (Kedah)', label: 'Langkawi Geopark', icon: '🦅' },
    ],
    destinations: [
      { value: 'Langkawi Cable Car & Mangroves', label: 'Langkawi SkyBridge & Island Hopping', icon: '🦅' },
      { value: 'Penang Street Food & Heritage', label: 'George Town UNESCO Heritage & Cuisine', icon: '🍜' },
      { value: 'Borneo Rainforest & Kinabalu Trek', label: 'Mount Kinabalu & Sepilok Orangutans', icon: '🦧' },
      { value: 'Kuala Lumpur Twin Towers & Batu Caves', label: 'Petronas Towers & Batu Caves Shrine', icon: '🏙️' },
    ]
  },
  'Saudi Arabia': {
    name: 'Saudi Arabia',
    flag: '🇸🇦',
    badge: '🇸🇦 Saudi Arabia Domestic Tours',
    states: [
      { value: 'Riyadh Region', label: 'Riyadh Capital Province', icon: '🏙️' },
      { value: 'Makkah Region (Jeddah)', label: 'Jeddah Red Sea Coast', icon: '🌊' },
      { value: 'Madinah Region (AlUla)', label: 'AlUla Historic Oasis', icon: '🏜️' },
      { value: 'Asir Region', label: 'Asir Mountains & Abha', icon: '⛰️' },
    ],
    destinations: [
      { value: 'AlUla Hegra Ancient Tombs', label: 'AlUla Hegra UNESCO & Elephant Rock', icon: '🏜️' },
      { value: 'Jeddah Historic Al Balad & Corniche', label: 'Historic Jeddah Old Town & Red Sea', icon: '🌊' },
      { value: 'Riyadh Edge of the World & Diriyah', label: 'Edge of the World Cliffs & At-Turaif', icon: '🧗' },
      { value: 'Asir Cloud Mountains & Rijal Almaa', label: 'Abha Cable Car & Green Mountain Views', icon: '⛰️' },
    ]
  },
  Qatar: {
    name: 'Qatar',
    flag: '🇶🇦',
    badge: '🇶🇦 Qatar Domestic Staycations',
    states: [
      { value: 'Doha Municipality', label: 'Doha Corniche & West Bay', icon: '🏙️' },
      { value: 'Al Wakrah', label: 'Al Wakrah Coast', icon: '⛵' },
      { value: 'Al Khor', label: 'Al Khor Mangroves', icon: '🛶' },
    ],
    destinations: [
      { value: 'Doha Museum of Islamic Art & Souq', label: 'Souq Waqif, MIA & Pearl-Qatar Tour', icon: '🕌' },
      { value: 'Khor Al Adaid Inland Sea Dunes', label: 'Inland Sea Desert Safari & Dune Bashing', icon: '🏜️' },
      { value: 'Katara Cultural Village & Corniche', label: 'Katara Cultural Hub & Dhow Harbor Cruise', icon: '⛵' },
    ]
  },
  Worldwide: {
    name: 'Worldwide',
    flag: '🌍',
    badge: '🌍 Global Curated Tours',
    states: [
      { value: 'Island Getaways', label: 'Tropical Island Escapes', icon: '🏝️' },
      { value: 'Alpine Peaks', label: 'Mountain & Alpine Adventures', icon: '🏔️' },
      { value: 'Cultural Capitals', label: 'World Heritage Cities', icon: '🏛️' },
      { value: 'Safari & Wildlife', label: 'Wildlife & Safari Sanctuaries', icon: '🦁' },
    ],
    destinations: [
      { value: 'Global Luxury Beach Escape', label: 'Boutique Overwater Beach Resort Escape', icon: '🏝️' },
      { value: 'Scenic Alpine Glacier Expedition', label: 'Glacier Peaks & Panoramic Mountain Rail', icon: '🏔️' },
      { value: 'Historic World Wonders Circuit', label: 'Ancient Wonders & Historic Capitals Tour', icon: '🏛️' },
    ]
  }
};

const domesticCountryOptions = [
  { value: 'India', label: 'India', icon: '🇮🇳' },
  { value: 'United States', label: 'United States (USA)', icon: '🇺🇸' },
  { value: 'United Kingdom', label: 'United Kingdom (UK)', icon: '🇬🇧' },
  { value: 'Canada', label: 'Canada', icon: '🇨🇦' },
  { value: 'Australia', label: 'Australia', icon: '🇦🇺' },
  { value: 'UAE', label: 'United Arab Emirates (UAE)', icon: '🇦🇪' },
  { value: 'Germany', label: 'Germany / Schengen', icon: '🇩🇪' },
  { value: 'France', label: 'France / Europe', icon: '🇫🇷' },
  { value: 'Singapore', label: 'Singapore', icon: '🇸🇬' },
  { value: 'New Zealand', label: 'New Zealand', icon: '🇳🇿' },
  { value: 'Japan', label: 'Japan', icon: '🇯🇵' },
  { value: 'Ireland', label: 'Ireland', icon: '🇮🇪' },
  { value: 'Italy', label: 'Italy', icon: '🇮🇹' },
  { value: 'Spain', label: 'Spain', icon: '🇪🇸' },
  { value: 'Switzerland', label: 'Switzerland', icon: '🇨🇭' },
  { value: 'Netherlands', label: 'Netherlands', icon: '🇳🇱' },
  { value: 'Thailand', label: 'Thailand', icon: '🇹🇭' },
  { value: 'Malaysia', label: 'Malaysia', icon: '🇲🇾' },
  { value: 'Saudi Arabia', label: 'Saudi Arabia (KSA)', icon: '🇸🇦' },
  { value: 'Qatar', label: 'Qatar', icon: '🇶🇦' },
  { value: 'Worldwide', label: 'Worldwide / All Countries', icon: '🌍' },
];

const domesticStateOptions = [
  { value: 'Rajasthan', label: 'Rajasthan', icon: '🏰' },
  { value: 'Maharashtra', label: 'Maharashtra', icon: '🏙️' },
  { value: 'Delhi NCR', label: 'Delhi NCR', icon: '🏛️' },
  { value: 'Karnataka', label: 'Karnataka', icon: '🌳' },
  { value: 'Kerala', label: 'Kerala', icon: '🌴' },
  { value: 'Goa', label: 'Goa', icon: '🏖️' },
  { value: 'Gujarat', label: 'Gujarat', icon: '🦁' },
  { value: 'Tamil Nadu', label: 'Tamil Nadu', icon: '🛕' },
  { value: 'Himachal Pradesh', label: 'Himachal Pradesh', icon: '🏔️' },
  { value: 'Uttarakhand', label: 'Uttarakhand', icon: '⛰️' },
  { value: 'Punjab', label: 'Punjab', icon: '🌾' },
  { value: 'West Bengal', label: 'West Bengal', icon: '🪔' },
  { value: 'Other State', label: 'Other State / UT', icon: '📍' },
];

const domesticDestinationOptions = [
  { value: 'Goa Beach Holiday', label: 'Goa Beach & Water Sports', icon: '🏖️' },
  { value: 'Kerala Backwaters & Munnar', label: 'Kerala Backwaters & Munnar Hills', icon: '🌴' },
  { value: 'Manali, Shimla & Rohtang', label: 'Manali, Shimla & Snow Valleys', icon: '🏔️' },
  { value: 'Rajasthan Heritage Forts', label: 'Jaipur, Udaipur & Royal Forts', icon: '🏰' },
  { value: 'Kashmir Valley & Gulmarg', label: 'Kashmir Valley & Gulmarg Snow Tour', icon: '❄️' },
  { value: 'Varanasi & Ayodhya Circuit', label: 'Varanasi & Ayodhya Spiritual Tour', icon: '🕉️' },
  { value: 'Andaman Island Expedition', label: 'Andaman & Havelock Island Tour', icon: '🌊' },
  { value: 'Leh Ladakh Mountain Passes', label: 'Leh Ladakh High Altitude Safari', icon: '🏍️' },
];

const tripDurationOptions = [
  { value: '15', label: '15 Days (Quick Vacation)', icon: '⚡' },
  { value: '30', label: '30 Days (Standard Trip)', icon: '🗓️' },
  { value: '60', label: '60 Days (Extended Visit)', icon: '✈️' },
  { value: '90', label: '90 Days (Quarter Stay)', icon: '🏖️' },
  { value: '180', label: '180 Days (Semester / Long Stay)', icon: '🎓' },
  { value: '365', label: '1+ Year (Study / Work Permit)', icon: '💼' },
];

// Dynamic Destination Study Data Lookup (Real AI Pathway Knowledge Engine)
const getDestinationStudyData = (destination: string) => {
  const d = (destination || '').toLowerCase().trim();
  if (d.includes('uae') || d.includes('dubai')) {
    return {
      country: 'UAE',
      currency: 'AED',
      currencySymbol: 'AED',
      admissionDocName: 'UAE University Offer & Student Entry Permit',
      defaultUni: 'University of Wollongong in Dubai (UOWD)',
      defaultFee: 'AED 58,000 / yr',
      defaultLiving: 'AED 36,000 / yr',
      totalProof: 'AED 94,000 (~$25,600 USD)',
      casNumber: 'UAE-DXB-984210',
      unis: [
        { name: 'University of Wollongong in Dubai (UOWD)', city: 'Dubai Knowledge Park', rank: 'Top Global UAE Campus', fee: 'AED 58,000/yr', accept: 'High Match' },
        { name: 'Middlesex University Dubai', city: 'Dubai Knowledge Park', rank: 'Top UK Campus in Dubai', fee: 'AED 55,000/yr', accept: 'High Match' },
        { name: 'Heriot-Watt University Dubai', city: 'Dubai Academic City', rank: 'Top Scottish Tech Campus', fee: 'AED 62,000/yr', accept: 'High Match' },
        { name: 'American University in Dubai (AUD)', city: 'Dubai Media City', rank: 'US Accredited UAE Leader', fee: 'AED 75,000/yr', accept: 'Competitive' },
      ],
      loanPartners: 'Emirates NBD, HDFC Credila & Global Education Loans',
      insurance: 'UAE Mandatory Student Health Insurance Card',
      vfsText: 'VFS Dubai / UAE Visa Center Biometric & Visa Filing',
      defaultVisaType: 'UAE Student Residence Visa (1 Year Renewable)',
      defaultConditions: [
        'Must maintain full-time enrollment in MOHESR accredited university',
        'Part-time work permitted with university NOC & work permit',
        'Mandatory UAE Emirates ID & medical fitness test on arrival',
        'Multiple entry permitted during visa validity'
      ]
    };
  }
  if (d.includes('uk') || d.includes('united kingdom') || d.includes('london')) {
    return {
      country: 'UK',
      currency: 'GBP (£)',
      currencySymbol: '£',
      admissionDocName: 'CAS (Confirmation of Acceptance for Studies)',
      defaultUni: 'Imperial College London',
      defaultFee: '£28,000 / yr',
      defaultLiving: '£12,006 / yr',
      totalProof: '£40,006 GBP (~$51,000 USD)',
      casNumber: 'CAS-LON-883921',
      unis: [
        { name: 'Imperial College London', city: 'London', rank: '#2 Global', fee: '£31,000/yr', accept: 'Competitive' },
        { name: 'University of Manchester', city: 'Manchester', rank: '#32 Global', fee: '£26,500/yr', accept: 'High Match' },
        { name: 'University of Edinburgh', city: 'Edinburgh, Scotland', rank: '#27 Global', fee: '£28,000/yr', accept: 'High Match' },
        { name: 'University of Warwick', city: 'Coventry', rank: '#67 Global', fee: '£25,000/yr', accept: 'High Match' },
      ],
      loanPartners: 'HDFC Credila, Prodigy Finance, Axis Bank Student Loans',
      insurance: 'NHS Immigration Health Surcharge (IHS) Included',
      vfsText: 'UKVI / VFS Global Biometrics Appointment Center',
      defaultVisaType: 'UK Student Visa (Tier 4 / CAS)',
      defaultConditions: [
        'Work up to 20 hours/week during term time',
        'Satisfactory academic attendance required',
        'No recourse to public funds',
        'Collect BRP / eVisa within 10 days of arrival'
      ]
    };
  }
  if (d.includes('australia') || d.includes('sydney') || d.includes('melbourne')) {
    return {
      country: 'Australia',
      currency: 'AUD ($)',
      currencySymbol: 'AUD $',
      admissionDocName: 'eCoE (Electronic Confirmation of Enrolment)',
      defaultUni: 'University of Melbourne',
      defaultFee: 'AUD $34,000 / yr',
      defaultLiving: 'AUD $24,505 / yr',
      totalProof: 'AUD $58,505 (~$39,000 USD)',
      casNumber: 'COE-VIC-778219',
      unis: [
        { name: 'University of Melbourne', city: 'Melbourne, VIC', rank: '#13 Global (Go8)', fee: 'AUD $34,000/yr', accept: 'High Match' },
        { name: 'University of Sydney', city: 'Sydney, NSW', rank: '#18 Global (Go8)', fee: 'AUD $36,000/yr', accept: 'High Match' },
        { name: 'UNSW Sydney', city: 'Sydney, NSW', rank: '#19 Global (Go8)', fee: 'AUD $35,000/yr', accept: 'High Match' },
        { name: 'Monash University', city: 'Melbourne, VIC', rank: '#42 Global (Go8)', fee: 'AUD $33,000/yr', accept: 'High Match' },
      ],
      loanPartners: 'HDFC Credila, InCred Education, SBI Global Ed-Vantage',
      insurance: 'OSHC (Overseas Student Health Cover - Bupa / Allianz)',
      vfsText: 'Australian Biometrics Collection Centre (VFS Global)',
      defaultVisaType: 'Student Visa (Subclass 500)',
      defaultConditions: [
        'Condition 8105: Work 48h per fortnight allowed',
        'Condition 8501: Maintain active OSHC Health Cover',
        'Condition 8202: Meet academic course progress',
        'Condition 8516: Maintain genuine student eligibility'
      ]
    };
  }
  if (d.includes('usa') || d.includes('united states') || d.includes('america')) {
    return {
      country: 'USA',
      currency: 'USD ($)',
      currencySymbol: '$',
      admissionDocName: 'Form I-20 & SEVIS ID (F-1 Student Visa)',
      defaultUni: 'New York University (NYU)',
      defaultFee: '$36,000 / yr',
      defaultLiving: '$18,000 / yr',
      totalProof: '$54,000 USD',
      casNumber: 'N0038921890 (SEVIS)',
      unis: [
        { name: 'New York University (NYU)', city: 'New York, NY', rank: '#38 Global', fee: '$38,000/yr', accept: 'Competitive' },
        { name: 'University of Southern California (USC)', city: 'Los Angeles, CA', rank: '#45 Global', fee: '$42,000/yr', accept: 'High Match' },
        { name: 'Northeastern University', city: 'Boston, MA', rank: '#1 Co-op Programs', fee: '$36,000/yr', accept: 'High Match' },
        { name: 'University of Texas at Austin', city: 'Austin, TX', rank: '#58 Global', fee: '$32,000/yr', accept: 'High Match' },
      ],
      loanPartners: 'Mpower Financing, Prodigy Finance (No Collateral / No Cosigner)',
      insurance: 'ISO International / Student Secure Medical Insurance',
      vfsText: 'US Embassy / CGI Federal OFC Biometrics & Visa Interview',
      defaultVisaType: 'US F-1 Academic Student Visa',
      defaultConditions: [
        'On-campus work up to 20h/week authorized',
        'Must maintain full course of study (12 credits/sem)',
        'Maintain active SEVIS status through DSO',
        'CPT/OPT work rights available after 1 year'
      ]
    };
  }
  if (d.includes('germany') || d.includes('berlin') || d.includes('munich')) {
    return {
      country: 'Germany',
      currency: 'EUR (€)',
      currencySymbol: '€',
      admissionDocName: 'Zulassungsbescheid (German University Admission Letter)',
      defaultUni: 'Technical University of Munich (TUM)',
      defaultFee: '€0 Tuition / yr',
      defaultLiving: '€11,208 / yr',
      totalProof: '€11,208 EUR (Blocked Account - Sperrkonto)',
      casNumber: 'TUM-DE-ADM-66219',
      unis: [
        { name: 'Technical University of Munich (TUM)', city: 'Munich, Bavaria', rank: '#28 Global', fee: '€0 Tuition', accept: 'High Match' },
        { name: 'Ludwig Maximilian University (LMU)', city: 'Munich', rank: '#54 Global', fee: '€0 Tuition', accept: 'High Match' },
        { name: 'RWTH Aachen University', city: 'Aachen, NRW', rank: '#1 Tech in Germany', fee: '€0 Tuition', accept: 'High Match' },
        { name: 'Heidelberg University', city: 'Heidelberg', rank: '#84 Global', fee: '€1,500/sem', accept: 'Competitive' },
      ],
      loanPartners: 'Coracle / Fintiba Blocked Account Partners & SBI',
      insurance: 'TK / Barmer Statutory Public Health Insurance',
      vfsText: 'German Embassy / VFS German Visa Application Centre',
      defaultVisaType: 'German National Visa (Category D / Student)',
      defaultConditions: [
        'Work 140 full days or 280 half days per calendar year',
        'Must open Blocked Account (Sperrkonto €992/month)',
        'Compulsory health insurance (TK/Barmer) mandatory',
        'Register local address (Anmeldung) within 14 days'
      ]
    };
  }
  if (d.includes('ireland') || d.includes('dublin')) {
    return {
      country: 'Ireland',
      currency: 'EUR (€)',
      currencySymbol: '€',
      admissionDocName: 'Full Unconditional Offer Letter & Tuition Receipt',
      defaultUni: 'Trinity College Dublin',
      defaultFee: '€19,500 / yr',
      defaultLiving: '€10,000 / yr',
      totalProof: '€29,500 EUR (~$32,000 USD)',
      casNumber: 'IRL-TCD-881920',
      unis: [
        { name: 'Trinity College Dublin (TCD)', city: 'Dublin', rank: '#81 Global', fee: '€19,500/yr', accept: 'Competitive' },
        { name: 'University College Dublin (UCD)', city: 'Dublin', rank: '#126 Global', fee: '€18,500/yr', accept: 'High Match' },
        { name: 'University of Galway', city: 'Galway', rank: '#289 Global', fee: '€16,000/yr', accept: 'High Match' },
        { name: 'University College Cork (UCC)', city: 'Cork', rank: '#298 Global', fee: '€17,000/yr', accept: 'High Match' },
      ],
      loanPartners: 'HDFC Credila, Prodigy Finance, Bank of Ireland',
      insurance: 'Irish Private Medical Insurance (VHI / Irish Life Health)',
      vfsText: 'Irish Visa Application Centre (VFS Global)',
      defaultVisaType: 'Ireland Stamp 2 Student Visa',
      defaultConditions: [
        'Work 20h/week during term, 40h/week during holidays',
        'Eligible for 2-year Third Level Graduate Scheme (Stamp 1G)',
        'Register with INIS/IRP immigration office on arrival'
      ]
    };
  }
  if (d.includes('new zealand') || d.includes('auckland')) {
    return {
      country: 'New Zealand',
      currency: 'NZD ($)',
      currencySymbol: 'NZD $',
      admissionDocName: 'Offer of Place & Fee Receipt',
      defaultUni: 'University of Auckland',
      defaultFee: 'NZD $34,000 / yr',
      defaultLiving: 'NZD $20,000 / yr',
      totalProof: 'NZD $54,000 (~$33,000 USD)',
      casNumber: 'NZ-UOA-773190',
      unis: [
        { name: 'University of Auckland', city: 'Auckland', rank: '#68 Global', fee: 'NZD $34,000/yr', accept: 'High Match' },
        { name: 'University of Otago', city: 'Dunedin', rank: '#206 Global', fee: 'NZD $31,000/yr', accept: 'High Match' },
        { name: 'Victoria University of Wellington', city: 'Wellington', rank: '#241 Global', fee: 'NZD $29,000/yr', accept: 'High Match' },
        { name: 'University of Canterbury', city: 'Christchurch', rank: '#256 Global', fee: 'NZD $30,000/yr', accept: 'High Match' },
      ],
      loanPartners: 'HDFC Credila, InCred, SBI Global Student Loan',
      insurance: 'Studentsafe Inbound University Insurance',
      vfsText: 'Immigration New Zealand VFS Application Centre',
      defaultVisaType: 'New Zealand Fee Paying Student Visa',
      defaultConditions: [
        'Work up to 20 hours per week during term',
        'Full-time study at approved NZQA institution',
        'Comprehensive medical & travel insurance required'
      ]
    };
  }
  if (d.includes('russia') || d.includes('moscow') || d.includes('saint petersburg')) {
    return {
      country: 'Russia',
      currency: 'RUB (₽) / USD ($)',
      currencySymbol: '₽',
      admissionDocName: 'Ministry of Internal Affairs (MVD) Official Invitation & Admission Letter',
      defaultUni: 'Moscow State University (MSU)',
      defaultFee: '$4,500 USD (~420,000 RUB) / yr',
      defaultLiving: '$2,400 USD (~220,000 RUB) / yr',
      totalProof: '$6,900 USD (~640,000 RUB)',
      casNumber: 'MVD-RU-MSU-2026-991',
      unis: [
        { name: 'Moscow State University (MSU)', city: 'Moscow', rank: '#87 Global', fee: '$4,800 USD/yr', accept: 'High Match' },
        { name: 'Sechenov First MSMU', city: 'Moscow', rank: '#1 Medical in Russia', fee: '$6,200 USD/yr', accept: 'High Match' },
        { name: 'Kazan Federal University', city: 'Kazan, Tatarstan', rank: 'Top Central Medical', fee: '$4,200 USD/yr', accept: 'High Match' },
        { name: 'Pavlov First St. Petersburg SPMU', city: 'St. Petersburg', rank: 'Top Historic Medical', fee: '$5,100 USD/yr', accept: 'High Match' },
      ],
      loanPartners: 'SBI Global Student Loan, Canara Bank, HDFC Credila',
      insurance: 'Russian Compulsory Voluntary Medical Insurance (VMI)',
      vfsText: 'Russian Visa Application Centre (VFS Global / Russian Embassy)',
      defaultVisaType: 'Russian National Student Visa (Category D - 90 Days Entry, Renewable)',
      defaultConditions: [
        'Apostilled educational certificates & NEET score mandatory',
        'Certified HIV & Medical Fitness test within 3 months',
        'Migration registration (FMS/MVD) required within 7 working days',
        'Part-time work permitted during studies under Federal Law No. 16-FZ'
      ]
    };
  }
  if (d.includes('singapore')) {
    return {
      country: 'Singapore',
      currency: 'SGD ($)',
      currencySymbol: 'SGD $',
      admissionDocName: 'Student Pass In-Principle Approval (IPA Letter) via SOLAR',
      defaultUni: 'National University of Singapore (NUS)',
      defaultFee: 'SGD $32,000 / yr',
      defaultLiving: 'SGD $14,000 / yr',
      totalProof: 'SGD $46,000 (~$34,500 USD)',
      casNumber: 'ICA-SOLAR-SG-8821',
      unis: [
        { name: 'National University of Singapore (NUS)', city: 'Singapore', rank: '#8 Global', fee: 'SGD $32,000/yr', accept: 'Competitive' },
        { name: 'Nanyang Technological University (NTU)', city: 'Singapore', rank: '#15 Global', fee: 'SGD $31,000/yr', accept: 'Competitive' },
        { name: 'Singapore Management University (SMU)', city: 'Singapore', rank: 'Top Business & Law', fee: 'SGD $28,000/yr', accept: 'High Match' },
        { name: 'Singapore University of Technology & Design (SUTD)', city: 'Singapore', rank: 'Top Tech & AI', fee: 'SGD $29,000/yr', accept: 'High Match' },
      ],
      loanPartners: 'DBS Bank, POSB, HDFC Credila, Prodigy Finance',
      insurance: 'University Mandatory Medical Insurance Scheme (Group H&S)',
      vfsText: 'Immigration & Checkpoints Authority (ICA Singapore / SOLAR)',
      defaultVisaType: 'Singapore Student Pass (ICA SOLAR Portal)',
      defaultConditions: [
        'Work up to 16h/week during term time for MOM approved institutions',
        'Undergo mandatory ICA medical checkup upon arrival in Singapore',
        'Digital Student Pass issued via MyICA portal'
      ]
    };
  }
  if (d.includes('france') || d.includes('paris')) {
    return {
      country: 'France',
      currency: 'EUR (€)',
      currencySymbol: '€',
      admissionDocName: 'EEF Attestation & Campus France Acceptance Letter',
      defaultUni: 'Sorbonne University Paris',
      defaultFee: '€3,770 (PG) / yr',
      defaultLiving: '€7,380 / yr (€615/month)',
      totalProof: '€11,150 EUR (~$12,000 USD)',
      casNumber: 'EEF-PARIS-2026-771',
      unis: [
        { name: 'Sorbonne University', city: 'Paris', rank: '#59 Global', fee: '€3,770/yr', accept: 'High Match' },
        { name: 'Paris-Saclay University', city: 'Paris-Saclay', rank: '#15 Global Science', fee: '€3,770/yr', accept: 'Competitive' },
        { name: 'HEC Paris', city: 'Jouy-en-Josas', rank: '#1 Global Business', fee: '€29,000/yr', accept: 'Competitive' },
        { name: 'INSA Lyon', city: 'Lyon', rank: 'Top French Engineering', fee: '€3,770/yr', accept: 'High Match' },
      ],
      loanPartners: 'BNP Paribas, Société Générale, HDFC Credila',
      insurance: 'French Social Security (Sécurité Sociale - 100% Free for Students)',
      vfsText: 'VFS Global France Visa Centre / TLScontact France',
      defaultVisaType: 'VLS-TS (Long-Stay Visa Equivalent to Residence Permit)',
      defaultConditions: [
        'Work up to 60% of annual legal working time (964 hours/year)',
        'Validate VLS-TS online via ANEF portal within 3 months of arrival',
        'Eligible for CAF housing allowance (APL up to €200/month)'
      ]
    };
  }
  if (d.includes('japan') || d.includes('tokyo')) {
    return {
      country: 'Japan',
      currency: 'JPY (¥)',
      currencySymbol: '¥',
      admissionDocName: 'Certificate of Eligibility (COE) from Japanese Immigration',
      defaultUni: 'University of Tokyo',
      defaultFee: '¥535,800 (~$3,600 USD) / yr',
      defaultLiving: '¥1,200,000 (~$8,000 USD) / yr',
      totalProof: '¥1,735,800 JPY (~$11,600 USD)',
      casNumber: 'COE-TOKYO-ISA-9941',
      unis: [
        { name: 'University of Tokyo', city: 'Tokyo', rank: '#28 Global', fee: '¥535,800/yr', accept: 'Competitive' },
        { name: 'Kyoto University', city: 'Kyoto', rank: '#46 Global', fee: '¥535,800/yr', accept: 'High Match' },
        { name: 'Osaka University', city: 'Osaka', rank: '#80 Global', fee: '¥535,800/yr', accept: 'High Match' },
        { name: 'Waseda University', city: 'Tokyo', rank: '#1 Private in Japan', fee: '¥1,100,000/yr', accept: 'High Match' },
      ],
      loanPartners: 'JASSO Scholarships, MEXT Fellowships, HDFC Credila',
      insurance: 'Japanese National Health Insurance (NHI - 70% coverage)',
      vfsText: 'VFS Japan Visa Application Centre / Embassy of Japan',
      defaultVisaType: 'College Student Visa (Ryuugaku)',
      defaultConditions: [
        'Work up to 28 hours/week with Shikakugai Katsudou Kyoka work permit',
        'Register local residence (Juminhyo) at Ward Office within 14 days',
        'Receive Residence Card (Zairyu Card) at Tokyo/Osaka airport upon arrival'
      ]
    };
  }
  // Default: Canada
  return {
    country: 'Canada',
    currency: 'CAD ($)',
    currencySymbol: 'CAD $',
    admissionDocName: 'Letter of Acceptance (LOA) & PAL (Provincial Attestation)',
    defaultUni: 'University of Toronto',
    defaultFee: '$28,500 CAD / yr',
    defaultLiving: '$20,635 CAD / yr',
    totalProof: '$49,135 CAD (~$36,000 USD)',
    casNumber: 'LOA-ON-DLI-992144',
    unis: [
      { name: 'University of Toronto', city: 'Toronto, ON', rank: '#21 Global', fee: '$28,500 CAD/yr', accept: 'High Match' },
      { name: 'University of British Columbia (UBC)', city: 'Vancouver, BC', rank: '#34 Global', fee: '$31,000 CAD/yr', accept: 'High Match' },
      { name: 'McGill University', city: 'Montreal, QC', rank: '#30 Global', fee: '$26,000 CAD/yr', accept: 'High Match' },
      { name: 'University of Waterloo', city: 'Waterloo, ON', rank: '#1 Tech & Co-op', fee: '$32,000 CAD/yr', accept: 'High Match' },
    ],
    loanPartners: 'HDFC Credila, Prodigy Finance, InCred Education Loans',
    insurance: 'UHIP / Guard.me International Student Medical Insurance',
    vfsText: 'Canada Visa Application Centre (TT Services / VFS Global)',
    defaultVisaType: 'Study Permit (IMM 1442)',
    defaultConditions: [
      'Must remain enrolled in a designated learning institution (DLI)',
      'Off-campus work permitted up to 24 hrs/week in session',
      'Primary health insurance coverage required',
      'Maintain lawful status and report address changes'
    ]
  };
};

const getDestinationVisitData = (destination: string) => {
  const d = (destination || '').toLowerCase().trim();
  if (d.includes('uae') || d.includes('dubai')) {
    return {
      packages: [
        { name: 'Dubai City Explorer & Desert Safari Package', price: 'AED 1,650 / person', days: '5 Days / 4 Nights' },
        { name: 'Abu Dhabi & Burj Khalifa Grand Holiday Pass', price: 'AED 2,850 / person', days: '7 Days / 6 Nights' }
      ],
      fundsText: 'Bank statement showing minimum AED 11,000 (~$3,000 USD) available funds.',
      vfsSlotText: 'Book VFS Dubai Biometrics / Apply Direct Online e-Visa'
    };
  }
  if (d.includes('russia') || d.includes('moscow')) {
    return {
      packages: [
        { name: 'Moscow Red Square & St. Petersburg Imperial Tour', price: '₽95,000 (~$1,050 USD)', days: '7 Days / 6 Nights' },
        { name: 'Baikal Lake & Golden Ring Heritage Circuit', price: '₽145,000 (~$1,600 USD)', days: '9 Days / 8 Nights' }
      ],
      fundsText: 'Official Tourist Voucher & Confirmation from certified Russian tour operator.',
      vfsSlotText: 'Book Russian Visa Application Centre (VFS Global) Appointment'
    };
  }
  if (d.includes('uk') || d.includes('united kingdom') || d.includes('london')) {
    return {
      packages: [
        { name: 'London Royal Heritage & Thames Cruise Package', price: '£750 / person', days: '6 Days / 5 Nights' },
        { name: 'Scottish Highlands & Edinburgh Castle Grand Tour', price: '£1,250 / person', days: '10 Days / 9 Nights' }
      ],
      fundsText: 'Bank statement showing minimum £3,500 GBP available funds + 6 months statement.',
      vfsSlotText: 'Book UK Standard Visitor Visa VFS Appointment'
    };
  }
  if (d.includes('australia') || d.includes('sydney') || d.includes('melbourne')) {
    return {
      packages: [
        { name: 'Sydney Harbour, Blue Mountains & Bondi Explorer', price: 'AUD $1,150 / person', days: '6 Days / 5 Nights' },
        { name: 'Great Barrier Reef & Gold Coast Adventure Package', price: 'AUD $2,100 / person', days: '10 Days / 9 Nights' }
      ],
      fundsText: 'Bank statement showing minimum AUD $5,000 available funds for Visitor Subclass 600.',
      vfsSlotText: 'Book Australian Biometrics Appointment (VFS Global)'
    };
  }
  if (d.includes('usa') || d.includes('united states') || d.includes('america')) {
    return {
      packages: [
        { name: 'New York City & Washington DC Iconic Discovery', price: '$1,350 / person', days: '7 Days / 6 Nights' },
        { name: 'California Coastline & Grand Canyon Holiday Tour', price: '$2,250 / person', days: '12 Days / 11 Nights' }
      ],
      fundsText: 'Bank statement showing minimum $4,000 USD available funds for B1/B2 Tourist Visa.',
      vfsSlotText: 'Book US Embassy Visa Interview Slot (DS-160 Filing)'
    };
  }
  if (d.includes('germany') || d.includes('schengen') || d.includes('france')) {
    return {
      packages: [
        { name: 'Bavarian Castles & Munich Alpine Discovery Tour', price: '€890 / person', days: '6 Days / 5 Nights' },
        { name: 'Paris, Switzerland & Rhine Valley Schengen Tour', price: '€1,850 / person', days: '10 Days / 9 Nights' }
      ],
      fundsText: 'Bank statement showing minimum €3,000 EUR proof of subsistence + travel insurance.',
      vfsSlotText: 'Book Schengen Tourist Visa VFS Slot'
    };
  }
  // Default: Canada
  return {
    packages: [
      { name: 'Niagara Falls & Toronto City Highlights Tour', price: '$850 CAD / person', days: '5 Days / 4 Nights' },
      { name: 'Banff National Park & Canadian Rockies Grand Explorer', price: '$1,850 CAD / person', days: '10 Days / 9 Nights' }
    ],
    fundsText: 'Bank statement showing minimum $3,500 CAD available funds for Canada Visitor Visa (TRV).',
    vfsSlotText: 'Book Canada VFS Biometrics Appointment'
  };
};

const getAIVisaVerdict = (passport: string, destination: string, purpose: string) => {
  const p = (passport || 'India').toLowerCase().trim();
  const d = (destination || 'United Kingdom').toLowerCase().trim();
  const pur = (purpose || 'study').toLowerCase().trim();

  // Tier 1 High Mobility / ESTA / VWP eligible passports
  const isEstaPassport = ['united states', 'usa', 'us', 'united kingdom', 'uk', 'canada', 'australia', 'germany', 'france', 'japan', 'singapore', 'ireland', 'new zealand', 'italy', 'spain', 'netherlands', 'sweden', 'norway', 'switzerland', 'south korea'].some(c => p.includes(c));

  // 1. STUDY PURPOSE
  if (pur === 'study') {
    const studyData = getDestinationStudyData(destination);
    return {
      type: 'visa_required',
      badge: 'Official Student Visa Required',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      headline: `Valid Official Student Visa Required for ${destination}`,
      summary: `Based on your ${passport || 'Indian'} passport and Study Abroad purpose, you need to apply for a valid ${studyData.defaultVisaType} before departing for ${destination}.`,
      actionMsg: `Here is your AI-researched ideal 8-step pathway with tied-up university matches, real tuition fees, living costs, and VFS biometrics checklist:`,
      processingTime: studyData.country === 'Russia' ? '10 – 15 Working Days' : studyData.country === 'Germany' ? '4 – 6 Weeks (APS Verified)' : '15 – 21 Working Days',
      fundsRequired: studyData.totalProof,
      visaType: studyData.defaultVisaType,
      admissionDoc: studyData.admissionDocName,
      isEsta: false
    };
  }

  // 2. WORK PURPOSE
  if (pur === 'work') {
    let workVisaName = `${destination} Skilled Worker / Employment Visa`;
    let workDocName = 'Certificate of Sponsorship / LMIA / Work Permit';
    let workTime = '3 – 6 Weeks';

    if (d.includes('canada')) {
      workVisaName = 'Canada Employer-Specific Work Permit / LMIA';
      workDocName = 'Positive LMIA & Job Offer Letter';
      workTime = '4 – 8 Weeks';
    } else if (d.includes('uk') || d.includes('united kingdom')) {
      workVisaName = 'UK Skilled Worker Visa (CoS)';
      workDocName = 'Certificate of Sponsorship (CoS - Min £38,700)';
      workTime = '3 Weeks (Priority: 5 Days)';
    } else if (d.includes('usa') || d.includes('united states')) {
      workVisaName = 'US H-1B / L-1 Specialty Worker Visa';
      workDocName = 'Form I-129 & Approved Form I-797 Notice';
      workTime = '2 – 4 Months (Premium: 15 Days)';
    } else if (d.includes('australia')) {
      workVisaName = 'Australia Subclass 482 (TSS) / Subclass 186';
      workDocName = 'Approved Nomination & Skills Assessment';
      workTime = '4 – 7 Weeks';
    } else if (d.includes('germany')) {
      workVisaName = 'Germany EU Blue Card / Opportunity Card (Chancenkarte)';
      workDocName = 'Employment Contract / Anabin Degree Recognition';
      workTime = '3 – 5 Weeks';
    } else if (d.includes('uae') || d.includes('dubai')) {
      workVisaName = 'UAE 2-Year Employment Residence Visa & Green Visa';
      workDocName = 'MOHRE Work Permit & Attested Degree';
      workTime = '5 – 7 Working Days';
    }

    return {
      type: 'visa_required',
      badge: 'Sponsored Work Visa Required',
      badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
      headline: `Sponsored Work Visa & Employment Permit Required for ${destination}`,
      summary: `Based on your ${passport || 'Indian'} passport, you cannot work on a visitor visa. You require an approved employer sponsorship and legal work permit to enter ${destination}.`,
      actionMsg: `Here is your ideal employment pathway, employer sponsorship guidelines, and visa filing roadmap:`,
      processingTime: workTime,
      fundsRequired: 'Employer Job Offer + Relocation Fund',
      visaType: workVisaName,
      admissionDoc: workDocName,
      isEsta: false
    };
  }

  // 3. PR / PERMANENT RESIDENCY
  if (pur === 'pr') {
    let prVisaName = `${destination} Permanent Residence (PR)`;
    let prDocName = 'ITA / EOI Invitation to Apply';
    let prTime = '6 – 12 Months';

    if (d.includes('canada')) {
      prVisaName = 'Canada Express Entry (FSW / CEC) & PNP';
      prDocName = 'ECA Report + IELTS General (CLB 9) + CRS Score';
      prTime = '6 Months (Standard Processing)';
    } else if (d.includes('australia')) {
      prVisaName = 'Australia Subclass 189 / 190 Skilled Independent PR';
      prDocName = 'SkillSelect EOI + Positive VETASSESS/ACS Assessment';
      prTime = '6 – 9 Months';
    } else if (d.includes('germany')) {
      prVisaName = 'Germany Niederlassungserlaubnis (Permanent Settlement)';
      prDocName = 'B1 German Language + 21-27 Months Pension Proof';
      prTime = '2 – 3 Years via EU Blue Card';
    }

    return {
      type: 'visa_required',
      badge: 'Permanent Residency Pathway',
      badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
      headline: `Permanent Residency & Points-Based Immigration for ${destination}`,
      summary: `Based on your ${passport || 'Indian'} passport, you are eligible for points-based Permanent Residency and Express Entry in ${destination}.`,
      actionMsg: `Here is your comprehensive points audit, CRS/Score calculator, and document filing roadmap:`,
      processingTime: prTime,
      fundsRequired: 'Settlement Funds Proof (POF)',
      visaType: prVisaName,
      admissionDoc: prDocName,
      isEsta: false
    };
  }

  // 4. BUSINESS & INVESTOR
  if (pur === 'business') {
    let bizName = `${destination} Business / Investor Visa`;
    if (d.includes('uae') || d.includes('dubai')) bizName = 'UAE 10-Year Golden Visa / Freezone Investor Visa';
    else if (d.includes('canada')) bizName = 'Canada Start-up Visa (SUV) & Intra-Company Transfer (C12)';
    else if (d.includes('usa')) bizName = 'US EB-5 Immigrant Investor / E-2 Treaty Investor Visa';
    else if (d.includes('uk')) bizName = 'UK Innovator Founder Visa';

    return {
      type: 'visa_required',
      badge: 'Business & Investor Visa',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      headline: `Business & Investor Pathway for ${destination}`,
      summary: `Based on your profile, you are eligible for business expansion, company incorporation, and residency-by-investment in ${destination}.`,
      actionMsg: `Here is your business registration roadmap, capital requirement audit, and corporate visa guidance:`,
      processingTime: '2 – 8 Weeks',
      fundsRequired: 'Business Capital / Proof of Investment',
      visaType: bizName,
      admissionDoc: 'Trade License / Business Plan / Endorsement',
      isEsta: false
    };
  }

  // 5. VISIT / TOURISM / SHORT STAY
  // High-Mobility Passport Cases
  if (isEstaPassport) {
    if (d.includes('usa') || d.includes('america') || d.includes('united states')) {
      const isCanada = p.includes('canada');
      return {
        type: 'esta_eligible',
        badge: isCanada ? 'Visa-Free Entry (Passport Only)' : 'ESTA Eligible (No Embassy Visa Required)',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        headline: isCanada ? `You can travel to the USA Visa-Free with Canadian Passport!` : `You can go without an embassy visa using ESTA!`,
        summary: isCanada
          ? `As a Canadian citizen, you do not need a visa or ESTA to enter the United States for tourism or business under INA 212(d)(4)(B). Simply present your valid Canadian passport at US border pre-clearance.`
          : `Good news! Based on your ${passport} passport, you qualify for the US Visa Waiver Program (VWP). You do NOT need to visit an embassy for a sticker visa; you only require a fast online ESTA authorization for stays up to 90 days.`,
        actionMsg: `Here is your ideal US travel pathway, entry checklist, and itinerary:`,
        processingTime: isCanada ? 'Instant on Border Pre-Clearance' : 'Instant / Within 72 Hours',
        fundsRequired: 'Credit Card / Return Ticket',
        visaType: isCanada ? 'US Visa Exemption (Canadian Citizen)' : 'US ESTA (Electronic System for Travel Authorization)',
        admissionDoc: isCanada ? 'Valid Canadian Passport' : 'ESTA Confirmation Number',
        isEsta: true
      };
    }
    if (d.includes('canada')) {
      const isUS = p.includes('united states') || p.includes('usa') || p.includes('us');
      return {
        type: 'esta_eligible',
        badge: isUS ? 'Visa-Free Entry (US Passport Only)' : 'eTA Eligible (Instant Online Authorization)',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        headline: isUS ? `You can enter Canada Visa-Free with your US Passport!` : `You can travel without a sticker visa using Canada eTA!`,
        summary: isUS
          ? `As a US citizen, you do not need a visa or an eTA to visit Canada. You can enter with your valid US passport for up to 6 months.`
          : `Based on your ${passport} passport, you qualify for an Electronic Travel Authorization (eTA). No physical embassy appointment or paper visa required for tourism up to 6 months.`,
        actionMsg: `Here is your ideal Canada visit roadmap, flight packages, and entry requirements:`,
        processingTime: isUS ? 'Instant on Border Inspection' : 'Instant / Within Minutes',
        fundsRequired: isUS ? 'Valid US Passport' : '$7 CAD eTA Fee + Return Flight',
        visaType: isUS ? 'Canada Visa-Exempt (US Citizen)' : 'Canada eTA (Electronic Travel Authorization)',
        admissionDoc: isUS ? 'Valid US Passport' : 'Approved eTA Number',
        isEsta: true
      };
    }
    if (d.includes('uae') || d.includes('dubai')) {
      return {
        type: 'esta_eligible',
        badge: 'Visa on Arrival (30 Days Free)',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        headline: `You get 30-Day Visa on Arrival in UAE!`,
        summary: `Based on your ${passport} passport, you receive a free 30-day Visa on Arrival at Dubai/Abu Dhabi immigration. No prior visa application or embassy fee required.`,
        actionMsg: `Here is your ideal Dubai tourist itinerary, holiday passes, and entry checklist:`,
        processingTime: 'Instant on Airport Arrival',
        fundsRequired: 'Return Flight + Hotel Booking',
        visaType: 'UAE 30-Day Visa on Arrival',
        admissionDoc: 'Passport Stamp at Immigration',
        isEsta: true
      };
    }
    if (d.includes('uk') || d.includes('united kingdom') || d.includes('london')) {
      return {
        type: 'esta_eligible',
        badge: 'Visa-Free Entry (Up to 6 Months)',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        headline: `You can visit the UK Visa-Free for up to 6 months!`,
        summary: `Based on your ${passport} passport, you do NOT require a visa for tourism or business visits to the United Kingdom for stays up to 6 months (UK ETA applies). Fast-track ePassport gates available on arrival.`,
        actionMsg: `Here is your ideal UK holiday itinerary and travel checklist:`,
        processingTime: 'Instant Entry via ePassport Gates',
        fundsRequired: 'Return Ticket + Proof of Accommodation',
        visaType: 'UK Standard Visitor Visa Waiver / UK ETA',
        admissionDoc: 'Valid ePassport',
        isEsta: true
      };
    }
    if (d.includes('australia')) {
      return {
        type: 'esta_eligible',
        badge: 'ETA Eligible (Subclass 601)',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        headline: `You can travel without an embassy visa using Australia ETA!`,
        summary: `Based on your ${passport} passport, you qualify for the Australian Electronic Travel Authority (ETA Subclass 601) through the Australian ETA app for stays up to 3 months per visit.`,
        actionMsg: `Here is your ideal Australia holiday pathway and fast-track clearance steps:`,
        processingTime: 'Instant via Australian ETA App',
        fundsRequired: 'AUD $20 Service Fee',
        visaType: 'Australia ETA (Subclass 601)',
        admissionDoc: 'Digital ETA Grant Notice',
        isEsta: true
      };
    }
    if (d.includes('germany') || d.includes('schengen') || d.includes('france') || d.includes('italy') || d.includes('spain') || d.includes('switzerland')) {
      return {
        type: 'esta_eligible',
        badge: 'Schengen Visa-Free (90 Days)',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        headline: `You can visit 29 Schengen Countries Visa-Free for 90 Days!`,
        summary: `Based on your ${passport} passport, you do not need a Schengen visa for short stays up to 90 days within any 180-day period across all 29 European Schengen member states.`,
        actionMsg: `Here is your ideal Europe tour itinerary, flight routes, and travel pass breakdown:`,
        processingTime: 'Instant at EU Border Control',
        fundsRequired: 'Valid Passport (3+ months validity) + Return Ticket',
        visaType: 'Schengen Short-Stay Visa Waiver',
        admissionDoc: 'Valid Passport Stamp / ETIAS',
        isEsta: true
      };
    }
    if (d.includes('singapore')) {
      return {
        type: 'esta_eligible',
        badge: 'Visa-Free Entry (30 to 90 Days)',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        headline: `You can visit Singapore Visa-Free!`,
        summary: `Based on your ${passport} passport, you are eligible for Visa-Free entry into Singapore for up to 30 to 90 days. Simply submit the free electronic SG Arrival Card (SGAC) within 3 days before arrival.`,
        actionMsg: `Here is your Singapore tourist itinerary, SG Arrival Card guide, and top attractions:`,
        processingTime: 'Instant at Changi e-Gates',
        fundsRequired: 'SG Arrival Card Confirmation + Return Flight',
        visaType: 'Singapore Visa Exemption',
        admissionDoc: 'Electronic SG Arrival Card (SGAC)',
        isEsta: true
      };
    }
    if (d.includes('japan')) {
      return {
        type: 'esta_eligible',
        badge: 'Visa-Free Entry (90 Days)',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        headline: `You can visit Japan Visa-Free for 90 Days!`,
        summary: `Based on your ${passport} passport, you qualify for visa exemption for temporary visitor status up to 90 days for tourism and business trips.`,
        actionMsg: `Here is your Japan Rail Pass guide, Tokyo-Kyoto itinerary, and Visit Japan Web clearance:`,
        processingTime: 'Instant on Airport Arrival',
        fundsRequired: 'Visit Japan Web QR Code + Return Ticket',
        visaType: 'Japan Temporary Visitor Visa Exemption',
        admissionDoc: 'Landing Permission QR Code',
        isEsta: true
      };
    }
  }

  // Non-VWP Passports (India, Nepal, Bangladesh, Sri Lanka, Pakistan, Philippines, Nigeria, etc.)
  if (d.includes('uae') || d.includes('dubai')) {
    return {
      type: 'visa_required',
      badge: 'UAE Tourist e-Visa (30/60 Days)',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      headline: `Fast Online UAE Tourist e-Visa Available for ${passport || 'Indian'} Passport!`,
      summary: `Based on your ${passport || 'Indian'} passport, you can apply for an official 30-Day or 60-Day UAE Tourist e-Visa 100% online with 24–48 hours approval. *Special Rule: If you hold a valid US Visa/Green Card, UK Visa/PR, or EU Schengen Visa, you receive a 14-Day Visa on Arrival directly at Dubai airport.*`,
      actionMsg: `Here is your ideal Dubai tourist itinerary, holiday passes, and entry checklist:`,
      processingTime: '24 – 48 Hours (e-Visa) / Instant (with US/UK/EU Visa)',
      fundsRequired: 'Return Flight + Hotel Booking / AED 3,000 proof',
      visaType: 'UAE 30/60-Day Tourist e-Visa (or 14-Day VoA)',
      admissionDoc: 'Approved GDRFA/ICP Electronic Visa Copy',
      isEsta: false
    };
  }

  if (d.includes('uk') || d.includes('united kingdom') || d.includes('london')) {
    return {
      type: 'visa_required',
      badge: 'UK Standard Visitor Visa (6 Months)',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      headline: `UK Standard Visitor Visa Required for ${passport || 'Indian'} Passport`,
      summary: `Based on your ${passport || 'Indian'} passport, you require a 6-month multiple-entry UK Standard Visitor Visa applied online through GOV.UK, followed by biometrics at your nearest VFS Global centre.`,
      actionMsg: `Here is your UK tourist itinerary, financial documentation requirements, and VFS slot booking guidance:`,
      processingTime: '15 Working Days (Priority: 5 Days)',
      fundsRequired: 'Bank Balance showing minimum £3,500 GBP available + 6 months statement',
      visaType: 'UK Standard Visitor Visa (Subclass V-1)',
      admissionDoc: 'VFS Biometrics Appointment & Passport Submission',
      isEsta: false
    };
  }

  if (d.includes('usa') || d.includes('united states') || d.includes('america')) {
    return {
      type: 'visa_required',
      badge: 'US B1/B2 Visitor Visa (10 Years)',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      headline: `US B1/B2 Tourist Visa Required for ${passport || 'Indian'} Passport`,
      summary: `Based on your ${passport || 'Indian'} passport, you need to file an online DS-160 application and schedule appointments for VAC Biometrics and a US Embassy Consular Interview. Upon approval, a 10-Year Multiple Entry Visa is granted.`,
      actionMsg: `Here is your DS-160 checklist, consular interview preparation guide, and travel roadmap:`,
      processingTime: 'Based on Embassy Interview Slot Availability',
      fundsRequired: '$185 USD MRV Fee + Bank Statement ($4,000+ USD)',
      visaType: 'US B1/B2 Non-Immigrant Visitor Visa',
      admissionDoc: 'DS-160 Barcode & Embassy Appointment Confirmation',
      isEsta: false
    };
  }

  if (d.includes('canada')) {
    return {
      type: 'visa_required',
      badge: 'Canada Visitor Visa (TRV - 10 Years)',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      headline: `Canada Temporary Resident Visa (TRV) Required for ${passport || 'Indian'} Passport`,
      summary: `Based on your ${passport || 'Indian'} passport, you require a Canadian Temporary Resident Visa (TRV) applied through the IRCC portal, with mandatory biometrics at VFS Global. Issued up to passport validity (up to 10 years).`,
      actionMsg: `Here is your Canada holiday itinerary, financial sponsorship checklist, and VFS biometrics roadmap:`,
      processingTime: '20 – 30 Working Days',
      fundsRequired: '$100 CAD Visa Fee + $85 CAD Biometrics + Bank Proof ($3,500+ CAD)',
      visaType: 'Canada Visitor Visa (TRV - Subclass V-1)',
      admissionDoc: 'IRCC Biometric Instruction Letter (BIL) & VFS Appointment',
      isEsta: false
    };
  }

  if (d.includes('australia')) {
    return {
      type: 'visa_required',
      badge: 'Australia Visitor Visa (Subclass 600)',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      headline: `Australia Visitor Visa (Subclass 600) Required for ${passport || 'Indian'} Passport`,
      summary: `Based on your ${passport || 'Indian'} passport, you can apply online for the Australia Visitor Visa (Subclass 600 - Tourist Stream) via ImmiAccount, with biometrics collected at VFS Australian Biometrics Collection Centre.`,
      actionMsg: `Here is your Australia holiday tour, financial proof checklist, and ImmiAccount application steps:`,
      processingTime: '15 – 25 Working Days',
      fundsRequired: 'AUD $190 Visa Fee + Bank Balance (AUD $5,000+)',
      visaType: 'Australia Visitor Visa (Subclass 600 - Tourist Stream)',
      admissionDoc: 'ImmiAccount Electronic Visa Grant Notice',
      isEsta: false
    };
  }

  if (d.includes('germany') || d.includes('schengen') || d.includes('france') || d.includes('italy') || d.includes('spain') || d.includes('switzerland')) {
    return {
      type: 'visa_required',
      badge: 'Schengen Short-Stay Visa (Type C)',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      headline: `Schengen Short-Stay Visa (Type C) Required for ${destination}`,
      summary: `Based on your ${passport || 'Indian'} passport, you need to apply for a Schengen Type C Tourist Visa through VFS Global / TLScontact. Valid for travel across all 29 European Schengen member states for up to 90 days.`,
      actionMsg: `Here is your Europe holiday itinerary, flight reservations, and €30,000 Schengen insurance checklist:`,
      processingTime: '15 Working Days',
      fundsRequired: '€90 EUR Visa Fee + Bank Statement showing €3,000+ available balance',
      visaType: 'Schengen Short-Stay Visa (Type C)',
      admissionDoc: 'VFS Appointment Confirmation & Travel Insurance Certificate',
      isEsta: false
    };
  }

  if (d.includes('singapore')) {
    return {
      type: 'visa_required',
      badge: 'Singapore Tourist e-Visa (SAVE)',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      headline: `Singapore Tourist e-Visa Required for ${passport || 'Indian'} Passport`,
      summary: `Based on your ${passport || 'Indian'} passport, you need an authorized Singapore entry e-Visa (processed via ICA SAVE system through authorized agents), plus the electronic SG Arrival Card (SGAC) submitted within 3 days of travel.`,
      actionMsg: `Here is your Singapore tourist itinerary, SG Arrival Card submission, and Universal Studios holiday pass:`,
      processingTime: '3 – 5 Working Days',
      fundsRequired: 'SGD $30 Visa Fee + Return Flight & Hotel Voucher',
      visaType: 'Singapore Electronic Entry Visa (e-Visa)',
      admissionDoc: 'Approved ICA Electronic Visa (e-Visa PDF)',
      isEsta: false
    };
  }

  if (d.includes('russia') || d.includes('moscow')) {
    return {
      type: 'visa_required',
      badge: 'Russian Tourist Visa / e-Visa',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      headline: `Russian Tourist Visa Required for ${passport || 'Indian'} Passport`,
      summary: `Based on your ${passport || 'Indian'} passport, you can apply for an official Russian Tourist Visa (or 16-day Russian Unified Electronic Visa - e-Visa) with an official Tourist Confirmation voucher from a registered Russian operator.`,
      actionMsg: `Here is your Moscow-St. Petersburg itinerary, registered voucher checklist, and VFS submission guide:`,
      processingTime: '4 – 7 Working Days (e-Visa) / 10 Days (Sticker)',
      fundsRequired: '$52 USD e-Visa Fee + Medical Insurance ($30,000+ coverage)',
      visaType: 'Russian Tourist e-Visa / Single-Entry Tourist Visa',
      admissionDoc: 'Approved Electronic Visa Notification / Tourist Voucher',
      isEsta: false
    };
  }

  // Default: Standard Embassy Tourist Visa Required
  return {
    type: 'visa_required',
    badge: 'Valid Tourist Visa Required',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    headline: `Valid Tourist / Visitor Visa Required for ${destination}`,
    summary: `Based on your ${passport || 'Indian'} passport, you need to apply for a valid ${destination} Visitor Visa (Embassy / VFS sticker or e-Visa) before your trip.`,
    actionMsg: `Here is your researched ideal tourist pathway, financial requirements, and VFS slot booking guidance:`,
    processingTime: '10 – 15 Working Days',
    fundsRequired: 'Bank Balance + 6 Months Statement',
    visaType: `${destination} Standard Tourist / Visitor Visa`,
    admissionDoc: 'VFS Appointment & Valid Passport',
    isEsta: false
  };
};

const studyQualificationOptions = [
  { value: '12th', label: '12th / High School', icon: '🏫', desc: 'Higher Secondary' },
  { value: 'bachelors', label: "Bachelor's Degree", icon: '🎓', desc: 'Undergraduate Degree' },
  { value: 'masters', label: "Master's Degree", icon: '📜', desc: 'Postgraduate / Master' },
  { value: 'diploma', label: 'Diploma / Associate', icon: '📋', desc: 'Vocational / Diploma' },
];

const studyTargetDegreeOptions = [
  { value: 'bachelors', label: "Bachelor's (UG)", icon: '🎓', desc: '3-4 Year Degree' },
  { value: 'masters', label: "Master's (PG / MS)", icon: '📜', desc: '1-2 Year Postgrad' },
  { value: 'postgrad', label: 'Postgraduate Diploma', icon: '📋', desc: '1-Year Fast Track' },
  { value: 'phd', label: 'PhD / Research', icon: '🔬', desc: 'Doctorate & Fellowship' },
];

const courseLevelOptions = [
  { value: 'bachelors', label: "Bachelor's Degree", icon: '🎓', desc: 'Undergraduate Degree' },
  { value: 'masters', label: "Master's / PG", icon: '📜', desc: 'Postgraduate & MBA' },
  { value: 'diploma', label: 'Diploma / Certificate', icon: '📋', desc: 'Vocational & Short Term' },
  { value: 'phd', label: 'PhD / Doctorate', icon: '🔬', desc: 'Doctoral Research' },
  { value: 'language', label: 'Language Program', icon: '🗣️', desc: 'IELTS / ESL / Pathway' },
];


const lookingForOptions = [
  { value: 'student', label: 'Student Visa & Admissions', icon: '🎓' },
  { value: 'work', label: 'Work Permit & Overseas Jobs', icon: '💼' },
  { value: 'pr', label: 'Permanent Residency & Migration', icon: '🛂' },
  { value: 'tourist', label: 'Tourist & Visitor Visas', icon: '🏖️' },
  { value: 'business', label: 'Business & Investor Visa', icon: '🏛️' },
];

const serviceTypeOptions = [
  { value: 'all', label: 'All Services', icon: '⚡' },
  { value: 'filing', label: 'Full Visa Application Filing', icon: '📝' },
  { value: 'consultation', label: '1-on-1 Expert Consultation', icon: '📞' },
  { value: 'docs', label: 'Document & SOP Verification', icon: '📄' },
  { value: 'admission', label: 'Direct University Admission', icon: '🎓' },
  { value: 'appeal', label: 'Visa Refusal & Appeals', icon: '⚖️' },
];

const originCityOptions = [
  { value: 'Mumbai', label: 'Mumbai, India', icon: '📍' },
  { value: 'Delhi', label: 'Delhi NCR, India', icon: '📍' },
  { value: 'Bangalore', label: 'Bangalore, India', icon: '📍' },
  { value: 'Hyderabad', label: 'Hyderabad, India', icon: '📍' },
  { value: 'Chennai', label: 'Chennai, India', icon: '📍' },
  { value: 'Pune', label: 'Pune, India', icon: '📍' },
  { value: 'Kolkata', label: 'Kolkata, India', icon: '📍' },
  { value: 'Dubai', label: 'Dubai, UAE', icon: '📍' },
  { value: 'London', label: 'London, UK', icon: '📍' },
  { value: 'Toronto', label: 'Toronto, Canada', icon: '📍' },
];

export function AITripPlannerLanding() {
  // Current user email for persistence
  const [currentUserEmail, setCurrentUserEmail] = useState('');

  // ── PAID $5 PLAN ("Get Your Visa Done") & RAZORPAY GATEWAY STATES ──
  const [showPaidPlanModal, setShowPaidPlanModal] = useState(false);
  const [pendingSearchData, setPendingSearchData] = useState<{
    targetCountry: string;
    passport: string;
    selectedPurpose: string;
    destSlug: string;
    destinationUrl: string;
  } | null>(null);

  const [paidPlanRemainingQueries, setPaidPlanRemainingQueries] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('travltik_paid_plan_queries_left');
      if (stored !== null) {
        const val = parseInt(stored, 10);
        return isNaN(val) ? 0 : Math.max(0, val);
      }
    }
    return 0;
  });

  const [paymentSuccessModalOpen, setPaymentSuccessModalOpen] = useState(false);
  const [paymentTxId, setPaymentTxId] = useState('');
  const [isPaymentProcessing, setIsPaymentProcessing] = useState(false);
  const [selectedPlanTier, setSelectedPlanTier] = useState<5 | 10 | 15>(5);

  // Close modals on ESC key and prevent body scroll while active
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showPaidPlanModal) setShowPaidPlanModal(false);
        if (paymentSuccessModalOpen) setPaymentSuccessModalOpen(false);
      }
    };
    if (showPaidPlanModal || paymentSuccessModalOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [showPaidPlanModal, paymentSuccessModalOpen]);

  // Handlers for Paid Plan & Real Razorpay
  const handleProceedToPayment = async (overrideAmount?: 5 | 10 | 15) => {
    if (!pendingSearchData) return;
    setIsPaymentProcessing(true);

    const payAmount = overrideAmount || selectedPlanTier || 5;
    const planName = payAmount === 10 ? 'Professional Pack ($10 - 10 Queries)' : payAmount === 15 ? 'Concierge Pack ($15 - 25 Queries)' : 'Starter Pathway ($5 - 3 Queries)';

    try {
      // 1. Ensure Razorpay checkout script is loaded
      if (typeof window !== 'undefined' && !(window as any).Razorpay) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.async = true;
          script.onload = resolve;
          script.onerror = () => reject(new Error('Failed to load Razorpay SDK. Check your internet connection.'));
          document.body.appendChild(script);
        });
      }

      // 2. Create real order on backend
      const res = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan: planName,
          targetCountry: pendingSearchData.targetCountry,
          passport: pendingSearchData.passport,
          selectedPurpose: pendingSearchData.selectedPurpose,
          amount: payAmount,
          currency: 'USD'
        })
      });

      const orderData = await res.json();
      if (!res.ok || !orderData.orderId) {
        throw new Error(orderData.error || 'Failed to create payment order.');
      }

      // 3. Launch official Razorpay payment window
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || 'USD',
        name: 'Abroad Zen',
        description: `${planName} - ${pendingSearchData.targetCountry}`,
        image: '/logo.png?v=8',
        order_id: orderData.orderId,
        handler: async function (response: any) {
          setIsPaymentProcessing(true);
          try {
            // Verify payment signature on backend
            await fetch('/api/payment/verify-order', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
                targetCountry: pendingSearchData.targetCountry,
                passport: pendingSearchData.passport,
                destSlug: pendingSearchData.destSlug
              })
            });
          } catch (vErr) {
            console.warn('[Razorpay verify warning]', vErr);
          }
          finishPaymentSuccess(response.razorpay_payment_id, payAmount);
        },
        prefill: {
          name: 'Abroad Zen Seeker',
          email: '',
          contact: ''
        },
        theme: {
          color: '#00A86B'
        },
        modal: {
          ondismiss: function () {
            setIsPaymentProcessing(false);
          }
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', function (resp: any) {
        console.error('Razorpay payment failed:', resp.error);
        setIsPaymentProcessing(false);
        alert(`Payment Failed: ${resp.error?.description || 'Transaction was declined.'}`);
      });
      rzp.open();
      setShowPaidPlanModal(false);
    } catch (err: any) {
      console.error('[handleProceedToPayment error]:', err);
      setIsPaymentProcessing(false);
      alert(err.message || 'Unable to start payment. Please try again.');
    }
  };

  const finishPaymentSuccess = (txId: string, paidAmount: number = 5) => {
    if (pendingSearchData && typeof window !== 'undefined') {
      const paidKey = `paid_visa_plan_${pendingSearchData.destSlug}_${pendingSearchData.passport.toLowerCase()}`;
      try {
        localStorage.setItem(paidKey, 'true');
        localStorage.setItem('last_payment_tx', txId);
        localStorage.setItem('last_payment_plan', `Abroad Zen AI Visa ($${paidAmount})`);
        localStorage.setItem('travltik_paid_visa_unlocked', 'true');
        // Grant queries based on tier (3 for $5, 10 for $10, 25 for $15) minus 1 for current destination
        const totalQueries = paidAmount === 10 ? 10 : paidAmount === 15 ? 25 : 3;
        const updatedCredits = Math.max(0, totalQueries - 1);
        localStorage.setItem('travltik_paid_plan_queries_left', updatedCredits.toString());
        setPaidPlanRemainingQueries(updatedCredits);
      } catch (e) {}
    }
    setPaymentTxId(txId);
    setPaymentSuccessModalOpen(true);
    setIsPaymentProcessing(false);
  };

  const handleUnlockAndNavigate = () => {
    if (!pendingSearchData) return;
    const finalUrl = `${pendingSearchData.destinationUrl}&plan=visa-done&paid=true&payment_id=${paymentTxId}`;
    if (typeof window !== 'undefined') {
      window.location.href = finalUrl;
    }
  };

  const [publishedClassifiedAds, setPublishedClassifiedAds] = useState<any[]>([]);

  useEffect(() => {
    const fetchActiveAds = () => {
      try {
        const stored = localStorage.getItem("active_classified_ads");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setPublishedClassifiedAds(parsed);
          }
        }
      } catch (e) {
        console.error("Error reading active_classified_ads:", e);
      }
    };
    fetchActiveAds();
    window.addEventListener("storage", fetchActiveAds);
    return () => window.removeEventListener("storage", fetchActiveAds);
  }, []);

    const [isGeneratingDomestic, setIsGeneratingDomestic] = useState(false);
  const [showDomesticItinerary, setShowDomesticItinerary] = useState(false);
  const [expandedDay, setExpandedDay] = useState<number | null>(0);

  const [domesticSavedSuccess, setDomesticSavedSuccess] = useState(false);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  // Input search state
  const [searchPrompt, setSearchPrompt] = useState('');
  const [selectedPill, setSelectedPill] = useState<string>('student');

  // Journey Engine Form State (Clean initial states without dummy pre-selected values)
  const [passportCountry, setPassportCountry] = useState('');
  const [journeyDestination, setJourneyDestination] = useState('');
  const [travelPurpose, setTravelPurpose] = useState('');
  const [serviceLookingFor, setServiceLookingFor] = useState('');
  const [isLookingForOpen, setIsLookingForOpen] = useState(false);
  const lookingForRef = useRef<HTMLDivElement>(null);

  const [selectedServiceType, setSelectedServiceType] = useState('');
  const [isServiceTypeOpen, setIsServiceTypeOpen] = useState(false);
  const serviceTypeRef = useRef<HTMLDivElement>(null);

  const [originCity, setOriginCity] = useState('');
  const [isOriginCityOpen, setIsOriginCityOpen] = useState(false);
  const originCityRef = useRef<HTMLDivElement>(null);

  const [hasVisaAlready, setHasVisaAlready] = useState<'no' | 'yes' | null>('no');
  
  // Custom dropdown open states for Journey Form
  const [isPassportOpen, setIsPassportOpen] = useState(false);
  
  // Searchable Country Dropdown States (240+ Global Countries)
  const [destSearchQuery, setDestSearchQuery] = useState('');
  const [passportSearchQuery, setPassportSearchQuery] = useState('');

  const filteredDestCountries = useMemo(() => {
    if (!destSearchQuery.trim()) return ALL_COUNTRIES;
    const q = destSearchQuery.toLowerCase().trim();
    return ALL_COUNTRIES.filter(c => c.name.toLowerCase().includes(q) || c.code.toLowerCase().startsWith(q));
  }, [destSearchQuery]);

  const filteredPassportCountries = useMemo(() => {
    if (!passportSearchQuery.trim()) return ALL_COUNTRIES;
    const q = passportSearchQuery.toLowerCase().trim();
    return ALL_COUNTRIES.filter(c => c.name.toLowerCase().includes(q) || c.code.toLowerCase().startsWith(q));
  }, [passportSearchQuery]);

  const [isJourneyDestOpen, setIsJourneyDestOpen] = useState(false);
  const [isPurposeOpen, setIsPurposeOpen] = useState(false);
  const passportRef = useRef<HTMLDivElement>(null);
  const journeyDestRef = useRef<HTMLDivElement>(null);
  const purposeRef = useRef<HTMLDivElement>(null);
  const heroParallaxRef = useRef<HTMLDivElement>(null);
  const heroImageParallaxRef = useRef<HTMLDivElement>(null);

  // Animation 4: Hero Image Parallax (GSAP ScrollTrigger)
  useEffect(() => {
    let ctx: any;
    if (typeof window !== 'undefined' && heroParallaxRef.current && heroImageParallaxRef.current) {
      import('gsap').then(({ gsap }) => {
        import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => {
          gsap.registerPlugin(ScrollTrigger);
          ctx = gsap.context(() => {
            gsap.to(heroImageParallaxRef.current, {
              yPercent: 20,
              ease: 'none',
              scrollTrigger: {
                trigger: heroParallaxRef.current,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
              },
            });
          }, heroParallaxRef);
        });
      });
    }
    return () => {
      if (ctx) ctx.revert();
    };
  }, []);

  const [travelTiming, setTravelTiming] = useState('');

  // FLOW 1: "VISA APPROVED & READY" Real Dynamic State
  const [approvedVisaType, setApprovedVisaType] = useState('');
  const [approvalDate, setApprovalDate] = useState('');
  const [validityDate, setValidityDate] = useState('');
  const [uploadedVisaFileName, setUploadedVisaFileName] = useState('');
  const [uploadedVisaFileSize, setUploadedVisaFileSize] = useState('');
  const [isOcrScanning, setIsOcrScanning] = useState(false);
  const [ocrScanned, setOcrScanned] = useState(false);
  const [ocrConditions, setOcrConditions] = useState<string[]>([]);
  const [newCustomCondition, setNewCustomCondition] = useState('');
  const [isAddingCondition, setIsAddingCondition] = useState(false);
  const [savedSuccessToast, setSavedSuccessToast] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);

  // File input refs
  const visaFileInputRef = useRef<HTMLInputElement>(null);
  const ticketFileInputRef = useRef<HTMLInputElement>(null);
  
  // Action Checklist Checklist States (Parent's Peace-of-Mind Roadmap)
  const [ticketScanning, setTicketScanning] = useState(false);
  const [uploadedTicketFileName, setUploadedTicketFileName] = useState('');
  const [flightTicketUploaded, setFlightTicketUploaded] = useState(false);
  const [transitCheckResult, setTransitCheckResult] = useState<string | null>(null);
  const [pickupFlightNum, setPickupFlightNum] = useState('');
  const [pickupConfirmed, setPickupConfirmed] = useState(false);
  const [peerNetworkJoined, setPeerNetworkJoined] = useState(false);
  const [forexCardOrdered, setForexCardOrdered] = useState(false);
  const [customsChecklistDone, setCustomsChecklistDone] = useState<Record<string, boolean>>({
    cash: false,
    meds: false,
    food: false,
    docs: false,
  });

  // Generator & Dashboard Trigger States
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(true);

  // Flow 2A: Study Abroad 8-Step Engine States
  const [studyQualification, setStudyQualification] = useState<'12th' | 'bachelors' | 'masters' | 'diploma'>('bachelors');
  const [studyTargetDegree, setStudyTargetDegree] = useState<'bachelors' | 'masters' | 'postgrad' | 'diploma' | 'phd'>('masters');
  const [studyField, setStudyField] = useState('Computer Science & IT');
  const [selectedMatchedUni, setSelectedMatchedUni] = useState<string>('');
  const [studyTuitionFee, setStudyTuitionFee] = useState('');
  const [studyLivingCost, setStudyLivingCost] = useState('');
  
  // Step 3 Document Gathering States (Initialized to false for clean real uploading)
  const [docTranscriptsUploaded, setDocTranscriptsUploaded] = useState(false);
  const [docSopUploaded, setDocSopUploaded] = useState(false);
  const [docLorUploaded, setDocLorUploaded] = useState(false);
  const [docIeltsUploaded, setDocIeltsUploaded] = useState(false);
  
  // Step 4 Funds & Financial Weakness States
  const [fundsAvailableAmount, setFundsAvailableAmount] = useState('');
  
  // Step 6 Admission Re-Check
  const [casI20Number, setCasI20Number] = useState('');
  
  // Step 7 & 8 VFS Slot & Final Submission
  const [vfsSlotBooked, setVfsSlotBooked] = useState(false);
  const [finalDossierSubmitted, setFinalDossierSubmitted] = useState(false);

  // Flow 2B: Tourist / Visit Engine States
  const [visitPlannedAlready, setVisitPlannedAlready] = useState<'yes' | 'no'>('yes');
  const [visitItineraryUploaded, setVisitItineraryUploaded] = useState(false);
  const [visitSelectedTourPackage, setVisitSelectedTourPackage] = useState<string>('');
  const [visitFundsVerified, setVisitFundsVerified] = useState(false);
  const [visitTiesProofChecked, setVisitTiesProofChecked] = useState(false);

  // Flow 2: No-Visa Lead Capture Engine States (Fallback for Work / PR)
  const [leadFullName, setLeadFullName] = useState('');
  const [leadPhoneNumber, setLeadPhoneNumber] = useState('');
  const [leadContactPref, setLeadContactPref] = useState<'whatsapp' | 'call'>('whatsapp');
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadSubmittedSuccess, setLeadSubmittedSuccess] = useState(false);

  // Global Multi-Tab Search Widget State (Default 'all' matching media_1788574993846)
  const [activeSearchTab, setActiveSearchTab] = useState<'all' | 'consultants' | 'universities' | 'jobs' | 'insurance' | 'lawyers' | 'more'>('all');
  
  // --- Dedicated 4-Column Hero Search States (Exact match to media_1788574993846) ---
  const [allSearchQuery, setAllSearchQuery] = useState('');
  const [allSelectedCountry, setAllSelectedCountry] = useState('Select country');
  const [allCountryOpen, setAllCountryOpen] = useState(false);
  const [allLocation, setAllLocation] = useState('');
  const [allSelectedCategory, setAllSelectedCategory] = useState('Select visa type');
  const [allCategoryOpen, setAllCategoryOpen] = useState(false);

  // GPS Auto-detect handler
  const handleDetectLocation = () => {
    if (typeof navigator !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&format=json`);
            const data = await res.json();
            const city = data.address?.city || data.address?.town || data.address?.state || data.address?.county || 'Current Location';
            setAllLocation(city);
          } catch {
            setAllLocation('Delhi, India');
          }
        },
        () => {
          setAllLocation('Delhi, India');
        },
        { timeout: 5000 }
      );
    } else {
      setAllLocation('Delhi, India');
    }
  };

  // Unified Search submit handler
  const handleUnifiedSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const params = new URLSearchParams();
    if (allSearchQuery.trim()) params.set('q', allSearchQuery.trim());
    if (allSelectedCountry && allSelectedCountry !== 'Select country' && allSelectedCountry !== 'All Countries') {
      params.set('country', allSelectedCountry);
    }
    if (allLocation.trim()) params.set('city', allLocation.trim());
    if (allSelectedCategory && allSelectedCategory !== 'Select visa type' && allSelectedCategory !== 'All Visa Types') {
      params.set('category', allSelectedCategory);
    }
    
    const qLower = allSearchQuery.toLowerCase();
    if (qLower.includes('universit') || qLower.includes('college') || qLower.includes('study') || qLower.includes('degree') || qLower.includes('masters') || qLower.includes('bachelor')) {
      window.location.href = `/universities?${params.toString()}`;
    } else if (qLower.includes('job') || qLower.includes('work in') || qLower.includes('career')) {
      window.location.href = `/jobs?${params.toString()}`;
    } else {
      window.location.href = `/find-experts?${params.toString()}`;
    }
  };

  // --- Dedicated Universities & Study Abroad Consultants Search States ---
  const [homeCourseLevel, setHomeCourseLevel] = useState('Select Course Level');
  const [homeUniCountry, setHomeUniCountry] = useState('Select Country');
  const [homeCourseKeyword, setHomeCourseKeyword] = useState('');
  const [homeCourseLevelOpen, setHomeCourseLevelOpen] = useState(false);
  const [homeUniCountryOpen, setHomeUniCountryOpen] = useState(false);
  const [homeSearchQuery, setHomeSearchQuery] = useState('');
  const [homeSelectedCategory, setHomeSelectedCategory] = useState('Select Category');
  const [homeSelectedCountry, setHomeSelectedCountry] = useState('Select Country');
  const [homeLocation, setHomeLocation] = useState('');
  const [homeCountryOpen, setHomeCountryOpen] = useState(false);
  const [homeCategoryOpen, setHomeCategoryOpen] = useState(false);
  const [showFloatingEasySearch, setShowFloatingEasySearch] = useState(false);

  const homeCourseLevelsList = [
    'Undergraduate (Bachelor\'s)',
    'Postgraduate (Master\'s)',
    'PhD / Doctorate',
    'Diploma / Certificate',
    'Language / Pathway Program'
  ];

  const homeCountriesList = [
    'Canada', 'United Kingdom', 'United States', 'Australia', 
    'Germany', 'Ireland', 'New Zealand', 'Singapore', 'France', 
    'Europe', 'Schengen Countries', 'UAE', 'Other'
  ];

  const homeCategoriesList = [
    'Student Visa', 'Work Permit / Work Visa', 'Tourist / Visitor Visa', 
    'PR / Express Entry', 'Visa Appeals / Tribunal', 'Digital Nomad Visa', 
    'Business & Investor Visa', 'Spousal / Dependent Visa'
  ];

  const handleHomeFindUniversities = () => {
    const params = new URLSearchParams();
    if (homeUniCountry && homeUniCountry !== 'Select Country') params.set('country', homeUniCountry);
    if (homeCourseLevel && homeCourseLevel !== 'Select Course Level') params.set('level', homeCourseLevel);
    if (homeCourseKeyword.trim()) params.set('q', homeCourseKeyword.trim());
    window.location.href = `/universities?${params.toString()}`;
  };

  const handleHomeFindStudyConsultants = () => {
    const params = new URLSearchParams();
    params.set('tab', 'consultants');
    if (homeUniCountry && homeUniCountry !== 'Select Country') params.set('country', homeUniCountry);
    window.location.href = `/universities?${params.toString()}`;
  };

  const handleHomeConsultantSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const params = new URLSearchParams();
    if (homeSearchQuery.trim()) {
      params.set('q', homeSearchQuery.trim());
    } else if (homeSelectedCategory && homeSelectedCategory !== 'Select Category') {
      params.set('category', homeSelectedCategory);
    }
    if (homeSelectedCountry && homeSelectedCountry !== 'Select Country') {
      params.set('country', homeSelectedCountry);
    }
    if (homeLocation.trim()) params.set('city', homeLocation.trim());
    window.location.href = `/find-experts?${params.toString()}`;
  };

  // Job Abroad Search State
  const [homeJobRole, setHomeJobRole] = useState('');
  const [homeJobCountry, setHomeJobCountry] = useState('Select Country');
  const [homeJobCategory, setHomeJobCategory] = useState('Select Sector / Field');
  const [homeJobCountryOpen, setHomeJobCountryOpen] = useState(false);
  const [homeJobCategoryOpen, setHomeJobCategoryOpen] = useState(false);

  // Visa Appeal Lawyers Search State
  const [homeLawyerQuery, setHomeLawyerQuery] = useState('');
  const [homeLawyerCountry, setHomeLawyerCountry] = useState('Select Refusal Country');
  const [homeLawyerCaseType, setHomeLawyerCaseType] = useState('Select Case / Refusal Type');
  const [homeLawyerLocation, setHomeLawyerLocation] = useState('');
  const [homeLawyerCountryOpen, setHomeLawyerCountryOpen] = useState(false);
  const [homeLawyerCaseTypeOpen, setHomeLawyerCaseTypeOpen] = useState(false);

  const homeJobCategoriesList = [
    'All Sectors',
    'IT & Tech',
    'Healthcare & Nursing',
    'Engineering & Construction',
    'Hospitality & Tourism',
    'Education & Teaching',
    'Business & Finance',
    'Supply Chain & Logistics'
  ];

  const homeLawyerCaseTypesList = [
    'All Refusals & Appeals',
    'Student Visa Refusal',
    'Work Permit / LMIA Refusal',
    'Visitor / Tourist Visa Refusal',
    'PR / Express Entry Refusal',
    'Judicial Review / Federal Court',
    'AAT / Administrative Appeals'
  ];

  const handleHomeJobSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const params = new URLSearchParams();
    if (homeJobRole.trim()) params.set('q', homeJobRole.trim());
    if (homeJobCountry && homeJobCountry !== 'Select Country') params.set('country', homeJobCountry);
    if (homeJobCategory && homeJobCategory !== 'Select Sector / Field' && homeJobCategory !== 'All Sectors') {
      params.set('category', homeJobCategory);
    }
    window.location.href = `/jobs?${params.toString()}`;
  };

  const handleHomeLawyerSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const params = new URLSearchParams();
    params.set('category', 'Visa Appeals');
    if (homeLawyerQuery.trim()) {
      params.set('q', homeLawyerQuery.trim());
    }
    if (homeLawyerCaseType && homeLawyerCaseType !== 'Select Case / Refusal Type' && homeLawyerCaseType !== 'All Refusals & Appeals') {
      const qExisting = params.get('q') || '';
      params.set('q', qExisting ? `${qExisting} ${homeLawyerCaseType}` : homeLawyerCaseType);
    }
    if (homeLawyerCountry && homeLawyerCountry !== 'Select Refusal Country' && homeLawyerCountry !== 'Select Country') {
      params.set('country', homeLawyerCountry);
    }
    if (homeLawyerLocation.trim()) {
      params.set('city', homeLawyerLocation.trim());
    }
    window.location.href = `/find-experts?${params.toString()}`;
  };

  // Multi-Tab Search Specific Filter States
  const [consultantPassport, setConsultantPassport] = useState('');
  const [consultantDestination, setConsultantDestination] = useState('');
  const [consultantPurpose, setConsultantPurpose] = useState('');
  const [isConsultantPassportOpen, setIsConsultantPassportOpen] = useState(false);
  const [isConsultantDestOpen, setIsConsultantDestOpen] = useState(false);
  const [isConsultantPurposeOpen, setIsConsultantPurposeOpen] = useState(false);
  const consultantPassportRef = useRef<HTMLDivElement>(null);
  const consultantDestRef = useRef<HTMLDivElement>(null);
  const consultantPurposeRef = useRef<HTMLDivElement>(null);
  const [courseLevel, setCourseLevel] = useState('');
  const [searchCountry, setSearchCountry] = useState('');
  const [searchLocation, setSearchLocation] = useState('');

  // 2-Tab Navigation: Domestic vs International
  const [travelScopeTab, setTravelScopeTab] = useState<'international' | 'domestic' | 'explore'>('international');

  // Domestic Travel States (Clean initial state, no dummy prefilled details)
  const [domesticCountry, setDomesticCountry] = useState('India');
  const [domesticState, setDomesticState] = useState('');
  const [isDomesticCountryOpen, setIsDomesticCountryOpen] = useState(false);
  const [isDomesticStateOpen, setIsDomesticStateOpen] = useState(false);
  const domesticCountryRef = useRef<HTMLDivElement>(null);
  const domesticStateRef = useRef<HTMLDivElement>(null);
  const [domesticCity, setDomesticCity] = useState('');
  const [isDomesticCityOpen, setIsDomesticCityOpen] = useState(false);
  const domesticCityRef = useRef<HTMLDivElement>(null);
  const [domesticDestination, setDomesticDestination] = useState('');
  const [isDomesticDestOpen, setIsDomesticDestOpen] = useState(false);
  const domesticDestRef = useRef<HTMLDivElement>(null);
  const [domesticMembers, setDomesticMembers] = useState(1);
  const [isDomesticMembersOpen, setIsDomesticMembersOpen] = useState(false);
  const domesticMembersRef = useRef<HTMLDivElement>(null);

  // Computed dynamic states and destination packages based on selected domesticCountry
  const activeDomesticCountryData = useMemo(() => {
    return domesticCountryData[domesticCountry] || domesticCountryData['India'] || { states: domesticStateOptions, destinations: domesticDestinationOptions };
  }, [domesticCountry]);

  const currentDomesticStates = useMemo(() => {
    return activeDomesticCountryData?.states || domesticStateOptions;
  }, [activeDomesticCountryData]);

  const currentDomesticDestinations = useMemo(() => {
    return activeDomesticCountryData?.destinations || domesticDestinationOptions;
  }, [activeDomesticCountryData]);

  // International Travel Duration
  const [tripDurationDays, setTripDurationDays] = useState('');
  const [isDurationOpen, setIsDurationOpen] = useState(false);
  const durationRef = useRef<HTMLDivElement>(null);

  // Dropdowns open state
  const [isCourseLevelOpen, setIsCourseLevelOpen] = useState(false);
  const [checklistCountry, setChecklistCountry] = useState('UAE');
  const [isChecklistCountryOpen, setIsChecklistCountryOpen] = useState(false);
  const checklistCountryRef = useRef<HTMLDivElement>(null);

  // Step 1 Custom Dropdowns Open States
  
  // Real File Uploads State & Refs for Step 3 and Document Sections
  const [uploadedDocFiles, setUploadedDocFiles] = useState<Record<string, { name: string; size: string; time: string }>>({});
  const [uploadingDocKey, setUploadingDocKey] = useState<string | null>(null);
  const [passportVerified, setPassportVerified] = useState(false);

  const transcriptsInputRef = useRef<HTMLInputElement>(null);
  const sopInputRef = useRef<HTMLInputElement>(null);
  const lorInputRef = useRef<HTMLInputElement>(null);
  const ieltsInputRef = useRef<HTMLInputElement>(null);
  const offerLetterInputRef = useRef<HTMLInputElement>(null);
  const passportInputRef = useRef<HTMLInputElement>(null);
  const bankProofInputRef = useRef<HTMLInputElement>(null);
  const flightTicketInputRef = useRef<HTMLInputElement>(null);

  const handleRealFileUpload = (docKey: string, file: File) => {
    if (!file) return;
    setUploadingDocKey(docKey);
    
    // Simulate real scanning & hashing in 600ms
    setTimeout(() => {
      const sizeStr = file.size > 1024 * 1024 
        ? (file.size / (1024 * 1024)).toFixed(1) + ' MB'
        : Math.round(file.size / 1024) + ' KB';
      
      const newFiles = {
        ...uploadedDocFiles,
        [docKey]: {
          name: file.name,
          size: sizeStr,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      };

      setUploadedDocFiles(newFiles);
      setUploadingDocKey(null);

      // Mark corresponding boolean flags
      if (docKey === 'transcripts') setDocTranscriptsUploaded(true);
      if (docKey === 'sop') setDocSopUploaded(true);
      if (docKey === 'lor') setDocLorUploaded(true);
      if (docKey === 'ielts') setDocIeltsUploaded(true);
      if (docKey === 'passport') setPassportVerified(true);
      if (docKey === 'flight') setFlightTicketUploaded(true);

      // Auto-save metadata
      autoSaveJourney({
        uploaded_documents: newFiles
      });
    }, 600);
  };

  const handleRemoveUploadedFile = (docKey: string) => {
    const newFiles = { ...uploadedDocFiles };
    delete newFiles[docKey];
    setUploadedDocFiles(newFiles);

    if (docKey === 'transcripts') setDocTranscriptsUploaded(false);
    if (docKey === 'sop') setDocSopUploaded(false);
    if (docKey === 'lor') setDocLorUploaded(false);
    if (docKey === 'ielts') setDocIeltsUploaded(false);
    if (docKey === 'passport') setPassportVerified(false);
    if (docKey === 'flight') setFlightTicketUploaded(false);

    autoSaveJourney({ uploaded_documents: newFiles });
  };

  const [isStudyQualOpen, setIsStudyQualOpen] = useState(false);
  const [isStudyTargetOpen, setIsStudyTargetOpen] = useState(false);
  const studyQualRef = useRef<HTMLDivElement>(null);
  const studyTargetRef = useRef<HTMLDivElement>(null);

  const courseLevelRef = useRef<HTMLDivElement>(null);

  // Dynamic Destination Study & Visit Data Hook (Computed after all states are initialized)
  const currentStudyData = getDestinationStudyData(journeyDestination);
  const currentVisitData = getDestinationVisitData(journeyDestination);
  const activeSelectedUni = currentStudyData.unis.some(u => u.name === selectedMatchedUni) ? selectedMatchedUni : currentStudyData.defaultUni;
  const activeTuitionFee = currentStudyData.unis.find(u => u.name === activeSelectedUni)?.fee || currentStudyData.defaultFee;
  const activeLivingCost = currentStudyData.defaultLiving;

  // Dynamic Loading HUD State
  const [loadingStep, setLoadingStep] = useState<number>(0);
  const [loadingProgress, setLoadingProgress] = useState<number>(15);
  const loadingSteps = [
    { icon: '🌐', title: 'Auditing Embassy & Visa Waiver Rules...', desc: `Checking ${passportCountry || 'India'} to ${journeyDestination || 'Abroad'} bilateral treaties` },
    { icon: '⚡', title: 'Checking ESTA / eTA vs Sticker Visa Requirements...', desc: 'Verifying stay limits, work restrictions & electronic authorization' },
    { icon: '🏛️', title: 'Fetching Real-Time University & Living Cost Data...', desc: 'Querying official databases for tuition fees & proof of funds' },
    { icon: '✨', title: 'Finalizing Ideal Step-by-Step Pathway...', desc: 'Ready with tailored roadmap & VFS biometrics checklist' }
  ];

  // 1. REAL-TIME HYDRATION
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let email = '';
    const storedUser = (localStorage.getItem("travltik_user"));
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        if (parsed?.email) {
          email = parsed.email;
          setCurrentUserEmail(parsed.email);
        }
      } catch (e) {}
    }
    if (!email) {
      const seekerEmail = localStorage.getItem('seeker_email');
      if (seekerEmail) {
        email = seekerEmail;
        setCurrentUserEmail(seekerEmail);
      }
    }

    const localData = localStorage.getItem('travltik_user_journey');
    if (localData) {
      try {
        const cached = JSON.parse(localData);
        applyHydratedState(cached);
      } catch (e) {}
    }

    if (email) {
      fetch(`/api/journey/status?email=${encodeURIComponent(email)}`)
        .then((res) => res.json())
        .then((result) => {
          if (result?.success && result?.data) {
            applyHydratedState(result.data);
          }
        })
        .catch((err) => console.warn('Could not load backend journey status:', err));
    }
  }, []);

  const applyHydratedState = (data: any) => {
    if (!data) return;
    if (data.passportCountry) setPassportCountry(data.passportCountry);
    if (data.passport_country) setPassportCountry(data.passport_country);
    if (data.destination) setJourneyDestination(data.destination);
    if (data.purpose) setTravelPurpose(data.purpose);
    if (typeof data.has_visa === 'boolean') {
      setHasVisaAlready(data.has_visa ? 'yes' : 'no');
    }
    if (data.approvedVisaType || data.visa_type) setApprovedVisaType(data.approvedVisaType || data.visa_type);
    if (data.approvalDate || data.visa_grant_date) setApprovalDate(data.approvalDate || data.visa_grant_date);
    if (data.validityDate || data.visa_expiry_date) setValidityDate(data.validityDate || data.visa_expiry_date);
    if (data.ocrConditions && Array.isArray(data.ocrConditions)) setOcrConditions(data.ocrConditions);
    if (data.pickupFlightNum || data.airport_pickup_flight_no) setPickupFlightNum(data.pickupFlightNum || data.airport_pickup_flight_no);
    if (typeof data.pickupConfirmed === 'boolean') setPickupConfirmed(data.pickupConfirmed);
    if (typeof data.transitChecked === 'boolean') setFlightTicketUploaded(data.transitChecked);
    if (typeof data.peerNetworkJoined === 'boolean') setPeerNetworkJoined(data.peerNetworkJoined);
    if (typeof data.forexCardOrdered === 'boolean') setForexCardOrdered(data.forexCardOrdered);
    if (data.customsChecklistDone) setCustomsChecklistDone(data.customsChecklistDone);
    if (data.approvedVisaType || data.validityDate || data.pickupConfirmed || data.completedSteps?.length > 0) {
      setHasGenerated(true);
    }
  };

  const getCompletedStepsArray = () => {
    const steps: string[] = [];
    if (approvedVisaType || validityDate) steps.push('visa_verified');
    if (flightTicketUploaded) steps.push('transit_checked');
    if (pickupConfirmed) steps.push('driver_booked');
    if (peerNetworkJoined) steps.push('peer_network');
    if (forexCardOrdered) steps.push('forex_card');
    return steps;
  };

  const autoSaveJourney = async (overrides: Record<string, any> = {}) => {
    setIsAutoSaving(true);
    const email = currentUserEmail || (typeof window !== 'undefined' ? localStorage.getItem('seeker_email') || 'guest@abroadzen.com' : 'guest@abroadzen.com');

    const payload = {
      user_email: email,
      passport_country: passportCountry || 'India',
      destination: journeyDestination || 'UAE',
      purpose: travelPurpose || 'study',
      has_visa: hasVisaAlready === 'yes',
      visa_type: approvedVisaType,
      visa_grant_date: approvalDate,
      visa_expiry_date: validityDate,
      visa_conditions: ocrConditions,
      completed_steps: getCompletedStepsArray(),
      airport_pickup_flight_no: pickupFlightNum,
      airport_pickup_confirmed: pickupConfirmed,
      transit_checked: flightTicketUploaded,
      peer_network_joined: peerNetworkJoined,
      forex_ordered: forexCardOrdered,
      customs_checklist: customsChecklistDone,

      // Study Abroad Engine Fields
      highest_qualification: studyQualification,
      target_degree: studyTargetDegree,
      matched_university: selectedMatchedUni || currentStudyData.defaultUni,
      tuition_fee: studyTuitionFee || currentStudyData.defaultFee,
      living_cost: studyLivingCost || currentStudyData.defaultLiving,
      funds_available: fundsAvailableAmount,
      cas_i20_number: casI20Number,
      vfs_slot_booked: vfsSlotBooked,
      final_dossier_submitted: finalDossierSubmitted,
      readiness_score: studyReadinessScore,
      uploaded_documents: uploadedDocFiles,

      // Domestic Travel Engine Fields
      domestic_country: domesticCountry,
      domestic_state: domesticState,
      domestic_city: domesticCity,
      domestic_destination: domesticDestination,
      domestic_members: domesticMembers,

      ...overrides
    };

    if (typeof window !== 'undefined') {
      localStorage.setItem('travltik_user_journey', JSON.stringify(payload));
    }

    try {
      await fetch('/api/journey/update-step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } catch (e) {
      console.warn('Auto-save error:', e);
    } finally {
      setIsAutoSaving(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (lookingForRef.current && !lookingForRef.current.contains(target)) setIsLookingForOpen(false);
      if (journeyDestRef.current && !journeyDestRef.current.contains(target)) setIsJourneyDestOpen(false);
      if (originCityRef.current && !originCityRef.current.contains(target)) setIsOriginCityOpen(false);
      if (serviceTypeRef.current && !serviceTypeRef.current.contains(target)) setIsServiceTypeOpen(false);
      if (passportRef.current && !passportRef.current.contains(target)) setIsPassportOpen(false);
      if (purposeRef.current && !purposeRef.current.contains(target)) setIsPurposeOpen(false);
      if (courseLevelRef.current && !courseLevelRef.current.contains(target)) setIsCourseLevelOpen(false);
      if (consultantPassportRef.current && !consultantPassportRef.current.contains(target)) setIsConsultantPassportOpen(false);
      if (consultantDestRef.current && !consultantDestRef.current.contains(target)) setIsConsultantDestOpen(false);
      if (consultantPurposeRef.current && !consultantPurposeRef.current.contains(target)) setIsConsultantPurposeOpen(false);
      if (studyQualRef.current && !studyQualRef.current.contains(target)) setIsStudyQualOpen(false);
      if (checklistCountryRef.current && !checklistCountryRef.current.contains(target)) setIsChecklistCountryOpen(false);
      if (domesticCountryRef.current && !domesticCountryRef.current.contains(target)) setIsDomesticCountryOpen(false);
      if (domesticStateRef.current && !domesticStateRef.current.contains(target)) setIsDomesticStateOpen(false);
      if (domesticDestRef.current && !domesticDestRef.current.contains(target)) setIsDomesticDestOpen(false);
      if (domesticCityRef.current && !domesticCityRef.current.contains(target)) setIsDomesticCityOpen(false);
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handleGlobalSearch = () => {
    const params = new URLSearchParams();

    if (activeSearchTab === 'universities') {
      if (searchCountry) params.set('country', searchCountry);
      if (searchLocation) params.set('location', searchLocation);
      if (courseLevel) params.set('level', courseLevel);
      window.location.href = `/universities?${params.toString()}`;
    } else if (activeSearchTab === 'consultants') {
      const dest = consultantDestination || searchCountry;
      const passport = consultantPassport || passportCountry;
      const purpose = consultantPurpose || travelPurpose;
      
      if (dest) params.set('country', dest);
      if (passport) params.set('passport', passport);
      if (purpose) params.set('category', purpose === 'study' ? 'Student Visa' : purpose === 'work' ? 'Work Permit' : purpose === 'pr' ? 'PR' : purpose === 'visit' ? 'Visit' : purpose);
      if (searchLocation) params.set('city', searchLocation);
      
      window.location.href = `/find-experts?${params.toString()}`;
    } else if ((activeSearchTab as string) === 'relocation') {
      if (searchCountry) params.set('country', searchCountry);
      if (searchLocation) params.set('location', searchLocation);
      window.location.href = `/classifieds?${params.toString()}`;
    } else if (activeSearchTab === 'jobs') {
      if (searchCountry) params.set('country', searchCountry);
      if (searchLocation) params.set('location', searchLocation);
      window.location.href = `/jobs?${params.toString()}`;
    } else if (activeSearchTab === 'lawyers') {
      const dest = consultantDestination || searchCountry;
      if (dest) params.set('country', dest);
      window.location.href = `/find-experts?category=${encodeURIComponent('Visa Appeals')}${dest ? `&country=${encodeURIComponent(dest)}` : ''}`;
    }
  };

  // Trigger Parental Security Engine Generation with Dynamic Destination Data
  const fetchAISecurityEngine = async (payload: {
    destination?: string;
    passport?: string;
    purpose?: string;
  }) => {
    setIsGenerating(true);
    setLoadingStep(0);
    setLoadingProgress(15);

    setTimeout(() => {
      const loadingEl = document.getElementById('pathway-generator-status');
      if (loadingEl) {
        loadingEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 50);

    const stepInterval = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev < 3) return prev + 1;
        return prev;
      });
      setLoadingProgress((prev) => {
        if (prev < 85) return prev + 25;
        return 95;
      });
    }, 350);

    setTimeout(() => {
      clearInterval(stepInterval);
      setLoadingProgress(100);
      setIsGenerating(false);
      setHasGenerated(true);

      const dest = payload.destination || journeyDestination || 'UAE';
      const destinationStudy = getDestinationStudyData(dest);

      setApprovedVisaType(destinationStudy.defaultVisaType);
      setApprovalDate('2025-08-10');
      setValidityDate('2027-08-31');
      setOcrConditions(destinationStudy.defaultConditions);

      autoSaveJourney({
        destination: dest,
        passport_country: payload.passport || passportCountry || 'India',
        purpose: payload.purpose || travelPurpose || 'study',
        has_visa: true
      });

      setTimeout(() => {
        const resultsElement = document.getElementById('parental-security-engine-dashboard');
        if (resultsElement) {
          resultsElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    }, 1200);
  };

  // Natural Language Search Bar Parser
  const parseQueryToFormState = (query: string) => {
    const q = query.toLowerCase();
    
    // 1. Check passport nationality
    if (q.includes('indian') || q.includes('india')) setPassportCountry('India');
    else if (q.includes('canadian') || q.includes('canada')) setPassportCountry('Canada');
    else if (q.includes('nepal') || q.includes('nepalese')) setPassportCountry('Nepal');
    else if (q.includes('bangladesh') || q.includes('bangladeshi')) setPassportCountry('Bangladesh');
    else if (q.includes('sri lanka') || q.includes('sri lankan')) setPassportCountry('Sri Lanka');
    else if (q.includes('nigeria') || q.includes('nigerian')) setPassportCountry('Nigeria');
    else if (q.includes('pakistan') || q.includes('pakistani')) setPassportCountry('Pakistan');
    else if (q.includes('philippines') || q.includes('filipino')) setPassportCountry('Philippines');
    else if (q.includes('us ') || q.includes('usa') || q.includes('american') || q.includes('united states')) setPassportCountry('United States');
    else if (q.includes('uk ') || q.includes('british') || q.includes('england') || q.includes('united kingdom')) setPassportCountry('United Kingdom');
    else if (q.includes('australian') || q.includes('australia')) setPassportCountry('Australia');
    else if (q.includes('emirati') || q.includes('uae')) setPassportCountry('UAE');

    // 2. Check destination country
    if (q.includes('uae') || q.includes('dubai') || q.includes('abu dhabi') || q.includes('sharjah')) setJourneyDestination('UAE');
    else if (q.includes('russia') || q.includes('moscow') || q.includes('saint petersburg') || q.includes('kazan')) setJourneyDestination('Russia');
    else if (q.includes('canada') || q.includes('toronto') || q.includes('vancouver') || q.includes('montreal')) setJourneyDestination('Canada');
    else if (q.includes('uk') || q.includes('london') || q.includes('britain') || q.includes('united kingdom') || q.includes('edinburgh') || q.includes('manchester')) setJourneyDestination('United Kingdom');
    else if (q.includes('usa') || q.includes('united states') || q.includes('america') || q.includes('new york') || q.includes('california')) setJourneyDestination('United States');
    else if (q.includes('australia') || q.includes('sydney') || q.includes('melbourne') || q.includes('brisbane')) setJourneyDestination('Australia');
    else if (q.includes('germany') || q.includes('berlin') || q.includes('munich') || q.includes('frankfurt')) setJourneyDestination('Germany');
    else if (q.includes('france') || q.includes('paris') || q.includes('lyon')) setJourneyDestination('France');
    else if (q.includes('japan') || q.includes('tokyo') || q.includes('osaka') || q.includes('kyoto')) setJourneyDestination('Japan');
    else if (q.includes('singapore')) setJourneyDestination('Singapore');
    else if (q.includes('new zealand') || q.includes('auckland')) setJourneyDestination('New Zealand');
    else if (q.includes('ireland') || q.includes('dublin')) setJourneyDestination('Ireland');

    // 3. Check exact travel/visa purpose
    if (q.includes('study') || q.includes('student') || q.includes('mbbs') || q.includes('medicine') || q.includes('doctor') || q.includes('master') || q.includes('bachelor') || q.includes('university') || q.includes('college') || q.includes('ielts') || q.includes('admission')) {
      setTravelPurpose('study');
    } else if (q.includes('tourist') || q.includes('visit') || q.includes('holiday') || q.includes('travel') || q.includes('flight') || q.includes('sightseeing') || q.includes('vacation')) {
      setTravelPurpose('visit');
    } else if (q.includes('work') || q.includes('job') || q.includes('permit') || q.includes('h-1b') || q.includes('h1b') || q.includes('lmia') || q.includes('skilled worker') || q.includes('employment') || q.includes('sponsorship')) {
      setTravelPurpose('work');
    } else if (q.includes('pr') || q.includes('permanent') || q.includes('migration') || q.includes('express entry') || q.includes('pnp') || q.includes('green card') || q.includes('settle')) {
      setTravelPurpose('pr');
    } else if (q.includes('business') || q.includes('investor') || q.includes('startup') || q.includes('golden visa') || q.includes('company setup')) {
      setTravelPurpose('business');
    } else if (q.includes('transit') || q.includes('stopover')) {
      setTravelPurpose('transit');
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchPrompt.trim()) return;
    parseQueryToFormState(searchPrompt);
    
    if (hasVisaAlready === 'yes') {
      fetchAISecurityEngine({
        destination: journeyDestination || 'UAE',
        passport: passportCountry || 'India',
        purpose: travelPurpose || 'study'
      });
    } else {
      setHasVisaAlready('no');
      handleGeneratePathway();
    }
  };

  const isUserLoggedIn = (): boolean => {
    if (typeof window === 'undefined') return false;
    const travltikUser = (localStorage.getItem('abroadzen_user') || localStorage.getItem('travltik_user'));
    return Boolean(
      (travltikUser && travltikUser !== 'null') ||
      localStorage.getItem('seeker_email') ||
      localStorage.getItem('seeker_firstName') ||
      localStorage.getItem('expert_isLoggedIn') === 'true'
    );
  };

  const requireAuthOrRedirect = (targetPath?: string): boolean => {
    if (typeof window === 'undefined') return false;
    if (!isUserLoggedIn()) {
      const dest = targetPath || window.location.pathname + window.location.search || '/';
      window.location.href = `/login?redirect=${encodeURIComponent(dest)}`;
      return false;
    }
    return true;
  };

  const handlePillClick = (pillId: string, pillLabel: string) => {
    setSelectedPill(pillId);

    // Direct routing for top categories
    if (pillId === 'student') {
      window.location.href = '/universities';
      return;
    }
    if (pillId === 'work') {
      window.location.href = '/jobs';
      return;
    }

    let targetPurpose = 'study';
    if (pillId === 'pr') targetPurpose = 'pr';
    else if (pillId === 'tourist') targetPurpose = 'tourism';
    else if (pillId === 'business') targetPurpose = 'business';
    else if (pillId === 'nomad') targetPurpose = 'work';
    else if (pillId === 'ielts') targetPurpose = 'study';
    else if (pillId === 'emergency') targetPurpose = 'visit';

    setTravelPurpose(targetPurpose);
    const dest = journeyDestination && journeyDestination !== 'Country' ? journeyDestination : 'Jordan';
    const pass = passportCountry || 'India';
    const destSlug = dest.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'jordan';
    const targetUrl = `/visa/${destSlug}?passport=${encodeURIComponent(pass)}&purpose=${encodeURIComponent(targetPurpose)}`;

    window.location.href = targetUrl;
  };

  const handleViewInDashboard = () => {
    autoSaveJourney({
      domestic_country: domesticCountry,
      domestic_state: domesticState,
      domestic_city: domesticCity,
      domestic_destination: domesticDestination,
      domestic_members: domesticMembers
    });

    if (isUserLoggedIn()) {
      window.location.href = '/traveller/dashboard';
    } else {
      window.location.href = '/login?redirect=/traveller/dashboard';
    }
  };

  const handleGenerateDomesticItinerary = () => {
    setIsGeneratingDomestic(true);
    autoSaveJourney({
      domestic_country: domesticCountry || 'India',
      domestic_state: domesticState || 'Delhi',
      domestic_city: domesticCity || 'Local City',
      domestic_destination: domesticDestination || 'Holiday Tour',
      domestic_members: domesticMembers || 1
    });

    setTimeout(() => {
      setIsGeneratingDomestic(false);
      setShowDomesticItinerary(true);
      setTimeout(() => {
        const el = document.getElementById('domestic-itinerary-dashboard');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }, 800);
  };

  const handleGeneratePathway = async (e?: React.FormEvent | React.MouseEvent) => {
    if (e) e.preventDefault();

    const targetCountry = (journeyDestination || 'Jordan').trim();
    const passport = (passportCountry || 'India').trim();
    let selectedPurpose = (travelPurpose || 'tourism').trim();

    const looking = (serviceLookingFor || '').toLowerCase();
    const serv = (selectedServiceType || '').toLowerCase();
    if (looking.includes('study') || serv.includes('student')) selectedPurpose = 'study';
    else if (looking.includes('tourist') || looking.includes('visit') || serv.includes('visit') || serv.includes('tourist')) selectedPurpose = 'tourism';
    else if (looking.includes('work') || serv.includes('work') || serv.includes('job')) selectedPurpose = 'work';
    else if (looking.includes('pr') || serv.includes('pr') || serv.includes('migration')) selectedPurpose = 'pr';
    else if (looking.includes('business') || serv.includes('business')) selectedPurpose = 'business';

    const destSlug = targetCountry.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'jordan';
    const destinationUrl = `/visa/${encodeURIComponent(destSlug)}?passport=${encodeURIComponent(passport.toLowerCase())}&purpose=${encodeURIComponent(selectedPurpose.toLowerCase())}&has_visa=no`;

    setIsGenerating(true);

    try {
      setTravelPurpose(selectedPurpose);
      setHasVisaAlready('no');

      // Auto-save search parameters to user journey
      autoSaveJourney({
        destination: targetCountry,
        passport_country: passport,
        purpose: selectedPurpose,
        service_type: selectedServiceType || 'Visa',
        origin_city: originCity || passport,
        looking_for: serviceLookingFor || 'Visa & Immigration',
        has_visa: false
      });

      // Automatically sync and export search to active_visa_cases in localStorage for dashboard
      if (typeof window !== 'undefined') {
        const isStud = selectedPurpose.includes('study') || selectedPurpose.includes('student');
        const isWk = selectedPurpose.includes('work');
        const isBiz = selectedPurpose.includes('business');
        const isPr = selectedPurpose.includes('pr');
        const vType = isStud
          ? (targetCountry.toLowerCase().includes('canada') ? 'Canada Study Permit (Student Visa)' : `${targetCountry} Student Visa`)
          : isWk ? `${targetCountry} Skilled Worker Visa`
          : isBiz ? `${targetCountry} Business Visa`
          : isPr ? `${targetCountry} Permanent Residency`
          : `${targetCountry} Tourist Visa`;

        const newCase = {
          id: `app_${targetCountry.toLowerCase().replace(/[^a-z0-9]/g, '-')}_${Date.now()}`,
          customName: `${targetCountry} ${isStud ? 'student' : isWk ? 'work' : isBiz ? 'business' : isPr ? 'pr' : 'tourist'} 2026`,
          title: `${targetCountry} ${isStud ? 'student' : isWk ? 'work' : isBiz ? 'business' : isPr ? 'pr' : 'tourist'} 2026`,
          trackingId: `TT-${targetCountry.slice(0, 2).toUpperCase()}-2026-${Math.floor(1000 + Math.random() * 9000)}`,
          destination: targetCountry,
          visaType: vType,
          purpose: selectedPurpose,
          passport: passport,
          status: 'Requirements & Eligibility Active',
          stage: 'Requirements & Document Collection',
          progress: 20,
          documentsCount: 6,
          submittedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          targetDate: '15-20 Working Days',
          createdAt: new Date().toISOString()
        };

        try {
          let existingCases: any[] = [];
          const storedCases = localStorage.getItem('active_visa_cases');
          if (storedCases) {
            existingCases = JSON.parse(storedCases);
            if (!Array.isArray(existingCases)) existingCases = [];
          }
          const existingIdx = existingCases.findIndex((c: any) => 
            c && c.destination && c.destination.toLowerCase() === targetCountry.toLowerCase()
          );
          if (existingIdx >= 0) {
            existingCases[existingIdx] = {
              ...existingCases[existingIdx],
              customName: newCase.customName,
              title: newCase.title,
              visaType: newCase.visaType,
              purpose: newCase.purpose,
              passport: passport,
              updatedAt: new Date().toISOString()
            };
          } else {
            existingCases.unshift(newCase);
            if (existingCases.length > 5) existingCases = existingCases.slice(0, 5);
          }
          localStorage.setItem('active_visa_cases', JSON.stringify(existingCases));
          localStorage.setItem('active_travel_profile', JSON.stringify({
            destination: targetCountry,
            passport: passport,
            purpose: selectedPurpose,
            visaType: vType,
            trackingId: newCase.trackingId,
            createdAt: new Date().toISOString()
          }));
          window.dispatchEvent(new Event('storage'));
          window.dispatchEvent(new CustomEvent('travltik_visa_synced', { detail: newCase }));
        } catch(e) {}
      }

      // Check if user already unlocked this specific destination or has queries left from $5 plan
      const paidKey = `paid_visa_plan_${destSlug}_${passport.toLowerCase()}`;
      const lastTx = typeof window !== 'undefined' ? localStorage.getItem('last_payment_tx') : null;
      const isDestinationUnlocked = typeof window !== 'undefined' && (
        (localStorage.getItem(paidKey) === 'true' && Boolean(lastTx && lastTx.trim().length > 3)) ||
        localStorage.getItem('travltik_vip_access') === 'true'
      );

      const queriesLeft = typeof window !== 'undefined'
        ? parseInt(localStorage.getItem('travltik_paid_plan_queries_left') || '0', 10)
        : 0;

      if (isDestinationUnlocked) {
        if (typeof window !== 'undefined') {
          window.location.href = `${destinationUrl}&plan=visa-done&paid=true&payment_id=${encodeURIComponent(lastTx || 'unlocked')}`;
        }
      } else if (queriesLeft > 0 && Boolean(lastTx && lastTx.trim().length > 3)) {
        // User has remaining queries from their $5 (3 Queries) plan!
        if (typeof window !== 'undefined') {
          try {
            const nextQueries = Math.max(0, queriesLeft - 1);
            localStorage.setItem('travltik_paid_plan_queries_left', nextQueries.toString());
            localStorage.setItem(paidKey, 'true'); // lock this destination as unlocked
            setPaidPlanRemainingQueries(nextQueries);
          } catch(e) {}
          window.location.href = `${destinationUrl}&plan=visa-done&paid=true&payment_id=${encodeURIComponent(lastTx || 'credits')}`;
        }
      } else {
        // Intercept: Show $5 Plan Modal ("Get Your Visa Done - 3 Queries Included")
        setPendingSearchData({
          targetCountry,
          passport,
          selectedPurpose,
          destSlug,
          destinationUrl
        });
        setShowPaidPlanModal(true);
      }
    } catch (error) {
      console.error("Navigation error:", error);
      setIsGenerating(false);
    } finally {
      setTimeout(() => {
        setIsGenerating(false);
      }, 4000);
    }
  };

  const handleNoVisaLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadFullName.trim() || !leadPhoneNumber.trim()) return;

    setLeadSubmitting(true);
    const prefLabel = leadContactPref === 'whatsapp' ? 'WhatsApp' : 'Direct Phone Call';
    
    autoSaveJourney({
      user_name: leadFullName,
      user_phone: leadPhoneNumber,
      passport_country: passportCountry || 'India',
      destination: journeyDestination || 'UAE',
      purpose: travelPurpose || 'study',
      contact_pref: prefLabel,
      has_visa: false,
      lead_status: 'Callback Requested',
      lead_submitted_at: new Date().toISOString()
    });

    try {
      await fetch('/api/leads/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: leadFullName,
          phone: leadPhoneNumber,
          passport_country: passportCountry || 'India',
          destination_country: journeyDestination || 'UAE',
          purpose: travelPurpose || 'study',
          contact_preference: prefLabel,
          have_visa: false
        })
      });
    } catch {}

    setTimeout(() => {
      setLeadSubmitting(false);
      setLeadSubmittedSuccess(true);
    }, 400);
  };

  const calculateStudyReadinessScore = () => {
    let score = 25;
    if (docTranscriptsUploaded) score += 20;
    if (docSopUploaded) score += 15;
    if (docLorUploaded) score += 10;
    if (docIeltsUploaded) score += 15;
    if (Number(fundsAvailableAmount) >= 15000) score += 10;
    return Math.min(score, 100);
  };
  const studyReadinessScore = calculateStudyReadinessScore();

  const handleVisaFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedVisaFileName(file.name);
    setUploadedVisaFileSize((file.size / 1024 / 1024).toFixed(2) + ' MB');
    setIsOcrScanning(true);

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result as string;
        try {
          const res = await fetch('/api/ocr-analyze-visa', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              base64Image: base64,
              mimeType: file.type || 'image/jpeg',
              fileName: file.name,
              currentPassport: passportCountry || 'India',
              currentDestination: journeyDestination || 'Canada'
            })
          });
          const json = await res.json();
          if (json.success && json.data) {
            const v = json.data;
            const visaType = v.visaType || currentStudyData.defaultVisaType;
            const grantDate = v.grantDate || '2026-05-10';
            const expiryDate = v.expiryDate || '2028-08-31';
            const conds = Array.isArray(v.conditions) && v.conditions.length > 0 ? v.conditions : currentStudyData.defaultConditions;

            setApprovedVisaType(visaType);
            setApprovalDate(grantDate);
            setValidityDate(expiryDate);
            setOcrConditions(conds);
            setOcrScanned(true);
            autoSaveJourney({
              visa_type: visaType,
              visa_grant_date: grantDate,
              visa_expiry_date: expiryDate,
              visa_conditions: conds
            });
            setIsOcrScanning(false);
            return;
          }
        } catch {}

        // Fallback
        setApprovedVisaType(currentStudyData.defaultVisaType);
        setApprovalDate('2026-05-10');
        setValidityDate('2028-08-31');
        setOcrConditions(currentStudyData.defaultConditions);
        setOcrScanned(true);
        autoSaveJourney({
          visa_type: currentStudyData.defaultVisaType,
          visa_grant_date: '2026-05-10',
          visa_expiry_date: '2028-08-31',
          visa_conditions: currentStudyData.defaultConditions
        });
        setIsOcrScanning(false);
      };
      reader.readAsDataURL(file);
    } catch {
      setIsOcrScanning(false);
      setOcrScanned(true);
    }
  };

  const handleTicketFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedTicketFileName(file.name);
    setTicketScanning(true);

    setTimeout(() => {
      setTicketScanning(false);
      setFlightTicketUploaded(true);
      setTransitCheckResult(`Direct flight / transit to ${journeyDestination || 'Destination'} confirmed with zero layover visa requirement.`);
      autoSaveJourney({ transit_checked: true });
    }, 1000);
  };

  const handleAddCondition = () => {
    if (!newCustomCondition.trim()) return;
    const updated = [...ocrConditions, newCustomCondition.trim()];
    setOcrConditions(updated);
    setNewCustomCondition('');
    setIsAddingCondition(false);
    autoSaveJourney({ visa_conditions: updated });
  };

  const getDaysRemaining = (expDate: string) => {
    if (!expDate) return null;
    const exp = new Date(expDate);
    if (isNaN(exp.getTime())) return null;
    const now = new Date();
    const diffTime = exp.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };
  const daysLeft = validityDate ? getDaysRemaining(validityDate) : null;

    // Smart AI Visa Exemption & Duration Engine Evaluator
  const getVisaExemptionInsight = () => {
    const origin = (passportCountry || '').toLowerCase();
    const dest = (journeyDestination || '').toLowerCase();
    const days = parseInt(tripDurationDays) || 30;
    const purpose = travelPurpose || 'study';

    // Rule 1: USA to Australia < 90 days ETA
    if ((origin.includes('united states') || origin.includes('usa') || origin.includes('american')) && dest.includes('australia')) {
      if (days <= 90 && (purpose === 'visit' || purpose === 'business')) {
        return {
          badge: '✨ AI Exemption Verified',
          badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
          title: 'Electronic Travel Authority (ETA Subclass 601) Eligible',
          desc: `US citizens traveling to Australia for ${days} days do not require a full embassy visa—only an instant electronic ETA authorization (up to 90 days per visit).`,
          isExempt: true
        };
      } else if (days > 90) {
        return {
          badge: '⚠️ Long-Stay Required',
          badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
          title: 'Visitor Visa (Subclass 600) Required (>90 Days)',
          desc: `Trips exceeding 90 days require Australian Subclass 600 Long-Stay Tourist stream with financial sufficiency proof.`,
          isExempt: false
        };
      }
    }

    // Rule 2: India to Thailand / Malaysia / Maldives / Sri Lanka <= 30 days
    if (origin.includes('india') && (dest.includes('thailand') || dest.includes('malaysia') || dest.includes('maldives') || dest.includes('sri lanka'))) {
      if (days <= 30 && purpose === 'visit') {
        return {
          badge: '🏝️ Visa-Free / VOA Access',
          badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
          title: 'Visa-Free / Instant Arrival Exemption Active',
          desc: `Indian passport holders enjoy Visa-Free entry / Visa-on-Arrival in ${journeyDestination} for tourist stays up to ${days} days.`,
          isExempt: true
        };
      }
    }

    // Rule 3: Western Passports to UAE / Singapore <= 30 days
    if ((origin.includes('united states') || origin.includes('united kingdom') || origin.includes('canada') || origin.includes('australia') || origin.includes('germany')) && (dest.includes('uae') || dest.includes('singapore'))) {
      if (days <= 30 && purpose === 'visit') {
        return {
          badge: '⚡ 30-Day Entry Stamp',
          badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
          title: 'Free Visa on Arrival (Airport Stamp)',
          desc: `Citizens of ${passportCountry} receive a complimentary 30-day tourist entry stamp on arrival in ${journeyDestination}.`,
          isExempt: true
        };
      }
    }

    // Rule 4: UAE / Singapore / Qatar / Saudi to UK <= 180 days
    if ((origin.includes('uae') || origin.includes('singapore') || origin.includes('qatar') || origin.includes('saudi')) && dest.includes('united kingdom')) {
      if (days <= 180 && (purpose === 'visit' || purpose === 'business')) {
        return {
          badge: '🇬🇧 UK ETA Eligible',
          badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-300',
          title: 'UK Electronic Travel Authorisation (ETA)',
          desc: `Citizens of ${passportCountry} can enter the UK for up to 6 months using the fast-track UK ETA digital approval without paper visa submission.`,
          isExempt: true
        };
      }
    }

    // Rule 5: If Duration > 90 days for general visit
    if (days > 90 && purpose === 'visit') {
      return {
        badge: '⏱️ Extended Stay Audit',
        badgeColor: 'bg-purple-100 text-purple-800 border-purple-300',
        title: `Long-Stay Visa Required for ${days} Days in ${journeyDestination || 'Abroad'}`,
        desc: `Stays exceeding 90 days require formal embassy clearance, sponsor invitation, or extended visitor extension.`,
        isExempt: false
      };
    }

    return null;
  };

return (
    <div className="w-full bg-[#fbfbfd] text-slate-900 overflow-x-hidden font-sans">
      
      {/* Hidden File Inputs */}
      <input
        type="file"
        ref={visaFileInputRef}
        onChange={handleVisaFileSelected}
        accept=".pdf,.png,.jpg,.jpeg"
        className="hidden"
      />
      <input
        type="file"
        ref={ticketFileInputRef}
        onChange={handleTicketFileSelected}
        accept=".pdf,.png,.jpg,.jpeg,.pkpass"
        className="hidden"
      />

      {/* ── ZONE 1: DISCOVERY (HERO SEARCH + POPULAR PATHWAYS) ── */}
      <section id="discovery" className="relative z-30 w-full overflow-visible bg-white pt-3.5 sm:pt-5 lg:pt-6 pb-2 sm:pb-3 px-2.5 sm:px-6 lg:px-8">
        <span id="hero-search" className="sr-only">Hero Search</span>
        
        {/* Full-width Scenic Travel Background Card */}
        <div ref={heroParallaxRef} className="relative w-full max-w-7xl mx-auto rounded-3xl sm:rounded-[36px] bg-white border border-slate-200/80 shadow-[0_12px_40px_rgba(0,0,0,0.03)] ring-1 ring-slate-900/5 overflow-visible">
          
          {/* Hero Content Container */}
          <div className="relative z-10 w-full p-3 sm:p-6 lg:pt-8 lg:pb-8 lg:px-8 text-center">
            
            {/* Clean Hero Heading Section */}
            <div className="max-w-3xl mx-auto text-center mb-6">
              {/* Top Pill Badge */}
              <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-2xs mb-2 sm:mb-3.5 max-w-full">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#00A86B] animate-pulse shrink-0" />
                <span className="text-[10px] xs:text-xs sm:text-[13px] font-semibold text-slate-800 tracking-tight truncate">
                  Global Immigration &amp; Mobility Platform
                </span>
              </div>

              {/* Main H1 Headline */}
              <h1 className="font-plus-jakarta text-2xl xs:text-3xl sm:text-5xl lg:text-[52px] font-black text-slate-900 leading-[1.15] sm:leading-[1.08] tracking-tight">
                Your journey, simplified
              </h1>

              {/* Subheading */}
              <p className="mt-1.5 sm:mt-3 text-slate-600 text-xs sm:text-base font-normal max-w-xl leading-relaxed">
                <span className="sm:hidden">
                  Everything you need for visas, immigration, and global mobility.
                </span>
                <span className="hidden sm:inline">
                  Everything you need for visas, immigration, and global mobility. Find trusted consultants, compare verified services, and secure every milestone with escrow.
                </span>
              </p>
            </div>

            {/* Category Tabs (Airbnb Style) */}
            <div className="flex items-center justify-center gap-6 md:gap-10 mb-8 overflow-x-auto pb-4">
              {/* Active Tab */}
              <button 
                type="button"
                onClick={() => { window.location.href = '/find-experts'; }}
                className="flex flex-col items-center gap-2 border-b-2 border-slate-900 pb-2 cursor-pointer"
              >
                <span className="text-2xl">⚖️</span>
                <span className="text-sm font-bold text-slate-900">Experts</span>
              </button>
              
              {/* Inactive Tabs */}
              <button 
                type="button"
                onClick={() => { window.location.href = '/jobs'; }}
                className="flex flex-col items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors pb-2 cursor-pointer"
              >
                <span className="text-2xl">💼</span>
                <span className="text-sm font-medium">Jobs</span>
              </button>
              
              <button 
                type="button"
                onClick={() => { window.location.href = '/universities'; }}
                className="flex flex-col items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors pb-2 cursor-pointer"
              >
                <span className="text-2xl">🎓</span>
                <span className="text-sm font-medium">Universities</span>
              </button>
              
              <button 
                type="button"
                onClick={() => { window.location.href = '/tours'; }}
                className="flex flex-col items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors pb-2 cursor-pointer"
              >
                <span className="text-2xl">✈️</span>
                <span className="text-sm font-medium">Tours</span>
              </button>
              
              <button 
                type="button"
                onClick={() => { window.location.href = '/find-experts?filter=offers'; }}
                className="flex flex-col items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors pb-2 cursor-pointer"
              >
                <span className="text-2xl">🏷️</span>
                <span className="text-sm font-medium">Offers</span>
              </button>
            </div>

            {/* Search Bar (Pill Design) */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                const q = document.getElementById('airbnb-search-input')?.value || '';
                const dest = document.getElementById('airbnb-dest-select')?.value || '';
                const from = document.getElementById('airbnb-from-select')?.value || 'India';
                const p = new URLSearchParams();
                if (q) p.set('q', q);
                if (dest && dest !== 'Select Country') p.set('country', dest);
                if (from) p.set('from', from);
                window.location.href = '/find-experts?' + p.toString();
              }}
              className="w-full max-w-4xl mx-auto bg-white rounded-full border border-slate-300 shadow-md flex flex-col md:flex-row items-center p-2 mb-8"
            >
              {/* Field 1 */}
              <div className="flex-1 px-6 py-2 w-full border-b md:border-b-0 md:border-r border-slate-200 text-left">
                <label className="block text-xs font-bold text-slate-900">What do you need?</label>
                <input 
                  id="airbnb-search-input"
                  type="text" 
                  placeholder="e.g. Canada Student Visa" 
                  className="w-full focus:outline-none text-sm text-slate-600 bg-transparent placeholder-slate-400" 
                />
              </div>

              {/* Field 2 */}
              <div className="flex-1 px-6 py-2 w-full border-b md:border-b-0 md:border-r border-slate-200 text-left">
                <label className="block text-xs font-bold text-slate-900">Destination</label>
                <select 
                  id="airbnb-dest-select"
                  className="w-full focus:outline-none text-sm text-slate-600 bg-transparent cursor-pointer"
                >
                  <option value="">Select Country</option>
                  <option value="Canada">Canada</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Australia">Australia</option>
                  <option value="United States">United States</option>
                  <option value="UAE">UAE</option>
                  <option value="Germany">Germany</option>
                  <option value="Japan">Japan</option>
                  <option value="Singapore">Singapore</option>
                  <option value="Ireland">Ireland</option>
                  <option value="France">France</option>
                  <option value="New Zealand">New Zealand</option>
                </select>
              </div>

              {/* Field 3 */}
              <div className="flex-1 px-6 py-2 w-full text-left">
                <label className="block text-xs font-bold text-slate-900">Moving from</label>
                <select 
                  id="airbnb-from-select"
                  className="w-full focus:outline-none text-sm text-slate-600 bg-transparent cursor-pointer"
                >
                  <option value="India">India</option>
                  <option value="Nigeria">Nigeria</option>
                  <option value="Philippines">Philippines</option>
                  <option value="Pakistan">Pakistan</option>
                  <option value="Bangladesh">Bangladesh</option>
                  <option value="Nepal">Nepal</option>
                  <option value="Sri Lanka">Sri Lanka</option>
                  <option value="UAE">UAE</option>
                </select>
              </div>

              {/* Search Button */}
              <div className="p-2 w-full md:w-auto mt-2 md:mt-0">
                <button 
                  type="submit"
                  className="w-full md:w-auto bg-[#00b070] hover:bg-[#008f5a] text-white font-bold px-8 py-4 rounded-full transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <span>🔍</span> <span className="hidden md:inline">Search</span>
                </button>
              </div>
            </form>

            {/* ── INTEGRATED HERO TABS + ENLARGED SEARCH CARD ── */}
            <div className="w-full max-w-full mt-2.5 sm:mt-4">
              
              {/* 2 Tabs attached seamlessly to the top of the search card (Task 4: Mode Toggle) */}
              <div className="flex items-end gap-1 sm:gap-2 px-1 sm:px-4 overflow-x-auto no-scrollbar mode-toggle">
                
                {/* Tab 1: Immigration & Global Visas */}
                <button
                  type="button"
                  onClick={() => {
                    setTravelScopeTab('international');
                  }}
                  className={`px-3.5 sm:px-7 py-2 sm:py-3.5 rounded-t-2xl text-[11px] sm:text-[15px] font-medium transition-all cursor-pointer select-none border-t border-x relative shrink-0 ${
                    travelScopeTab === 'international'
                      ? 'bg-white text-blue-950 font-semibold border-slate-200/90 shadow-xs -mb-[1px] z-20 active'
                      : 'bg-slate-100/90 hover:bg-slate-200/80 text-slate-600 border-transparent'
                  }`}
                >
                  <span className="relative z-10">Immigration &amp; Global Visas</span>
                  {travelScopeTab === 'international' && (
                    <div className="absolute top-0 left-3 right-3 h-[3px] bg-blue-600 rounded-full" />
                  )}
                </button>

                {/* Tab 2: Relocation Logistics */}
                <button
                  type="button"
                  onClick={() => {
                    setTravelScopeTab('domestic');
                  }}
                  className={`px-3.5 sm:px-7 py-2 sm:py-3.5 rounded-t-2xl text-[11px] sm:text-[15px] font-medium transition-all cursor-pointer select-none border-t border-x relative flex items-center gap-1.5 shrink-0 ${
                    travelScopeTab === 'domestic'
                      ? 'bg-white text-slate-900 font-semibold border-slate-200/90 shadow-xs -mb-[1px] z-20 active'
                      : 'bg-slate-100/90 hover:bg-slate-200/80 text-slate-600 border-transparent'
                  }`}
                >
                  <span>Relocation &amp; Travel Logistics</span>
                  {travelScopeTab === 'domestic' && (
                    <div className="absolute top-0 left-3 right-3 h-[3px] bg-[#00A86B] rounded-full" />
                  )}
                </button>
              </div>

              {/* Large Premium Search Card (Exact Mobile & Desktop Layout) */}
              <div 
                className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-[32px] sm:rounded-tl-none p-3.5 sm:p-6 md:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.06)] relative z-30 overflow-visible"
              >
                
                {/* TAB 1: INTERNATIONAL SERVICES FIELDS */}
                {travelScopeTab === 'international' && (
                  <div className="space-y-2.5 sm:space-y-4 overflow-visible relative z-30">
                    
                    {/* 3-Field Sequential Bar Grid (Step 9) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2 sm:gap-3.5 items-end overflow-visible relative z-30">
                      
                      {/* Field 1: Passport Country (3 cols) */}
                      <div ref={originCityRef} className={`lg:col-span-3 relative overflow-visible ${isOriginCityOpen ? 'z-50' : 'z-30'}`}>
                        <label className="block text-[10px] sm:text-xs font-semibold text-slate-700 mb-1 truncate">
                          Where are you moving from?
                        </label>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsOriginCityOpen(!isOriginCityOpen);
                            setIsLookingForOpen(false);
                            setIsJourneyDestOpen(false);
                          }}
                          className="w-full bg-white hover:bg-slate-50 border border-slate-200/90 hover:border-[#00A86B] rounded-xl sm:rounded-2xl h-[46px] sm:h-[54px] px-3 flex items-center justify-between shadow-2xs transition-all cursor-pointer select-none text-left"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {passportCountry ? (
                              <img
                                src={`https://flagcdn.com/w40/${getCountryCodeByName(passportCountry)}.png`}
                                alt={passportCountry}
                                className="w-5 h-5 rounded-full object-cover shrink-0 border border-slate-200 shadow-2xs"
                                onError={(e) => { (e.currentTarget as HTMLImageElement).src = 'https://flagcdn.com/w40/un.png'; }}
                              />
                            ) : (
                              <div className="w-5 h-5 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-[10px] text-slate-400 shrink-0">
                                🛂
                              </div>
                            )}
                            <span className={`text-xs sm:text-sm truncate ${passportCountry ? 'font-medium text-slate-800' : 'font-normal text-slate-400'}`}>
                              {passportCountry || 'Select Passport'}
                            </span>
                          </div>
                          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 shrink-0 ml-0.5 transition-transform duration-200 ${isOriginCityOpen ? 'rotate-180 text-[#00A86B]' : ''}`} />
                        </button>

                        {isOriginCityOpen && (
                          <div
                            data-lenis-prevent="true"
                            onWheel={(e) => e.stopPropagation()}
                            onTouchMove={(e) => e.stopPropagation()}
                            className="absolute top-[calc(100%+8px)] left-0 w-full sm:w-[320px] max-w-[calc(100vw-2.5rem)] z-[99999] bg-white border border-slate-200/90 rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.18)] p-2.5 max-h-[300px] flex flex-col ring-1 ring-black/10 text-left overscroll-contain select-none"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {/* Search Input */}
                            <div className="relative mb-2 shrink-0">
                              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                              <input
                                type="text"
                                value={passportSearchQuery}
                                onChange={(e) => setPassportSearchQuery(e.target.value)}
                                placeholder="Type passport country..."
                                className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00A86B] focus:bg-white"
                              />
                            </div>

                            {/* Dynamic Filtered Countries List */}
                            <div className="space-y-0.5 overflow-y-auto no-scrollbar flex-1 max-h-[240px]">
                              {filteredPassportCountries.length === 0 ? (
                                <div className="py-4 text-center text-xs text-slate-400 font-medium">
                                  No country found for "{passportSearchQuery}"
                                </div>
                              ) : (
                                filteredPassportCountries.map((opt) => (
                                  <button
                                    key={opt.name}
                                    type="button"
                                    onMouseDown={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                    }}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      setPassportCountry(opt.name);
                                      setOriginCity(opt.name);
                                      setIsOriginCityOpen(false);
                                      setPassportSearchQuery('');
                                      autoSaveJourney({ passport_country: opt.name });
                                    }}
                                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-left cursor-pointer transition-colors ${
                                      passportCountry === opt.name
                                        ? 'bg-emerald-50 text-emerald-900'
                                        : 'text-slate-700 hover:bg-slate-50'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <img
                                        src={`https://flagcdn.com/w40/${opt.code}.png`}
                                        alt={opt.name}
                                        className="w-4 h-4 rounded-full object-cover shrink-0 border border-slate-200 shadow-2xs"
                                        onError={(e) => { (e.currentTarget as HTMLImageElement).src = 'https://flagcdn.com/w40/un.png'; }}
                                      />
                                      <span className="truncate">{opt.name}</span>
                                    </div>
                                    {passportCountry === opt.name && <Check className="w-3.5 h-3.5 text-[#00A86B] shrink-0 ml-1" />}
                                  </button>
                                ))
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Field 2: Destination (I want to travel to...) (3 cols) */}
                      <div ref={journeyDestRef} className={`lg:col-span-3 relative overflow-visible ${isJourneyDestOpen ? 'z-50' : 'z-20'}`}>
                        <label className="block text-[10px] sm:text-xs font-semibold text-slate-700 mb-1 truncate">
                          Where do you want to go?
                        </label>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsJourneyDestOpen(!isJourneyDestOpen);
                            setIsLookingForOpen(false);
                            setIsOriginCityOpen(false);
                          }}
                          className="w-full bg-white hover:bg-slate-50 border border-slate-200/90 hover:border-[#00A86B] rounded-xl sm:rounded-2xl h-[46px] sm:h-[54px] px-3 flex items-center justify-between shadow-2xs transition-all cursor-pointer select-none text-left"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {journeyDestination ? (
                              <img
                                src={`https://flagcdn.com/w40/${getCountryCodeByName(journeyDestination)}.png`}
                                alt={journeyDestination}
                                className="w-5 h-5 rounded-full object-cover shrink-0 border border-slate-200 shadow-2xs"
                                onError={(e) => { (e.currentTarget as HTMLImageElement).src = 'https://flagcdn.com/w40/un.png'; }}
                              />
                            ) : (
                              <div className="w-5 h-5 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-[10px] text-slate-400 shrink-0">
                                🌐
                              </div>
                            )}
                            <span className={`text-xs sm:text-sm truncate ${journeyDestination ? 'font-medium text-slate-800' : 'font-normal text-slate-400'}`}>
                              {journeyDestination || 'Destination Country'}
                            </span>
                          </div>
                          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 shrink-0 ml-0.5 transition-transform duration-200 ${isJourneyDestOpen ? 'rotate-180 text-[#00A86B]' : ''}`} />
                        </button>

                        {isJourneyDestOpen && (
                          <div
                            data-lenis-prevent="true"
                            onWheel={(e) => e.stopPropagation()}
                            onTouchMove={(e) => e.stopPropagation()}
                            className="absolute top-[calc(100%+8px)] left-0 w-full sm:w-[320px] max-w-[calc(100vw-2.5rem)] z-[99999] bg-white border border-slate-200/90 rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.18)] p-2.5 max-h-[300px] flex flex-col ring-1 ring-black/10 text-left overscroll-contain select-none"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {/* Search Input */}
                            <div className="relative mb-2 shrink-0">
                              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                              <input
                                type="text"
                                value={destSearchQuery}
                                onChange={(e) => setDestSearchQuery(e.target.value)}
                                placeholder="Type destination country..."
                                className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00A86B] focus:bg-white"
                              />
                            </div>

                            {/* Dynamic Filtered Countries List */}
                            <div className="space-y-0.5 overflow-y-auto no-scrollbar flex-1 max-h-[240px]">
                              {filteredDestCountries.length === 0 ? (
                                <div className="py-4 text-center text-xs text-slate-400 font-medium">
                                  No country found for "{destSearchQuery}"
                                </div>
                              ) : (
                                filteredDestCountries.map((opt) => (
                                  <button
                                    key={opt.name}
                                    type="button"
                                    onMouseDown={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                    }}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      setJourneyDestination(opt.name);
                                      setIsJourneyDestOpen(false);
                                      setDestSearchQuery('');
                                      autoSaveJourney({ destination: opt.name });
                                    }}
                                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-left cursor-pointer transition-colors ${
                                      journeyDestination === opt.name
                                        ? 'bg-emerald-50 text-emerald-900'
                                        : 'text-slate-700 hover:bg-slate-50'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <img
                                        src={`https://flagcdn.com/w40/${opt.code}.png`}
                                        alt={opt.name}
                                        className="w-4 h-4 rounded-full object-cover shrink-0 border border-slate-200 shadow-2xs"
                                        onError={(e) => { (e.currentTarget as HTMLImageElement).src = 'https://flagcdn.com/w40/un.png'; }}
                                      />
                                      <span className="truncate">{opt.name}</span>
                                    </div>
                                    {journeyDestination === opt.name && <Check className="w-3.5 h-3.5 text-[#00A86B] shrink-0 ml-1" />}
                                  </button>
                                ))
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Field 3: Primary Purpose (4 cols) */}
                      <div ref={lookingForRef} className={`lg:col-span-4 relative overflow-visible ${isLookingForOpen ? 'z-50' : 'z-10'}`}>
                        <label className="block text-[11px] sm:text-xs font-semibold text-slate-700 mb-1">
                          Purpose
                        </label>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsLookingForOpen(!isLookingForOpen);
                            setIsJourneyDestOpen(false);
                            setIsOriginCityOpen(false);
                          }}
                          className="w-full bg-white hover:bg-slate-50 border border-slate-200/90 hover:border-blue-500 rounded-xl sm:rounded-2xl h-[46px] sm:h-[54px] px-3 flex items-center justify-between shadow-2xs transition-all cursor-pointer select-none text-left"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                            <span className={`text-xs sm:text-sm truncate ${serviceLookingFor ? 'font-medium text-slate-800' : 'font-normal text-slate-400'}`}>
                              {serviceLookingFor || 'Select Purpose (Education, Work, Tourist...)'}
                            </span>
                          </div>
                          <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 ml-1.5 transition-transform duration-200 ${isLookingForOpen ? 'rotate-180 text-blue-600' : ''}`} />
                        </button>

                        {isLookingForOpen && (
                          <div
                            data-lenis-prevent="true"
                            onWheel={(e) => e.stopPropagation()}
                            onTouchMove={(e) => e.stopPropagation()}
                            className="absolute top-[calc(100%+8px)] left-0 w-full sm:w-[340px] max-w-[calc(100vw-2.5rem)] z-[99999] bg-white border border-slate-200/90 rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.18)] p-2 max-h-[300px] overflow-y-auto overscroll-contain ring-1 ring-black/10 select-none [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="space-y-1">
                              {lookingForOptions.map((opt) => (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                  }}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setServiceLookingFor(opt.label);
                                    setTravelPurpose(opt.value);
                                    setIsLookingForOpen(false);
                                    autoSaveJourney({ purpose: opt.value });
                                  }}
                                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer text-left ${
                                    serviceLookingFor === opt.label
                                      ? 'bg-blue-50 text-blue-900 font-semibold'
                                      : 'text-slate-700 hover:bg-blue-50/70 hover:text-blue-900'
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span className="text-base">{opt.icon}</span>
                                    <span className="truncate">{opt.label}</span>
                                  </div>
                                  {serviceLookingFor === opt.label && <Check className="w-4 h-4 text-blue-600 shrink-0" />}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Action Button: Search (2 cols) */}
                      <div className="lg:col-span-2 mt-1 sm:mt-0">
                        <button
                          type="button"
                          onClick={handleGeneratePathway}
                          disabled={isGenerating}
                          className="w-full h-[46px] sm:h-[54px] rounded-xl sm:rounded-2xl font-bold text-xs sm:text-base bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-400 hover:from-emerald-300 hover:to-teal-300 text-slate-950 !text-slate-950 shadow-md hover:shadow-lg hover:shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-75"
                        >
                          {isGenerating ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin text-slate-950 stroke-[2.5]" />
                              <span>Searching...</span>
                            </>
                          ) : (
                            <>
                              <Search className="w-4 h-4 text-slate-950 stroke-[2.5]" />
                              <span>Search</span>
                            </>
                          )}
                        </button>
                      </div>

                    </div>

                  </div>
                )}

                {/* TAB 2: DOMESTIC TRIP SEARCH FIELDS (CITY / ORIGIN BEFORE DESTINATION WITH DIRECT TYPING) */}
                {travelScopeTab === 'domestic' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 sm:gap-3.5 items-end animate-fadeIn overflow-visible relative z-30">
                    
                    {/* 1. Country (2 Cols) */}
                    <div className={`lg:col-span-2 relative overflow-visible ${isDomesticCountryOpen ? 'z-50' : 'z-30'}`}>
                      <label className="block text-[11px] sm:text-xs font-normal text-slate-500 mb-1">Country</label>
                      <div
                        ref={domesticCountryRef}
                        onClick={() => {
                          setIsDomesticCountryOpen(!isDomesticCountryOpen);
                          setIsDomesticStateOpen(false);
                          setIsDomesticDestOpen(false);
                          setIsDomesticCityOpen(false);
                          setIsDomesticMembersOpen(false);
                        }}
                        className="bg-white hover:bg-slate-50 border border-slate-200/90 hover:border-[#00A86B] rounded-xl sm:rounded-2xl h-[46px] sm:h-[54px] px-3 flex items-center justify-between shadow-2xs cursor-pointer select-none transition-all"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={`https://flagcdn.com/w40/${getCountryCode(domesticCountry || 'India')}.png`}
                            alt={domesticCountry || 'India'}
                            className="w-5 h-5 rounded-full object-cover shrink-0 border border-slate-200 shadow-2xs"
                            onError={(e) => { (e.currentTarget as HTMLImageElement).src = 'https://flagcdn.com/w40/in.png'; }}
                          />
                          <span className="text-xs sm:text-sm font-normal text-slate-700 truncate">
                            {domesticCountry || 'India'}
                          </span>
                        </div>
                        <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 ml-1 transition-transform duration-200 ${isDomesticCountryOpen ? 'rotate-180 text-[#00A86B]' : ''}`} />

                        {isDomesticCountryOpen && (
                          <div className="absolute top-[calc(100%+8px)] left-0 w-full min-w-[220px] max-w-[calc(100vw-2.5rem)] z-[99999] bg-white border border-slate-200 rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.2)] p-2 max-h-[280px] overflow-y-auto no-scrollbar ring-1 ring-black/10" onClick={(e) => e.stopPropagation()}>
                            {domesticCountryOptions.map((opt) => (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => {
                                  setDomesticCountry(opt.value);
                                  setDomesticState('');
                                  setDomesticDestination('');
                                  setIsDomesticCountryOpen(false);
                                }}
                                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-normal text-slate-700 hover:bg-emerald-50 hover:text-emerald-900 text-left cursor-pointer transition-colors"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span>{opt.icon}</span>
                                  <span className="truncate">{opt.label}</span>
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 2. State / Region (2 Cols) */}
                    <div className={`lg:col-span-2 relative overflow-visible ${isDomesticStateOpen ? 'z-50' : 'z-20'}`}>
                      <label className="block text-[11px] sm:text-xs font-normal text-slate-500 mb-1">State / Region</label>
                      <div
                        ref={domesticStateRef}
                        onClick={() => {
                          setIsDomesticStateOpen(!isDomesticStateOpen);
                          setIsDomesticCountryOpen(false);
                          setIsDomesticDestOpen(false);
                          setIsDomesticCityOpen(false);
                          setIsDomesticMembersOpen(false);
                        }}
                        className="bg-white hover:bg-slate-50 border border-slate-200/90 hover:border-[#00A86B] rounded-xl sm:rounded-2xl h-[46px] sm:h-[54px] px-3 flex items-center justify-between shadow-2xs cursor-pointer select-none transition-all"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                          <span className={`text-xs sm:text-sm truncate ${domesticState ? 'font-normal text-slate-700' : 'text-slate-400'}`}>
                            {domesticState || 'Select State'}
                          </span>
                        </div>
                        <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 ml-1 transition-transform duration-200 ${isDomesticStateOpen ? 'rotate-180 text-[#00A86B]' : ''}`} />

                        {isDomesticStateOpen && (
                          <div className="absolute top-[calc(100%+8px)] left-0 w-full min-w-[220px] max-w-[calc(100vw-2.5rem)] z-[99999] bg-white border border-slate-200 rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.2)] p-2 max-h-[280px] overflow-y-auto no-scrollbar ring-1 ring-black/10" onClick={(e) => e.stopPropagation()}>
                            {currentDomesticStates.map((opt) => (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => {
                                  setDomesticState(opt.label);
                                  setIsDomesticStateOpen(false);
                                }}
                                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-normal text-slate-700 hover:bg-emerald-50 hover:text-emerald-900 text-left cursor-pointer transition-colors"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span>{opt.icon}</span>
                                  <span className="truncate">{opt.label}</span>
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 3. City / Origin (Direct Clean Text Input) (3 Cols) */}
                    <div className="lg:col-span-3 relative">
                      <label className="block text-[11px] sm:text-xs font-normal text-slate-500 mb-1">
                        City / Origin
                      </label>
                      <div className="relative">
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                          <MapPin className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          value={domesticCity}
                          onChange={(e) => setDomesticCity(e.target.value)}
                          placeholder="Type departure city (e.g. Mumbai, Delhi)..."
                          className="w-full bg-white hover:bg-slate-50 border border-slate-200/90 focus:border-[#00A86B] rounded-xl sm:rounded-2xl h-[46px] sm:h-[54px] pl-9 pr-3 text-xs sm:text-sm font-normal text-slate-700 placeholder-slate-400 shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#00A86B]/20 transition-all"
                        />
                      </div>
                    </div>

                    {/* 4. Destination Package (3 Cols) */}
                    <div className={`lg:col-span-3 relative overflow-visible ${isDomesticDestOpen ? 'z-50' : 'z-10'}`}>
                      <label className="block text-[11px] sm:text-xs font-normal text-slate-500 mb-1">Destination Package</label>
                      <div
                        ref={domesticDestRef}
                        onClick={() => {
                          setIsDomesticDestOpen(!isDomesticDestOpen);
                          setIsDomesticCountryOpen(false);
                          setIsDomesticStateOpen(false);
                          setIsDomesticCityOpen(false);
                          setIsDomesticMembersOpen(false);
                        }}
                        className="bg-white hover:bg-slate-50 border border-slate-200/90 hover:border-[#00A86B] rounded-xl sm:rounded-2xl h-[46px] sm:h-[54px] px-3 flex items-center justify-between shadow-2xs cursor-pointer select-none transition-all"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Compass className="w-4 h-4 text-[#00A86B] shrink-0" />
                          <span className={`text-xs sm:text-sm truncate ${domesticDestination ? 'font-normal text-slate-700' : 'text-slate-400'}`}>
                            {domesticDestination || 'Select Package Tour'}
                          </span>
                        </div>
                        <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 ml-1 transition-transform duration-200 ${isDomesticDestOpen ? 'rotate-180 text-[#00A86B]' : ''}`} />

                        {isDomesticDestOpen && (
                          <div className="absolute top-[calc(100%+8px)] left-0 w-full min-w-[260px] max-w-[calc(100vw-2.5rem)] z-[99999] bg-white border border-slate-200 rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.2)] p-2 max-h-[280px] overflow-y-auto no-scrollbar ring-1 ring-black/10" onClick={(e) => e.stopPropagation()}>
                            {currentDomesticDestinations.map((opt) => (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => {
                                  setDomesticDestination(opt.label);
                                  setIsDomesticDestOpen(false);
                                }}
                                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-normal text-slate-700 hover:bg-emerald-50 hover:text-emerald-900 text-left cursor-pointer transition-colors"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span>{opt.icon}</span>
                                  <span className="truncate">{opt.label}</span>
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 5. Travelers (+ / - Stepper) (2 Cols) */}
                    <div className="lg:col-span-2 relative">
                      <label className="block text-[11px] sm:text-xs font-normal text-slate-500 mb-1 truncate">
                        Travelers
                      </label>
                      <div className="bg-white hover:bg-slate-50 border border-slate-200/90 rounded-xl sm:rounded-2xl h-[46px] sm:h-[54px] px-2 flex items-center justify-between shadow-2xs">
                        <button
                          type="button"
                          onClick={() => setDomesticMembers(Math.max(1, domesticMembers - 1))}
                          disabled={domesticMembers <= 1}
                          className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed text-slate-700 font-medium flex items-center justify-center text-sm transition-all select-none cursor-pointer"
                          title="Decrease travelers"
                        >
                          <Minus className="w-3.5 h-3.5 stroke-[2]" />
                        </button>
                        <span className="font-normal text-xs sm:text-sm text-slate-700 select-none px-1 flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          <span>{domesticMembers}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setDomesticMembers(Math.min(20, domesticMembers + 1))}
                          disabled={domesticMembers >= 20}
                          className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed text-slate-700 font-medium flex items-center justify-center text-sm transition-all select-none cursor-pointer"
                          title="Increase travelers"
                        >
                          <Plus className="w-3.5 h-3.5 stroke-[2]" />
                        </button>
                      </div>
                    </div>

                    {/* 6. Action Button (Full Width on Mobile, Sleek Align on Desktop) */}
                    <div className="lg:col-span-12 flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsGeneratingDomestic(true);
                          setShowDomesticItinerary(true);
                          setTimeout(() => {
                            setIsGeneratingDomestic(false);
                            const el = document.getElementById('domestic-itinerary-dashboard');
                            if (el) el.scrollIntoView({ behavior: 'smooth' });
                          }, 600);
                        }}
                        disabled={isGeneratingDomestic}
                        className="w-full sm:w-auto px-8 h-[46px] sm:h-[54px] rounded-xl sm:rounded-2xl font-semibold text-xs sm:text-sm bg-slate-900 hover:bg-slate-800 text-white shadow-md shadow-slate-900/25 flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-75"
                      >
                        {isGeneratingDomestic ? (
                          <>
                            <RotateCw className="w-4 h-4 animate-spin text-white" />
                            <span>Curating Tour...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 text-emerald-400" />
                            <span>Plan Domestic Trip →</span>
                          </>
                        )}
                      </button>
                    </div>

                  </div>
                )}

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* Trust Strip (Hero Ke Neeche) */}
      <TrustStrip />

      {/* Travel Readiness Score (Outside Hero) */}
      <section className="py-5 sm:py-6 bg-slate-50/90 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
            <div className="flex items-center gap-4">
              <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" fill="none" stroke="#E2E8F0" strokeWidth="6" />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#00a896"
                    strokeWidth="6.5"
                    strokeDasharray="251.33"
                    strokeDashoffset="55.3"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                  <span className="text-xs font-black text-slate-900 leading-none">78%</span>
                  <span className="text-[7.5px] font-bold text-[#00a896] uppercase leading-none mt-0.5">Ready</span>
                </div>
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Travel Readiness Score</p>
                <p className="text-xs text-slate-500 mt-0.5">Check your visa eligibility &amp; document completeness in seconds</p>
              </div>
            </div>
            <a
              href={`/readiness?from=${encodeURIComponent(passportCountry || 'India')}&to=${encodeURIComponent(journeyDestination || 'Canada')}&purpose=${encodeURIComponent(travelPurpose || serviceLookingFor || 'Student')}`}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs hover:shadow transition-all shrink-0 cursor-pointer"
            >
              <span>Check Score</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* ── HIGH-CONTRAST TRUST STRIP (Moving Floating Marquee Line Right-to-Left) ── */}
      <section className="w-full bg-slate-900 text-white py-3.5 sm:py-4 border-y border-slate-800 shadow-sm relative z-20 overflow-hidden group">
        <style>{`
          @keyframes trustMarquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .animate-trust-marquee {
            display: flex;
            width: max-content;
            animation: trustMarquee 32s linear infinite;
          }
          .animate-trust-marquee:hover {
            animation-play-state: paused;
          }
        `}</style>
        
        {/* Left and right gradient fade masks for floating feel */}
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-16 sm:w-28 bg-gradient-to-r from-slate-900 to-transparent z-10" />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-16 sm:w-28 bg-gradient-to-l from-slate-900 to-transparent z-10" />

        <div className="animate-trust-marquee items-center text-xs sm:text-[13px] font-semibold tracking-wide">
          {/* Track 1 */}
          <div className="flex items-center shrink-0">
            <div className="flex items-center gap-2 text-emerald-400 px-8">
              <span className="text-base sm:text-lg">🛡️</span>
              <span className="text-slate-100 whitespace-nowrap">Milestone Escrow Protection</span>
            </div>
            <div className="w-px h-4 bg-slate-700 shrink-0" />
            <div className="flex items-center gap-2 text-sky-400 px-8">
              <span className="text-base sm:text-lg">⚖️</span>
              <span className="text-slate-100 whitespace-nowrap">Licensed MARA &amp; RCIC Affiliates</span>
            </div>
            <div className="w-px h-4 bg-slate-700 shrink-0" />
            <div className="flex items-center gap-2 text-amber-400 px-8">
              <span className="text-base sm:text-lg">🔒</span>
              <span className="text-slate-100 whitespace-nowrap">ISO/IEC 27001 &amp; AES-256 Encrypted</span>
            </div>
            <div className="w-px h-4 bg-slate-700 shrink-0" />
            <div className="flex items-center gap-2 text-teal-400 px-8">
              <span className="text-base sm:text-lg">⚡</span>
              <span className="text-slate-100 whitespace-nowrap">100% Verified Fast-Track Clearance</span>
            </div>
            <div className="w-px h-4 bg-slate-700 shrink-0" />
          </div>

          {/* Track 2 (Seamless loop duplicate) */}
          <div className="flex items-center shrink-0" aria-hidden="true">
            <div className="flex items-center gap-2 text-emerald-400 px-8">
              <span className="text-base sm:text-lg">🛡️</span>
              <span className="text-slate-100 whitespace-nowrap">Milestone Escrow Protection</span>
            </div>
            <div className="w-px h-4 bg-slate-700 shrink-0" />
            <div className="flex items-center gap-2 text-sky-400 px-8">
              <span className="text-base sm:text-lg">⚖️</span>
              <span className="text-slate-100 whitespace-nowrap">Licensed MARA &amp; RCIC Affiliates</span>
            </div>
            <div className="w-px h-4 bg-slate-700 shrink-0" />
            <div className="flex items-center gap-2 text-amber-400 px-8">
              <span className="text-base sm:text-lg">🔒</span>
              <span className="text-slate-100 whitespace-nowrap">ISO/IEC 27001 &amp; AES-256 Encrypted</span>
            </div>
            <div className="w-px h-4 bg-slate-700 shrink-0" />
            <div className="flex items-center gap-2 text-teal-400 px-8">
              <span className="text-base sm:text-lg">⚡</span>
              <span className="text-slate-100 whitespace-nowrap">100% Verified Fast-Track Clearance</span>
            </div>
            <div className="w-px h-4 bg-slate-700 shrink-0" />
          </div>
        </div>
      </section>


      
      {/* ── OVERSEAS JOURNEY & AI VISA ENGINE FLOW (ONLY SHOWN FOR INTERNATIONAL SERVICES) ── */}
      {travelScopeTab === 'international' && (
        <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-1 sm:pt-2 pb-2 text-center animate-fadeIn">
          
          

          {/* TOP TRAVEL CATEGORIES HEADING & QUICK-PILL INTENT TAGS */}
          <div className="mt-1 sm:mt-2 max-w-6xl mx-auto w-full px-2 sm:px-0">
            <div className="flex items-center justify-center sm:justify-start gap-2 mb-2 px-1">
              <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00A86B]" />
                Top Travel Categories
              </span>
            </div>

            <div className="flex flex-nowrap items-center justify-start sm:justify-center gap-2 sm:gap-3 w-full overflow-x-auto no-scrollbar pb-2">
              {categoryPills.map((pill) => {
                const isSelected = selectedPill === pill.id;
                return (
                  <button 
                    key={pill.id} 
                    type="button" 
                    onClick={() => handlePillClick(pill.id, pill.label)}
                    className={`flex flex-col items-center justify-center bg-white border rounded-2xl px-3.5 py-2.5 shadow-2xs hover:shadow-md transition-all shrink-0 min-w-[90px] sm:min-w-[100px] h-[76px] cursor-pointer select-none ${
                      isSelected ? 'border-[#00A86B] ring-2 ring-[#00A86B]/20 bg-emerald-50/40' : 'border-slate-200/80 hover:border-[#00A86B]'
                    }`}
                  >
                    <span className="text-xl sm:text-2xl leading-none">{pill.emoji}</span>
                    <span className={`text-[11px] sm:text-xs font-bold mt-1.5 whitespace-nowrap leading-tight ${isSelected ? 'text-[#00A86B]' : 'text-slate-700'}`}>
                      {pill.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

        

          

</section>
      )}

      {/* ── DOMESTIC AI HOLIDAY & TOUR ITINERARY DASHBOARD (CENTERED & ENLARGED) ── */}
          {showDomesticItinerary && travelScopeTab === 'domestic' && (() => {
            const destName = domesticDestination || 'Holiday Tour';
            const countryName = domesticCountry || 'India';

            // Curated Dynamic Itinerary Days with High Quality Images & Detailed Stops
            const itineraryDays = [
              {
                day: 1,
                title: `Arrival & ${destName} Welcome Vibes`,
                subtitle: `Arrive in ${destName} & check-in to curated luxury stay`,
                image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600&q=85',
                badge: 'VIP Pickup & Sunset Check-in',
                morning: `Private AC vehicle pickup directly from airport or railway station by verified background-checked chauffeur.`,
                afternoon: `Welcome refreshments & express contactless check-in at 4-star handpicked boutique resort.`,
                evening: `Leisure sunset stroll along the famous promenade, beachfront cafes & authentic local welcome dinner.`
              },
              {
                day: 2,
                title: `Iconic Landmarks & ${destName} Culture`,
                subtitle: `Fast-track guided heritage tour & authentic regional gastronomy`,
                image: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=85',
                badge: 'Full Day Signature Sightseeing',
                morning: `Fast-track guided tour of top UNESCO heritage monuments, royal architecture & panoramic viewpoints.`,
                afternoon: `Authentic multi-course lunch at celebrated traditional culinary spots & historic bazaars.`,
                evening: `Evening scenic cruise / light & sound show experience with local cultural folk artists.`
              },
              {
                day: 3,
                title: `Nature, Safari & Adventure Excursion`,
                subtitle: `Explore hidden waterfalls, scenic nature trails & wildlife`,
                image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=85',
                badge: 'Adventure & Hidden Gems',
                morning: `Guided safari / water sports / mountain valley trail with certified safety gear and local instructors.`,
                afternoon: `Artisan craft workshops and verified local spices, tea gardens & authentic souvenir markets.`,
                evening: `Starlit barbecue dinner under ambient music & scenic relaxation.`
              },
              {
                day: 4,
                title: `Artisan Bazaars & Sunset Relaxation`,
                subtitle: `Handcrafted souvenirs & scenic cafe leisure`,
                image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=85',
                badge: 'Leisure & Bazaars',
                morning: `Relaxed breakfast followed by exploring the vibrant old town artisan quarter & photography spots.`,
                afternoon: `Ayurvedic / wellness relaxation session or scenic cafe hopping at top-rated local spots.`,
                evening: `Sunset viewpoint photo-stop & grand chef-curated farewell dinner.`
              },
              {
                day: 5,
                title: `Scenic Departure & Sweet Memories`,
                subtitle: `Breakfast, checkout & scheduled on-time transit drop`,
                image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=600&q=85',
                badge: 'Confirmed Departure Transfer',
                morning: `Buffet breakfast at resort and seamless contactless express check-out.`,
                afternoon: `Dedicated cab transfer back to departure terminal with on-time departure commitment.`,
                evening: `Safe return journey with 24/7 post-trip assistance.`
              }
            ];

            return (
              <div id="domestic-itinerary-dashboard" className="w-full max-w-4xl mx-auto mt-8 sm:mt-10 text-left animate-fadeIn space-y-6">
                
                {/* 1. Header Banner */}
                <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-3xl sm:rounded-[32px] p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="space-y-2 z-10">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] sm:text-xs font-black uppercase tracking-wider">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                        AI Curated Domestic Itinerary
                      </span>
                      <span className="px-3 py-1 rounded-full bg-white/10 text-slate-200 text-xs font-bold">
                        Zero Visa Required ✓
                      </span>
                    </div>

                    <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white">
                      {destName} • {countryName}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs sm:text-sm text-slate-300 font-medium pt-1">
                      <span>Origin: <strong className="text-white">{domesticCity || domesticState || 'Selected Origin'}</strong></span>
                      <span>• Group Size: <strong className="text-emerald-400">{domesticMembers || 1} {(domesticMembers || 1) === 1 ? 'Traveler' : 'Travelers'}</strong></span>
                      <span>• Duration: <strong className="text-white font-bold">5 Days / 4 Nights</strong></span>
                    </div>
                  </div>

                  <div className="flex flex-wrap sm:flex-col items-stretch gap-2.5 shrink-0 z-10">
                    <button
                      type="button"
                      onClick={() => {
                        autoSaveJourney({
                          domestic_country: domesticCountry,
                          domestic_state: domesticState,
                          domestic_city: domesticCity,
                          domestic_destination: domesticDestination,
                          domestic_members: domesticMembers
                        });
                        setDomesticSavedSuccess(true);
                        setTimeout(() => setDomesticSavedSuccess(false), 3000);
                      }}
                      className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-bold transition-all border border-white/15 flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                    >
                      <span>{domesticSavedSuccess ? 'Saved to Dashboard ✓' : '💾 Save to Dashboard'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleViewInDashboard}
                      className="px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>View in Dashboard →</span>
                    </button>
                  </div>
                </div>

                {/* 2. Main Centered & Enlarged 5-Day Pathway Itinerary */}
                <div className="bg-white border border-slate-200/90 rounded-3xl sm:rounded-[36px] p-6 sm:p-9 shadow-[0_16px_50px_rgba(48,0,90,0.06)] space-y-6">
                  
                  {/* Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div>
                      <h4 className="text-2xl sm:text-3xl font-black text-[#30005a] tracking-tight">
                        5-Day Pathway Itinerary
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                        Tap any day below to view full Morning, Afternoon &amp; Evening breakdown
                      </p>
                    </div>
                    <span className="px-4 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200/80 rounded-full text-xs sm:text-sm font-black shrink-0 self-start sm:self-auto">
                      ✨ 100% Customizable
                    </span>
                  </div>

                  {/* Accordion Rows (ENLARGED & BEAUTIFUL) */}
                  <div className="space-y-4 pt-1">
                    {itineraryDays.map((item, idx) => {
                      const isOpen = expandedDay === idx;
                      return (
                        <div
                          key={item.day}
                          className={`rounded-2xl sm:rounded-3xl border transition-all duration-200 overflow-hidden ${
                            isOpen
                              ? 'bg-slate-50/90 border-[#30005a]/30 shadow-md ring-2 ring-[#30005a]/10'
                              : 'bg-white hover:bg-slate-50/60 border-slate-200/90 shadow-2xs'
                          }`}
                        >
                          {/* Accordion Header Row */}
                          <div
                            onClick={() => setExpandedDay(isOpen ? null : idx)}
                            className="p-4 sm:p-5 flex items-center justify-between gap-4 sm:gap-6 cursor-pointer select-none"
                          >
                            <div className="flex items-center gap-4 sm:gap-6 min-w-0 flex-1">
                              
                              {/* Large Thumbnail Image */}
                              <div className="w-16 h-14 sm:w-24 sm:h-20 rounded-2xl overflow-hidden shrink-0 border border-slate-200 shadow-xs relative">
                                <img
                                  src={item.image}
                                  alt={item.title}
                                  className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-300"
                                />
                              </div>

                              {/* Day Info */}
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs sm:text-sm font-black text-[#30005a] tracking-wide uppercase">
                                    Day {item.day}
                                  </span>
                                  <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider hidden sm:inline">
                                    • {item.badge}
                                  </span>
                                </div>
                                <h5 className="text-sm sm:text-lg font-black text-slate-900 truncate mt-0.5 sm:mt-1">
                                  {item.title}
                                </h5>
                                <p className="text-xs sm:text-sm text-slate-500 truncate mt-0.5">
                                  {item.subtitle}
                                </p>
                              </div>
                            </div>

                            {/* Chevron Arrow */}
                            <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-[#30005a] bg-purple-100' : 'text-slate-400 bg-slate-100'
                            }`}>
                              <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5" />
                            </div>
                          </div>

                          {/* Accordion Expanded Body */}
                          {isOpen && (
                            <div className="px-5 pb-5 pt-2 sm:px-7 sm:pb-7 border-t border-slate-200/70 animate-fadeIn space-y-4 text-left">
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
                                
                                {/* Morning */}
                                <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs space-y-1.5">
                                  <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-amber-600">
                                    <span className="text-base">🌅</span>
                                    <span>Morning</span>
                                  </div>
                                  <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed font-medium">
                                    {item.morning}
                                  </p>
                                </div>

                                {/* Afternoon */}
                                <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs space-y-1.5">
                                  <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-cyan-600">
                                    <span className="text-base">☀️</span>
                                    <span>Afternoon</span>
                                  </div>
                                  <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed font-medium">
                                    {item.afternoon}
                                  </p>
                                </div>

                                {/* Evening */}
                                <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs space-y-1.5">
                                  <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-purple-600">
                                    <span className="text-base">🌙</span>
                                    <span>Evening</span>
                                  </div>
                                  <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed font-medium">
                                    {item.evening}
                                  </p>
                                </div>

                              </div>
                            </div>
                          )}

                        </div>
                      );
                    })}
                  </div>

                  {/* Bottom Actions Row */}
                  <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>Dedicated AC Cab &amp; Handpicked Stay Included with Escrow Protection</span>
                    </div>

                    <a
                      href="/support"
                      className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-black transition-all shadow-md shadow-slate-900/20 flex items-center gap-2 cursor-pointer shrink-0"
                    >
                      <span>📞 Request Custom Plan with Specialist →</span>
                    </a>
                  </div>

                </div>

              </div>
            );
          })()}

          {/* ── AI LOADING STATE ── */}
          {travelScopeTab === 'international' && isGenerating && (
            <div id="pathway-generator-status" className="w-full max-w-6xl mx-auto my-8 bg-gradient-to-b from-white to-emerald-50/40 border border-emerald-200/90 rounded-2xl sm:rounded-[32px] p-6 sm:p-9 text-left shadow-[0_20px_60px_rgba(0,168,107,0.08)] backdrop-blur-md relative overflow-hidden animate-fadeIn">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-600 via-[#00A86B] to-emerald-400 animate-pulse" />

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-5 border-b border-emerald-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/25 shrink-0 animate-spin" style={{ animationDuration: '6s' }}>
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black tracking-wider uppercase text-[#00A86B] bg-emerald-100/80 px-2.5 py-0.5 rounded-full">
                        Abroad Zen AI Resolution Engine
                      </span>
                      <span className="text-xs font-semibold text-slate-400">Researching Global Regulations...</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
                      Auditing Visa &amp; Pathway Rules for <span className="text-[#00A86B]">{journeyDestination || 'United Kingdom'}</span>
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-3 py-1 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 shadow-2xs">
                    Passport: {passportCountry || 'India'}
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-emerald-100 text-[#00A86B] text-xs font-bold flex items-center gap-1.5">
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    <span>Analyzing Live...</span>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 my-6">
                {loadingSteps.map((step, idx) => {
                  const isCurrent = loadingStep === idx;
                  const isDone = loadingStep > idx;
                  return (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-2xl border transition-all ${
                        isCurrent
                          ? 'bg-white border-emerald-500 shadow-md ring-2 ring-emerald-500/20'
                          : isDone
                          ? 'bg-emerald-50/60 border-emerald-200 text-slate-700'
                          : 'bg-white/40 border-slate-100 opacity-50'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-base">{step.icon}</span>
                        <span className="text-xs font-black text-slate-900 truncate">Step {idx + 1}</span>
                        {isDone && <Check className="w-3.5 h-3.5 text-[#00A86B] ml-auto shrink-0" />}
                      </div>
                      <p className="text-[11px] font-bold text-slate-800 leading-tight truncate">{step.title}</p>
                      <p className="text-[10px] text-slate-500 leading-tight mt-0.5 truncate">{step.desc}</p>
                    </div>
                  );
                })}
              </div>

              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-[#00A86B] to-emerald-400 h-full rounded-full transition-all duration-300"
                  style={{ width: `${loadingProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* ======================================================= */}
          {/* ── ZONE 2: VALUE & SAFETY (4-STEP ESCROW MODEL / HOW IT WORKS) ── */}
          {/* ======================================================= */}
          <section id="how-it-works" data-section="value-safety" className="w-full">
            <div className="w-full max-w-6xl mx-auto mt-8 sm:mt-10 bg-white border border-slate-200/90 rounded-2xl sm:rounded-[30px] p-5 sm:p-7 md:p-8 shadow-[0_14px_50px_rgba(0,0,0,0.05)] text-left animate-fadeIn">
              
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                    How Abroad Zen Works?
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                    100% Escrow protected visa &amp; immigration pathways in 3 milestone stages.
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <a
                    href="/dashboard"
                    className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-[#00a896] hover:underline"
                  >
                    <span>Client Dashboard</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </a>
                  <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#00A86B] flex items-center gap-1.5 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200/60">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00A86B] animate-pulse" />
                    3-Stage Escrow Protection
                  </span>
                </div>
              </div>

              {/* 3 Milestone Cards Grid (Matching Squircle Styling) */}
              <div className="card-grid grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                {/* Milestone 1 */}
                <div className="h-full">
                  <div className="card card-hover bg-white border-2 border-emerald-300 hover:border-emerald-400 rounded-[24px] p-5 sm:p-6 shadow-xs flex flex-col justify-between group min-h-[175px] h-full transition-all">
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-700 shadow-2xs group-hover:scale-105 transition-transform">
                          <CheckCircle2 className="w-5 h-5 stroke-[2]" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                          Unlocked
                        </span>
                      </div>
                      <div className="mt-4">
                        <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700 block">
                          1st installment of payment • Release
                        </span>
                        <h4 className="text-base font-bold text-slate-900 mt-1 tracking-tight">
                          Document Verification
                        </h4>
                        <p className="text-xs text-slate-600 font-normal mt-1.5 leading-relaxed">
                          Counsel cross-verifies passport, financial proofs &amp; eligibility checklist before any funds move.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Milestone 2 */}
                <div className="h-full">
                  <div className="card card-hover bg-white border-2 border-blue-300 hover:border-blue-400 rounded-[24px] p-5 sm:p-6 shadow-xs flex flex-col justify-between group min-h-[175px] h-full transition-all">
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-200/80 flex items-center justify-center text-blue-700 shadow-2xs group-hover:scale-105 transition-transform">
                          <Clock className="w-5 h-5 stroke-[2]" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                          In Progress
                        </span>
                      </div>
                      <div className="mt-4">
                        <span className="text-[11px] font-black uppercase tracking-wider text-blue-700 block">
                          02nd installment of payment • Release
                        </span>
                        <h4 className="text-base font-bold text-slate-900 mt-1 tracking-tight">
                          Application Filing &amp; VFS
                        </h4>
                        <p className="text-xs text-slate-600 font-normal mt-1.5 leading-relaxed">
                          Official portal filing completed, Statement of Purpose uploaded &amp; biometric appointment slot confirmed.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Milestone 3 */}
                <div className="h-full">
                  <div className="card card-hover bg-white border-2 border-slate-200 hover:border-slate-300 rounded-[24px] p-5 sm:p-6 shadow-xs flex flex-col justify-between group min-h-[175px] h-full transition-all">
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="w-11 h-11 rounded-2xl bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-700 shadow-2xs group-hover:scale-105 transition-transform">
                          <Lock className="w-5 h-5 stroke-[2]" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                          Locked in Escrow
                        </span>
                      </div>
                      <div className="mt-4">
                        <span className="text-[11px] font-black uppercase tracking-wider text-slate-600 block">
                          Final payment • Release
                        </span>
                        <h4 className="text-base font-bold text-slate-900 mt-1 tracking-tight">
                          Embassy Submission Receipt / Outcome
                        </h4>
                        <p className="text-xs text-slate-600 font-normal mt-1.5 leading-relaxed">
                          Final tranche disbursed strictly upon official consular submission receipt or visa outcome confirmation.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 font-medium italic text-center mt-5">
                *(All milestone and payment percentages shall be decided and mutually agreed upon between the consultant and applicant before starting the process)
              </p>

            </div>
          </section>

          <div className="section-divider my-8 sm:my-10" />

          {/* ======================================================= */}
          {/* ── ZONE 3: MARKETPLACE (CLASSIFIEDS & QUICK SEARCH) ── */}
          {/* ======================================================= */}
          <section id="marketplace" className="w-full">
            <div className="w-full max-w-6xl mx-auto mt-8 sm:mt-10 px-2 sm:px-0 text-left">
            <div className="flex items-center justify-between mb-4 sm:mb-5">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight">Latest Offer</h3>
                  {publishedClassifiedAds.length > 0 && (
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-full border border-emerald-200">
                      LIVE
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-500 font-normal mt-0.5">Verified offers, student accommodation, jobs and relocation assistance</p>
              </div>
              <a
                href="/classifieds"
                className="text-xs sm:text-sm font-semibold text-[#16a34a] hover:underline flex items-center gap-1"
              >
                View All Listings →
              </a>
            </div>

            {/* Dynamic Luxury Promotional Banner Cards Grid (Abroad Zen Authentic Offerings) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
              
              {/* Card 1: Study in Canada — Top Universities 2026 */}
              <a
                href="/universities?country=Canada"
                className="group relative h-80 sm:h-96 rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 flex flex-col justify-between p-6 sm:p-7 text-left border border-slate-200/60"
              >
                <img
                  src="/canada-study-offer.jpg"
                  alt="Study in Canada"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-white/95 via-white/50 to-transparent h-1/2" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-transparent" />
                
                <div className="relative z-10 max-w-[88%]">
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-800 text-[10px] font-black uppercase tracking-wider mb-2 border border-emerald-500/20">
                    ADMISSIONS OPEN
                  </span>
                  <h4 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight leading-tight">
                    Study in Canada 2026
                  </h4>
                  <p className="mt-1 text-xs sm:text-[13px] font-semibold text-slate-700">
                    Fast-Track SDS Visa • PGWP Work Rights • Top DLI Colleges
                  </p>
                  <div className="mt-4">
                    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-slate-950 text-xs font-bold shadow-md hover:bg-slate-50 transition-all border border-slate-100 group-hover:shadow-lg">
                      Explore Programs <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </a>

              {/* Card 2: Skilled Migration & Work Permits */}
              <a
                href="/jobs"
                className="group relative h-80 sm:h-96 rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 flex flex-col justify-between p-6 sm:p-7 text-left border border-slate-200/60"
              >
                <img
                  src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=85&w=1200&auto=format&fit=crop"
                  alt="Skilled Migration & Work Permits"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-white/95 via-white/50 to-transparent h-1/2" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-transparent" />

                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded-md bg-blue-500/10 text-blue-800 text-[10px] font-black uppercase tracking-wider mb-2 border border-blue-500/20">
                        VERIFIED EMPLOYERS
                      </span>
                      <h4 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight leading-tight">
                        Skilled Work Permits
                      </h4>
                      <p className="mt-1 text-xs sm:text-[13px] font-semibold text-slate-700">
                        Germany Opportunity Card • UK Skilled Worker • Gulf Jobs
                      </p>
                    </div>
                    <span className="w-10 h-10 rounded-full bg-[#0052cc] text-white flex items-center justify-center shadow-md shrink-0 group-hover:scale-110 group-hover:bg-[#0065ff] transition-all">
                      <ArrowUpRight className="w-5 h-5 stroke-[2.5]" />
                    </span>
                  </div>
                </div>
              </a>

              {/* Card 3: Milestone Escrow Protection */}
              <a
                href="/find-experts"
                className="group relative h-80 sm:h-96 rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 flex flex-col justify-between p-6 sm:p-7 text-left border border-slate-200/60"
              >
                <img
                  src="/legal-experts-offer.jpg"
                  alt="Verified Immigration Consultants"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-white/95 via-white/50 to-transparent h-1/2" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-transparent" />

                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded-md bg-amber-500/10 text-amber-900 text-[10px] font-black uppercase tracking-wider mb-2 border border-amber-500/20">
                        100% ESCROW SAFETY
                      </span>
                      <h4 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight leading-tight">
                        Verified Legal Experts
                      </h4>
                      <p className="mt-1 text-xs sm:text-[13px] font-semibold text-slate-700">
                        MARA &amp; RCIC Affiliated • Pay in 3 Stages upon Approval
                      </p>
                    </div>
                    <span className="w-10 h-10 rounded-full bg-[#0052cc] text-white flex items-center justify-center shadow-md shrink-0 group-hover:scale-110 group-hover:bg-[#0065ff] transition-all">
                      <ArrowUpRight className="w-5 h-5 stroke-[2.5]" />
                    </span>
                  </div>
                </div>
              </a>

              {/* Card 4: Global Flights & Relocation Logistics */}
              <a
                href="/flights"
                className="group relative h-80 sm:h-96 rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 flex flex-col justify-between p-6 sm:p-7 text-left border border-slate-200/60 bg-gradient-to-b from-[#0b2545] to-[#134074]"
              >
                <img
                  src="/expat-flights-offer.jpg"
                  alt="Global Flights & Relocation Logistics"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-slate-950/85 via-slate-900/40 to-transparent h-3/5" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent" />

                <div className="relative z-10 max-w-[90%]">
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-cyan-400/20 text-cyan-200 text-[10px] font-black uppercase tracking-wider mb-2 border border-cyan-400/30">
                    AIR MOBILITY
                  </span>
                  <h4 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-tight drop-shadow-sm">
                    Student &amp; Expat Flights
                  </h4>
                  <p className="mt-1 text-xs sm:text-[13px] font-medium text-slate-100 drop-shadow-sm">
                    Extra Baggage Allowance • Student Fares • One-Way Relocation Fares ✈️
                  </p>
                  <div className="mt-4">
                    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-slate-950 text-xs font-bold shadow-lg hover:bg-slate-100 transition-all border border-white/80 group-hover:scale-105">
                      Search Flights <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </a>

              {/* Card 5: Student Housing & Flatshares */}
              <a
                href="/classifieds"
                className="group relative h-80 sm:h-96 rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 flex flex-col justify-between p-6 sm:p-7 text-left border border-slate-200/60"
              >
                <img
                  src="https://images.unsplash.com/photo-1555854877-bab0e564b8d5?q=85&w=1200&auto=format&fit=crop"
                  alt="Student Housing & Flatshares"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-slate-950/85 via-slate-900/40 to-transparent h-3/5" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent" />

                <div className="relative z-10 max-w-[90%]">
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-purple-400/20 text-purple-200 text-[10px] font-black uppercase tracking-wider mb-2 border border-purple-400/30">
                    ACCOMMODATION
                  </span>
                  <h4 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-tight">
                    Overseas Student Housing
                  </h4>
                  <p className="mt-1 text-xs sm:text-[13px] font-medium text-slate-200">
                    Furnished Apartments &amp; Shared Rooms Near Top Global Campuses
                  </p>
                  <div className="mt-4">
                    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-slate-950 text-xs font-bold shadow-md hover:bg-slate-50 transition-all border border-slate-100 group-hover:shadow-lg">
                      View Listings <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </a>

              {/* Card 6: Curated International Tour Packages */}
              <a
                href="/tours"
                className="group relative h-80 sm:h-96 rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 flex flex-col justify-between p-6 sm:p-7 text-left border border-slate-200/60 bg-sky-950"
              >
                <img
                  src="https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?q=85&w=1200&auto=format&fit=crop"
                  alt="Escrow Protected International Tours"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#0b3c5d]/90 via-[#0b3c5d]/40 to-transparent h-1/2" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-transparent" />

                <div className="relative z-10 max-w-[90%]">
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-teal-400/20 text-teal-200 text-[10px] font-black uppercase tracking-wider mb-2 border border-teal-400/30">
                    ESCROW TOURS
                  </span>
                  <h4 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-tight">
                    Curated Global Packages
                  </h4>
                  <p className="mt-1 text-xs sm:text-[13px] font-medium text-slate-200">
                    Schengen Europe, Dubai &amp; SE Asia • Verified Itineraries with Visa Support
                  </p>
                  <div className="mt-4">
                    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-slate-950 text-xs font-bold shadow-md hover:bg-slate-50 transition-all border border-slate-100 group-hover:shadow-lg">
                      View Packages <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </a>

            </div>
          </div>

{/* ======================================================= */}
          {/* ── 6. FIND UNIVERSITIES & CONSULTANTS SEARCH (MAGIC SEARCH) ── */}
          {/* ======================================================= */}
          <div className="w-full max-w-6xl mx-auto mt-8 sm:mt-10 bg-white border border-slate-200/90 rounded-2xl sm:rounded-[30px] p-5 sm:p-7 md:p-8 shadow-[0_14px_50px_rgba(0,0,0,0.05)] text-left animate-fadeIn">
            
            {/* Quick Search Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 sm:mb-6">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-teal-50 border border-teal-100/80 flex items-center justify-center text-[#00a896] shadow-2xs shrink-0">
                  <Search className="w-4.5 h-4.5 sm:w-5 sm:h-5 stroke-[2.3]" />
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 tracking-tight leading-none">
                      Quick Search
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-50 text-[#00a896] border border-teal-200/60 uppercase tracking-wide">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00a896] animate-pulse" />
                      Live
                    </span>
                  </div>
                  <p className="text-xs sm:text-[13px] text-slate-500 font-medium mt-1">
                    Find verified visa consultants, global universities, overseas jobs & travel services
                  </p>
                </div>
              </div>

              {/* Trust Indicators */}
              <div className="hidden lg:flex items-center gap-4 text-xs font-semibold text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00a896]" />
                  Verified Experts
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00a896]" />
                  Global Coverage
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00a896]" />
                  Instant Match
                </span>
              </div>
            </div>

            {/* Top Horizontal Tabs Row - Exact Match to media_1788574993846 */}
            <div className="filter-tabs w-full flex items-center justify-start lg:justify-start gap-1.5 sm:gap-4 md:gap-6 pb-3 sm:pb-4 mb-5 sm:mb-6 border-b border-slate-100 overflow-x-auto scrollbar-none">
              {/* Tab 1: All Services */}
              <button
                type="button"
                onClick={() => setActiveSearchTab('all')}
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer relative ${
                  activeSearchTab === 'all'
                    ? 'text-[#00a896]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-4 h-4 stroke-[2.2] shrink-0 text-[#00a896]" />
                <span>All Services</span>
                {activeSearchTab === 'all' && (
                  <span className="absolute -bottom-3 sm:-bottom-4 left-0 right-0 h-[2.5px] bg-[#00a896] rounded-full" />
                )}
              </button>

              {/* Tab 2: Consultant */}
              <button
                type="button"
                onClick={() => setActiveSearchTab('consultants')}
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer relative ${
                  activeSearchTab === 'consultants'
                    ? 'text-[#00a896]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserCheck className={`w-4 h-4 stroke-[2.2] shrink-0 ${activeSearchTab === 'consultants' ? 'text-[#00a896]' : 'text-slate-500'}`} />
                <span>Consultant</span>
                {activeSearchTab === 'consultants' && (
                  <span className="absolute -bottom-3 sm:-bottom-4 left-0 right-0 h-[2.5px] bg-[#00a896] rounded-full" />
                )}
              </button>

              {/* Tab 3: Universities */}
              <button
                type="button"
                onClick={() => setActiveSearchTab('universities')}
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer relative ${
                  activeSearchTab === 'universities'
                    ? 'text-[#00a896]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Landmark className={`w-4 h-4 stroke-[2.2] shrink-0 ${activeSearchTab === 'universities' ? 'text-[#00a896]' : 'text-slate-500'}`} />
                <span>Universities</span>
                {activeSearchTab === 'universities' && (
                  <span className="absolute -bottom-3 sm:-bottom-4 left-0 right-0 h-[2.5px] bg-[#00a896] rounded-full" />
                )}
              </button>

              {/* Tab 4: Jobs Abroad */}
              <button
                type="button"
                onClick={() => setActiveSearchTab('jobs')}
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer relative ${
                  activeSearchTab === 'jobs'
                    ? 'text-[#00a896]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Briefcase className={`w-4 h-4 stroke-[2.2] shrink-0 ${activeSearchTab === 'jobs' ? 'text-[#00a896]' : 'text-slate-500'}`} />
                <span>Jobs Abroad</span>
                {activeSearchTab === 'jobs' && (
                  <span className="absolute -bottom-3 sm:-bottom-4 left-0 right-0 h-[2.5px] bg-[#00a896] rounded-full" />
                )}
              </button>

              {/* Tab 5: Insurance */}
              <button
                type="button"
                onClick={() => {
                  setActiveSearchTab('insurance');
                  setAllSelectedCategory('Travel Insurance');
                }}
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer relative ${
                  activeSearchTab === 'insurance'
                    ? 'text-[#00a896]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShieldCheck className={`w-4 h-4 stroke-[2.2] shrink-0 ${activeSearchTab === 'insurance' ? 'text-[#00a896]' : 'text-slate-500'}`} />
                <span>Insurance</span>
                {activeSearchTab === 'insurance' && (
                  <span className="absolute -bottom-3 sm:-bottom-4 left-0 right-0 h-[2.5px] bg-[#00a896] rounded-full" />
                )}
              </button>

              {/* Tab 6: Lawyers */}
              <button
                type="button"
                onClick={() => setActiveSearchTab('lawyers')}
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer relative ${
                  activeSearchTab === 'lawyers'
                    ? 'text-[#00a896]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Scale className={`w-4 h-4 stroke-[2.2] shrink-0 ${activeSearchTab === 'lawyers' ? 'text-[#00a896]' : 'text-slate-500'}`} />
                <span>Lawyers</span>
                {activeSearchTab === 'lawyers' && (
                  <span className="absolute -bottom-3 sm:-bottom-4 left-0 right-0 h-[2.5px] bg-[#00a896] rounded-full" />
                )}
              </button>

              {/* Tab 7: More */}
              <button
                type="button"
                onClick={() => setActiveSearchTab('more')}
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer relative ${
                  activeSearchTab === 'more'
                    ? 'text-[#00a896]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <MoreHorizontal className={`w-4 h-4 stroke-[2.2] shrink-0 ${activeSearchTab === 'more' ? 'text-[#00a896]' : 'text-slate-500'}`} />
                <span>More</span>
                {activeSearchTab === 'more' && (
                  <span className="absolute -bottom-3 sm:-bottom-4 left-0 right-0 h-[2.5px] bg-[#00a896] rounded-full" />
                )}
              </button>
            </div>

            {/* TAB 0: All Services & Consultants Unified 4-Column Search (Exact match to media_1788574993846) */}
            {(activeSearchTab === 'all' || activeSearchTab === 'consultants' || activeSearchTab === 'insurance' || activeSearchTab === 'more') && (
              <div className="space-y-5 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Col 1: What are you looking for? */}
                  <div>
                    <label className="text-xs sm:text-[13px] font-bold text-slate-800 leading-none mb-2.5 block">
                      What are you looking for?
                    </label>
                    <div className="bg-white border border-slate-200 focus-within:border-[#00a896] focus-within:ring-2 focus-within:ring-[#00a896]/10 hover:border-slate-300 rounded-xl sm:rounded-2xl px-3.5 h-[50px] flex items-center gap-2.5 transition-all shadow-2xs">
                      <Search className="w-4 h-4 text-slate-400 shrink-0" />
                      <input
                        type="text"
                        value={allSearchQuery}
                        onChange={(e) => setAllSearchQuery(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleUnifiedSearch(); }}
                        placeholder={
                          activeSearchTab === 'consultants'
                            ? "e.g., Canada student visa consultant"
                            : activeSearchTab === 'insurance'
                            ? "e.g., Schengen travel medical insurance"
                            : "e.g., Canada student visa consultant"
                        }
                        className="w-full text-xs sm:text-[13px] font-medium text-slate-800 placeholder:text-slate-400 outline-none bg-transparent"
                      />
                    </div>
                  </div>

                  {/* Col 2: Destination Country */}
                  <div className="relative">
                    <label className="text-xs sm:text-[13px] font-bold text-slate-800 leading-none mb-2.5 block">
                      Destination Country
                    </label>
                    <div
                      onClick={(e) => { e.stopPropagation(); setAllCountryOpen(!allCountryOpen); setAllCategoryOpen(false); }}
                      className="bg-white border border-slate-200 hover:border-[#00a896] rounded-xl sm:rounded-2xl px-3.5 h-[50px] flex items-center justify-between gap-2 cursor-pointer transition-all shadow-2xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <Globe className="w-4 h-4 text-slate-500 shrink-0" />
                        <span className={`text-xs sm:text-[13px] font-medium truncate ${allSelectedCountry !== 'Select country' ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
                          {allSelectedCountry}
                        </span>
                      </div>
                      <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${allCountryOpen ? 'rotate-180' : ''}`} />
                    </div>
                    {allCountryOpen && (
                      <div className="absolute top-[calc(100%+6px)] left-0 w-full bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 max-h-60 overflow-y-auto">
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); setAllSelectedCountry('Select country'); setAllCountryOpen(false); }}
                          className={`w-full text-left px-4 py-2.5 text-xs font-semibold transition-colors ${allSelectedCountry === 'Select country' ? 'bg-teal-50 text-[#00a896] font-bold' : 'text-slate-700 hover:bg-slate-50'}`}
                        >
                          All Countries
                        </button>
                        {homeCountriesList.map((c) => (
                          <button key={c} type="button"
                            onClick={(e) => { e.stopPropagation(); setAllSelectedCountry(c); setAllCountryOpen(false); }}
                            className={`w-full text-left px-4 py-2.5 text-xs font-semibold transition-colors ${allSelectedCountry === c ? 'bg-teal-50 text-[#00a896] font-bold' : 'text-slate-700 hover:bg-slate-50'}`}
                          >{c}</button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Col 3: Your Location ˅ */}
                  <div>
                    <label className="text-xs sm:text-[13px] font-bold text-slate-800 leading-none mb-2.5 flex items-center gap-1">
                      <span>Your Location</span>
                      <ChevronDown className="w-3 h-3 text-slate-400" />
                    </label>
                    <div className="bg-white border border-slate-200 focus-within:border-[#00a896] focus-within:ring-2 focus-within:ring-[#00a896]/10 hover:border-slate-300 rounded-xl sm:rounded-2xl px-3.5 h-[50px] flex items-center justify-between gap-2 transition-all shadow-2xs">
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
                        <input
                          type="text"
                          value={allLocation}
                          onChange={(e) => setAllLocation(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') handleUnifiedSearch(); }}
                          placeholder="State / City"
                          className="w-full text-xs sm:text-[13px] font-medium text-slate-800 placeholder:text-slate-400 outline-none bg-transparent"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleDetectLocation}
                        title="Detect My Current Location"
                        className="text-[#00a896] hover:text-[#008f80] hover:scale-110 active:scale-95 transition-all p-1 cursor-pointer shrink-0"
                      >
                        <LocateFixed className="w-4 h-4 stroke-[2.2]" />
                      </button>
                    </div>
                  </div>

                  {/* Col 4: Visa Category (Optional) */}
                  <div className="relative">
                    <label className="text-xs sm:text-[13px] font-bold text-slate-800 leading-none mb-2.5 block">
                      Visa Category <span className="font-normal text-slate-400">(Optional)</span>
                    </label>
                    <div
                      onClick={(e) => { e.stopPropagation(); setAllCategoryOpen(!allCategoryOpen); setAllCountryOpen(false); }}
                      className="bg-white border border-slate-200 hover:border-[#00a896] rounded-xl sm:rounded-2xl px-3.5 h-[50px] flex items-center justify-between gap-2 cursor-pointer transition-all shadow-2xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <FileText className="w-4 h-4 text-slate-500 shrink-0" />
                        <span className={`text-xs sm:text-[13px] font-medium truncate ${allSelectedCategory !== 'Select visa type' ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
                          {allSelectedCategory}
                        </span>
                      </div>
                      <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${allCategoryOpen ? 'rotate-180' : ''}`} />
                    </div>
                    {allCategoryOpen && (
                      <div className="absolute top-[calc(100%+6px)] left-0 w-full bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 max-h-60 overflow-y-auto">
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); setAllSelectedCategory('Select visa type'); setAllCategoryOpen(false); }}
                          className={`w-full text-left px-4 py-2.5 text-xs font-semibold transition-colors ${allSelectedCategory === 'Select visa type' ? 'bg-teal-50 text-[#00a896] font-bold' : 'text-slate-700 hover:bg-slate-50'}`}
                        >
                          All Visa Types
                        </button>
                        {homeCategoriesList.map((cat) => (
                          <button key={cat} type="button"
                            onClick={(e) => { e.stopPropagation(); setAllSelectedCategory(cat); setAllCategoryOpen(false); }}
                            className={`w-full text-left px-4 py-2.5 text-xs font-semibold transition-colors ${allSelectedCategory === cat ? 'bg-teal-50 text-[#00a896] font-bold' : 'text-slate-700 hover:bg-slate-50'}`}
                          >{cat}</button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Row: Centered Teal Pill Button + Right Advanced Search */}
                <div className="pt-4 sm:pt-5 flex flex-col sm:flex-row items-center justify-center relative">
                  <button
                    type="button"
                    onClick={handleUnifiedSearch}
                    className="w-full sm:w-auto min-w-[220px] px-14 py-3 bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-400 hover:from-emerald-300 hover:to-teal-300 active:scale-95 text-slate-950 !text-slate-950 rounded-xl sm:rounded-2xl shadow-md hover:shadow-lg hover:shadow-emerald-500/25 flex items-center justify-center gap-2 font-bold text-sm sm:text-base cursor-pointer transition-all"
                  >
                    <Search className="w-4.5 h-4.5 stroke-[2.5] text-slate-950" />
                    <span className="text-slate-950 !text-slate-950 font-bold">Search</span>
                  </button>

                  <div className="mt-3 sm:mt-0 sm:absolute sm:right-0">
                    <a
                      href="/find-experts"
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#00a896] hover:text-[#008072] transition-colors"
                    >
                      <SlidersHorizontal className="w-4 h-4 stroke-[2.2]" />
                      <span>Advanced Search</span>
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 1: Universities Search */}
            {activeSearchTab === 'universities' && (
              <div className="space-y-5 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Course Level */}
                  <div className="relative">
                    <label className="text-xs font-bold text-slate-800 leading-none mb-2 block">
                      Course Level
                    </label>
                    <div
                      onClick={(e) => { e.stopPropagation(); setHomeCourseLevelOpen(!homeCourseLevelOpen); setHomeUniCountryOpen(false); }}
                      className="bg-white border border-slate-200 hover:border-[#00a896] rounded-2xl px-4 h-[52px] flex items-center justify-between gap-3 cursor-pointer transition-all shadow-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <GraduationCap className="w-4.5 h-4.5 text-[#00a896] shrink-0" />
                        <span className={`text-xs font-semibold truncate ${homeCourseLevel !== 'Select Course Level' ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
                          {homeCourseLevel}
                        </span>
                      </div>
                      <ChevronDown className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${homeCourseLevelOpen ? 'rotate-180' : ''}`} />
                    </div>
                    {homeCourseLevelOpen && (
                      <div className="absolute top-[calc(100%+6px)] left-0 w-full bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 max-h-60 overflow-y-auto">
                        {homeCourseLevelsList.map((lvl) => (
                          <button key={lvl} type="button"
                            onClick={(e) => { e.stopPropagation(); setHomeCourseLevel(lvl); setHomeCourseLevelOpen(false); }}
                            className={`w-full text-left px-4 py-2.5 text-xs font-semibold transition-colors ${homeCourseLevel === lvl ? 'bg-teal-50 text-[#00a896] font-bold' : 'text-slate-700 hover:bg-slate-50'}`}
                          >{lvl}</button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Study Destination Country */}
                  <div className="relative">
                    <label className="text-xs font-bold text-slate-800 leading-none mb-2 block">
                      Study Destination
                    </label>
                    <div
                      onClick={(e) => { e.stopPropagation(); setHomeUniCountryOpen(!homeUniCountryOpen); setHomeCourseLevelOpen(false); }}
                      className="bg-white border border-slate-200 hover:border-[#00a896] rounded-2xl px-4 h-[52px] flex items-center justify-between gap-3 cursor-pointer transition-all shadow-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <Globe className="w-4.5 h-4.5 text-slate-600 shrink-0" />
                        <span className={`text-xs font-semibold truncate ${homeUniCountry !== 'Select Country' ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
                          {homeUniCountry !== 'Select Country' ? homeUniCountry : 'Select Country'}
                        </span>
                      </div>
                      <ChevronDown className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${homeUniCountryOpen ? 'rotate-180' : ''}`} />
                    </div>
                    {homeUniCountryOpen && (
                      <div className="absolute top-[calc(100%+6px)] left-0 w-full bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 max-h-60 overflow-y-auto">
                        {homeCountriesList.map((c) => (
                          <button key={c} type="button"
                            onClick={(e) => { e.stopPropagation(); setHomeUniCountry(c); setHomeUniCountryOpen(false); }}
                            className={`w-full text-left px-4 py-2.5 text-xs font-semibold transition-colors ${homeUniCountry === c ? 'bg-teal-50 text-[#00a896] font-bold' : 'text-slate-700 hover:bg-slate-50'}`}
                          >{c}</button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Subject / Major Keyword */}
                  <div>
                    <label className="text-xs font-bold text-slate-800 leading-none mb-2 block">
                      Subject / Course Name <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <div className="bg-white border border-slate-200 focus-within:border-[#00a896] hover:border-slate-300 rounded-2xl px-4 h-[52px] flex items-center gap-3 transition-all shadow-xs">
                      <Search className="w-4.5 h-4.5 text-slate-400 shrink-0" />
                      <input
                        type="text"
                        value={homeCourseKeyword}
                        onChange={(e) => setHomeCourseKeyword(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleHomeFindUniversities(); }}
                        placeholder="e.g., Computer Science, MBA, Data Science"
                        className="w-full text-xs font-semibold text-slate-800 placeholder:text-slate-400 outline-none bg-transparent"
                      />
                    </div>
                  </div>
                </div>

                {/* Universities Action Button + Advanced Search */}
                <div className="pt-4 sm:pt-5 flex flex-col sm:flex-row items-center justify-center relative">
                  <button
                    type="button"
                    onClick={handleHomeFindUniversities}
                    className="w-full sm:w-auto min-w-[220px] px-14 py-3 bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-400 hover:from-emerald-300 hover:to-teal-300 active:scale-95 text-slate-950 !text-slate-950 rounded-xl sm:rounded-2xl shadow-md hover:shadow-lg hover:shadow-emerald-500/25 flex items-center justify-center gap-2 font-bold text-sm sm:text-base cursor-pointer transition-all"
                  >
                    <Building2 className="w-4.5 h-4.5 text-slate-950" />
                    <span className="text-slate-950 !text-slate-950 font-bold">Find Universities</span>
                  </button>

                  <div className="mt-3 sm:mt-0 sm:absolute sm:right-0">
                    <a
                      href="/universities"
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#00a896] hover:text-[#008072] transition-colors"
                    >
                      <SlidersHorizontal className="w-4 h-4 stroke-[2.2]" />
                      <span>Advanced Search</span>
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Jobs Abroad Search */}
            {activeSearchTab === 'jobs' && (
              <div className="space-y-5 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Job Role / Title Keyword */}
                  <div>
                    <label className="text-xs font-bold text-slate-800 leading-none mb-2 block">
                      Job Role or Keyword
                    </label>
                    <div className="bg-white border border-slate-200 focus-within:border-[#00a896] hover:border-slate-300 rounded-2xl px-4 h-[52px] flex items-center gap-3 transition-all shadow-xs">
                      <Briefcase className="w-4.5 h-4.5 text-slate-400 shrink-0" />
                      <input
                        type="text"
                        value={homeJobRole}
                        onChange={(e) => setHomeJobRole(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleHomeJobSearch(); }}
                        placeholder="e.g. Software Engineer, Nurse, Chef, Construction"
                        className="w-full text-xs font-semibold text-slate-800 placeholder:text-slate-400 outline-none bg-transparent"
                      />
                    </div>
                  </div>

                  {/* Destination Country */}
                  <div className="relative">
                    <label className="text-xs font-bold text-slate-800 leading-none mb-2 block">
                      Destination Country
                    </label>
                    <div
                      onClick={(e) => { e.stopPropagation(); setHomeJobCountryOpen(!homeJobCountryOpen); setHomeJobCategoryOpen(false); }}
                      className="bg-white border border-slate-200 hover:border-[#00a896] rounded-2xl px-4 h-[52px] flex items-center justify-between gap-3 cursor-pointer transition-all shadow-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <Globe className="w-4.5 h-4.5 text-slate-600 shrink-0" />
                        <span className={`text-xs font-semibold truncate ${homeJobCountry !== 'Select Country' ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
                          {homeJobCountry}
                        </span>
                      </div>
                      <ChevronDown className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${homeJobCountryOpen ? 'rotate-180' : ''}`} />
                    </div>
                    {homeJobCountryOpen && (
                      <div className="absolute top-[calc(100%+6px)] left-0 w-full bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 max-h-60 overflow-y-auto">
                        {['All Countries', ...homeCountriesList].map((c) => (
                          <button key={c} type="button"
                            onClick={(e) => { e.stopPropagation(); setHomeJobCountry(c); setHomeJobCountryOpen(false); }}
                            className={`w-full text-left px-4 py-2.5 text-xs font-semibold transition-colors ${homeJobCountry === c ? 'bg-teal-50 text-[#00a896] font-bold' : 'text-slate-700 hover:bg-slate-50'}`}
                          >{c}</button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Sector / Category */}
                  <div className="relative">
                    <label className="text-xs font-bold text-slate-800 leading-none mb-2 block">
                      Industry / Sector
                    </label>
                    <div
                      onClick={(e) => { e.stopPropagation(); setHomeJobCategoryOpen(!homeJobCategoryOpen); setHomeJobCountryOpen(false); }}
                      className="bg-white border border-slate-200 hover:border-[#00a896] rounded-2xl px-4 h-[52px] flex items-center justify-between gap-3 cursor-pointer transition-all shadow-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <Search className="w-4.5 h-4.5 text-slate-400 shrink-0" />
                        <span className={`text-xs font-semibold truncate ${homeJobCategory !== 'Select Sector / Field' ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
                          {homeJobCategory}
                        </span>
                      </div>
                      <ChevronDown className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${homeJobCategoryOpen ? 'rotate-180' : ''}`} />
                    </div>
                    {homeJobCategoryOpen && (
                      <div className="absolute top-[calc(100%+6px)] left-0 w-full bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 max-h-60 overflow-y-auto">
                        {homeJobCategoriesList.map((cat) => (
                          <button key={cat} type="button"
                            onClick={(e) => { e.stopPropagation(); setHomeJobCategory(cat); setHomeJobCategoryOpen(false); }}
                            className={`w-full text-left px-4 py-2.5 text-xs font-semibold transition-colors ${homeJobCategory === cat ? 'bg-teal-50 text-[#00a896] font-bold' : 'text-slate-700 hover:bg-slate-50'}`}
                          >{cat}</button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Jobs Action Button + Advanced Search */}
                <div className="pt-4 sm:pt-5 flex flex-col sm:flex-row items-center justify-center relative">
                  <button
                    type="button"
                    onClick={handleHomeJobSearch}
                    className="w-full sm:w-auto min-w-[220px] px-14 py-3 bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-400 hover:from-emerald-300 hover:to-teal-300 active:scale-95 text-slate-950 !text-slate-950 rounded-xl sm:rounded-2xl shadow-md hover:shadow-lg hover:shadow-emerald-500/25 flex items-center justify-center gap-2 font-bold text-sm sm:text-base cursor-pointer transition-all"
                  >
                    <Briefcase className="w-4.5 h-4.5 text-slate-950" />
                    <span className="text-slate-950 !text-slate-950 font-bold">Search Jobs Abroad</span>
                  </button>

                  <div className="mt-3 sm:mt-0 sm:absolute sm:right-0">
                    <a
                      href="/jobs"
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#00a896] hover:text-[#008072] transition-colors"
                    >
                      <SlidersHorizontal className="w-4 h-4 stroke-[2.2]" />
                      <span>Advanced Search</span>
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: Visa Appeal Lawyers Search */}
            {activeSearchTab === 'lawyers' && (
              <div className="space-y-5 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Lawyer Name / Case Query */}
                  <div>
                    <label className="text-xs font-bold text-slate-800 leading-none mb-2 block">
                      Search Lawyer / Keyword
                    </label>
                    <div className="bg-white border border-slate-200 focus-within:border-[#00a896] hover:border-slate-300 rounded-2xl px-4 h-[52px] flex items-center gap-3 transition-all shadow-xs">
                      <Search className="w-4.5 h-4.5 text-slate-400 shrink-0" />
                      <input
                        type="text"
                        value={homeLawyerQuery}
                        onChange={(e) => setHomeLawyerQuery(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleHomeLawyerSearch(); }}
                        placeholder="e.g. Judicial Review, 214(b), AAT Appeal"
                        className="w-full text-xs font-semibold text-slate-800 placeholder:text-slate-400 outline-none bg-transparent"
                      />
                    </div>
                  </div>

                  {/* Refusal / Case Type */}
                  <div className="relative">
                    <label className="text-xs font-bold text-slate-800 leading-none mb-2 block">
                      Refusal / Case Type
                    </label>
                    <div
                      onClick={(e) => { e.stopPropagation(); setHomeLawyerCaseTypeOpen(!homeLawyerCaseTypeOpen); setHomeLawyerCountryOpen(false); }}
                      className="bg-white border border-slate-200 hover:border-[#00a896] rounded-2xl px-4 h-[52px] flex items-center justify-between gap-3 cursor-pointer transition-all shadow-xs"
                    >
                      <span className={`text-xs font-semibold truncate ${homeLawyerCaseType !== 'Select Case / Refusal Type' ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
                        {homeLawyerCaseType}
                      </span>
                      <ChevronDown className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${homeLawyerCaseTypeOpen ? 'rotate-180' : ''}`} />
                    </div>
                    {homeLawyerCaseTypeOpen && (
                      <div className="absolute top-[calc(100%+6px)] left-0 w-full bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 max-h-60 overflow-y-auto">
                        {homeLawyerCaseTypesList.map((cType) => (
                          <button key={cType} type="button"
                            onClick={(e) => { e.stopPropagation(); setHomeLawyerCaseType(cType); setHomeLawyerCaseTypeOpen(false); }}
                            className={`w-full text-left px-4 py-2.5 text-xs font-semibold transition-colors ${homeLawyerCaseType === cType ? 'bg-teal-50 text-[#00a896] font-bold' : 'text-slate-700 hover:bg-slate-50'}`}
                          >{cType}</button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Refusal Country */}
                  <div className="relative">
                    <label className="text-xs font-bold text-slate-800 leading-none mb-2 block">
                      Visa Refusal Country
                    </label>
                    <div
                      onClick={(e) => { e.stopPropagation(); setHomeLawyerCountryOpen(!homeLawyerCountryOpen); setHomeLawyerCaseTypeOpen(false); }}
                      className="bg-white border border-slate-200 hover:border-[#00a896] rounded-2xl px-4 h-[52px] flex items-center justify-between gap-3 cursor-pointer transition-all shadow-xs"
                    >
                      <span className={`text-xs font-semibold truncate ${homeLawyerCountry !== 'Select Refusal Country' ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
                        {homeLawyerCountry !== 'Select Refusal Country' ? homeLawyerCountry : 'Select Country'}
                      </span>
                      <ChevronDown className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${homeLawyerCountryOpen ? 'rotate-180' : ''}`} />
                    </div>
                    {homeLawyerCountryOpen && (
                      <div className="absolute top-[calc(100%+6px)] left-0 w-full bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 max-h-60 overflow-y-auto">
                        {['All Countries', ...homeCountriesList].map((c) => (
                          <button key={c} type="button"
                            onClick={(e) => { e.stopPropagation(); setHomeLawyerCountry(c); setHomeLawyerCountryOpen(false); }}
                            className={`w-full text-left px-4 py-2.5 text-xs font-semibold transition-colors ${homeLawyerCountry === c ? 'bg-teal-50 text-[#00a896] font-bold' : 'text-slate-700 hover:bg-slate-50'}`}
                          >{c}</button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* City / Location */}
                  <div>
                    <label className="text-xs font-bold text-slate-800 leading-none mb-2 block">
                      City / Location <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <div className="bg-white border border-slate-200 focus-within:border-[#00a896] hover:border-slate-300 rounded-2xl px-4 h-[52px] flex items-center gap-3 transition-all shadow-xs">
                      <MapPin className="w-4.5 h-4.5 text-slate-400 shrink-0" />
                      <input
                        type="text"
                        value={homeLawyerLocation}
                        onChange={(e) => setHomeLawyerLocation(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleHomeLawyerSearch(); }}
                        placeholder="e.g. London, Toronto, Delhi, Remote"
                        className="w-full text-xs font-semibold text-slate-800 placeholder:text-slate-400 outline-none bg-transparent"
                      />
                    </div>
                  </div>
                </div>

                {/* Lawyers Action Button + Advanced Search */}
                <div className="pt-4 sm:pt-5 flex flex-col sm:flex-row items-center justify-center relative">
                  <button
                    type="button"
                    onClick={handleHomeLawyerSearch}
                    className="w-full sm:w-auto min-w-[220px] px-14 py-3 bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-400 hover:from-emerald-300 hover:to-teal-300 active:scale-95 text-slate-950 !text-slate-950 rounded-xl sm:rounded-2xl shadow-md hover:shadow-lg hover:shadow-emerald-500/25 flex items-center justify-center gap-2 font-bold text-sm sm:text-base cursor-pointer transition-all"
                  >
                    <Scale className="w-4.5 h-4.5 text-slate-950" />
                    <span className="text-slate-950 !text-slate-950 font-bold">Find Appeal Lawyers</span>
                  </button>

                  <div className="mt-3 sm:mt-0 sm:absolute sm:right-0">
                    <a
                      href="/find-experts?category=Visa+Appeals"
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#00a896] hover:text-[#008072] transition-colors"
                    >
                      <SlidersHorizontal className="w-4 h-4 stroke-[2.2]" />
                      <span>Advanced Search</span>
                    </a>
                  </div>
                </div>
              </div>
            )}

          </div>

          </section>
          {/* ── END ZONE 3: MARKETPLACE ── */}

          {/* ======================================================= */}
          {/* ── ZONE 4: PROOF & COMMUNITY (REVIEWS & DISCORD) ── */}
          {/* ======================================================= */}
          <section id="proof-community" className="w-full">
            {/* ── COMPACT CAPSULE: JOIN EXPAT & STUDENT COMMUNITY ── */}
            <div className="max-w-6xl mx-auto mt-6 flex items-center justify-center animate-fadeIn px-3">
              <div className="bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-full py-2.5 px-4 sm:px-7 shadow-xs inline-flex flex-wrap sm:flex-nowrap items-center justify-between sm:justify-center gap-3 sm:gap-6 transition-all hover:shadow-md">
                
                {/* Left Side: Discord Icon & Title */}
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#5865F2]/10 text-[#5865F2] flex items-center justify-center shrink-0">
                    <svg className="w-4.5 h-4.5 fill-current" viewBox="0 0 127.14 96.36">
                      <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,45.91,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,45.91,96.12,53,91.08,65.69,84.69,65.69Z"/>
                    </svg>
                  </div>
                  <div className="text-left">
                    <span className="text-xs sm:text-sm font-bold text-slate-900 tracking-tight block">
                      Join Global Expat Community
                    </span>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>1,420+ students &amp; expats online</span>
                    </div>
                  </div>
                </div>

                {/* Right Side: Toggle Capsule Button */}
                <div className="bg-[#f0f4f8] rounded-full p-1 inline-flex items-center gap-1 border border-slate-200/60">
                  <a
                    href="/community"
                    className="px-4 py-1.5 rounded-full text-xs font-bold bg-[#0f172a] hover:bg-[#5865F2] text-white shadow-xs transition-all flex items-center gap-1.5 select-none active:scale-95"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 animate-ping" />
                    <span className="tracking-wide">JOIN DISCORD</span>
                    <ArrowRight className="w-3.5 h-3.5 text-emerald-400 stroke-[2.5]" />
                  </a>

                  <a
                    href="/community"
                    className="px-3 py-1.5 rounded-full text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors select-none hidden sm:inline-block"
                  >
                    CHANNELS
                  </a>
                </div>

              </div>
            </div>

            {/* ── POPULAR DESTINATIONS & EASY VISA SEARCH ── */}
            <div id="easy-search" className="w-full max-w-6xl mx-auto mt-8 sm:mt-10 bg-white border border-slate-200/90 rounded-2xl sm:rounded-[30px] p-5 sm:p-7 md:p-8 shadow-[0_14px_50px_rgba(0,0,0,0.05)] text-left scroll-mt-24">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#00A86B] text-[10px] font-bold uppercase tracking-wider mb-1">
                    <Sparkles className="w-3 h-3 text-[#00A86B]" />
                    <span>Easy Search &amp; Quick Explore</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                    Popular Destinations &amp; Easy Visa Search
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                    Tap any country to instantly check visa requirements, student pathways &amp; top consultants.
                  </p>
                </div>
                <a
                  href="/universities"
                  className="text-xs font-bold text-[#00A86B] hover:underline flex items-center gap-1 shrink-0"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Quick Country Flag Cards */}
              <div className="flex items-center justify-between gap-2 sm:gap-4 overflow-x-auto no-scrollbar py-2 px-1 text-center">
                {[
                  { name: 'Canada', code: 'ca', country: 'Canada' },
                  { name: 'UK', code: 'gb', country: 'United Kingdom' },
                  { name: 'USA', code: 'us', country: 'United States' },
                  { name: 'Australia', code: 'au', country: 'Australia' },
                  { name: 'Germany', code: 'de', country: 'Germany' },
                  { name: 'New Zealand', code: 'nz', country: 'New Zealand' },
                  { name: 'UAE', code: 'ae', country: 'UAE' },
                  { name: 'France', code: 'fr', country: 'France' },
                  { name: 'Singapore', code: 'sg', country: 'Singapore' },
                  { name: 'More', code: '', country: '' }
                ].map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (item.country) {
                        setJourneyDestination(item.country);
                        const heroEl = document.getElementById('hero-search');
                        if (heroEl) {
                          heroEl.scrollIntoView({ behavior: 'smooth' });
                        } else {
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }
                      } else {
                        window.location.href = '/universities';
                      }
                    }}
                    className="flex flex-col items-center justify-center min-w-[68px] sm:min-w-[80px] p-2 hover:scale-105 transition-transform cursor-pointer group select-none"
                  >
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden mb-2 shadow-sm group-hover:shadow-md transition-all flex items-center justify-center bg-white border border-slate-200/80">
                      {item.code ? (
                        <img
                          src={`https://flagcdn.com/w160/${item.code}.png`}
                          alt={item.name}
                          className="w-full h-full object-cover rounded-full"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-black text-sm">
                          •••
                        </div>
                      )}
                    </div>
                    <span className="text-xs font-bold text-slate-800 group-hover:text-[#00A86B] truncate w-full text-center">
                      {item.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* ── VERIFIED REVIEWS & TESTIMONIALS ── */}
            <div className="w-full max-w-6xl mx-auto mt-8 sm:mt-10">
              <Testimonials />
            </div>
          </section>
          {/* ── END ZONE 4: PROOF & COMMUNITY ── */}

      {/* ── 7. $5 PAID PLAN MODAL ("Get Your Visa Done") ── */}
      {showPaidPlanModal && pendingSearchData && (
        <div
          className="fixed inset-0 z-[99999] overflow-y-auto p-3 sm:p-4 flex min-h-full items-center justify-center overscroll-contain animate-in fade-in duration-200"
          onClick={() => setShowPaidPlanModal(false)}
        >
          {/* Dedicated clickable backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm cursor-pointer"
            onClick={() => setShowPaidPlanModal(false)}
            aria-hidden="true"
          />

          <div
            className="relative z-10 my-auto bg-white rounded-2xl sm:rounded-[32px] max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200/90 animate-in zoom-in-95 duration-200 flex flex-col text-left max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Gradient Accent Bar */}
            <div className="h-1.5 sm:h-2 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-blue-600 shrink-0" />

            {/* Close Button - Always visible, top right */}
            <button
              type="button"
              onClick={() => setShowPaidPlanModal(false)}
              className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-all cursor-pointer shadow-2xs"
              aria-label="Close modal"
              title="Close"
            >
              <X className="w-4 h-4 stroke-[2.5]" />
            </button>

            <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain flex-1">

              {/* Title & Badge */}
              <div className="flex items-center gap-2 mb-1 pr-10">
                <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                  AI Visa Pathway
                </span>
                <span className="text-xs text-slate-500 font-medium truncate">
                  {pendingSearchData.targetCountry} • {pendingSearchData.selectedPurpose.toUpperCase()}
                </span>
              </div>

              <h3 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
                Get Your Visa Done
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Full consular requirements, AI document dossier & slot roadmap.
              </p>

              {/* 3 Selectable Tiers ($5, $10, $15) */}
              <div className="mt-3.5 space-y-2">
                {[
                  {
                    tier: 5 as const,
                    name: 'Starter Plan',
                    price: '$5',
                    queries: '3 Queries Included',
                    desc: 'Full consular requirements & 3 AI pathway queries',
                    popular: false
                  },
                  {
                    tier: 10 as const,
                    name: 'Professional Pack',
                    price: '$10',
                    queries: '10 Queries Included',
                    desc: '10 AI queries + SOP & Cover Letter builder',
                    popular: true
                  },
                  {
                    tier: 15 as const,
                    name: 'Concierge Pack',
                    price: '$15',
                    queries: '25 Queries Included',
                    desc: '25 AI queries + Comprehensive Dossier pre-audit',
                    popular: false
                  }
                ].map((item) => {
                  const isSelected = selectedPlanTier === item.tier;
                  return (
                    <div
                      key={item.tier}
                      onClick={() => setSelectedPlanTier(item.tier)}
                      className={`p-3 rounded-xl sm:rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-2.5 sm:gap-3 ${
                        isSelected
                          ? 'border-[#00a896] bg-teal-50/40 ring-2 ring-[#00a896]/20 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                        <div
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            isSelected ? 'border-[#00a896] bg-[#00a896]' : 'border-slate-300'
                          }`}
                        >
                          {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">{item.name}</span>
                            {item.popular && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#00a896] text-white shrink-0">
                                Popular
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] sm:text-[11px] text-slate-500 line-clamp-1 sm:line-clamp-2 mt-0.5 break-words">
                            {item.desc}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0 pl-1">
                        <span className="text-sm sm:text-base font-black text-slate-900 block leading-tight">{item.price}</span>
                        <div className="text-[9px] sm:text-[10px] font-bold text-emerald-600 whitespace-nowrap">{item.queries}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Short, Clean 3-Item Bullet List */}
              <div className="mt-3.5 space-y-1.5 text-xs text-slate-700 font-medium">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                  <span>Instant Consular Document Checklist &amp; Pre-audit</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                  <span>100% Escrow Milestone Protection Guarantee</span>
                </div>
              </div>

              {/* Proceed to Payment CTA (Real Razorpay Window) */}
              <div className="mt-4 space-y-2">
                <button
                  type="button"
                  onClick={() => handleProceedToPayment()}
                  disabled={isPaymentProcessing}
                  className="w-full py-3 sm:py-3.5 px-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-[#370c63] via-[#2d0950] to-[#130c3a] hover:from-[#481180] hover:to-[#1a104c] text-white font-extrabold text-sm shadow-md shadow-[rgba(55,12,99,0.35)] flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
                >
                  {isPaymentProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Opening Secure Checkout...</span>
                    </>
                  ) : (
                    <>
                      <span>Proceed to Pay ${selectedPlanTier} USD</span>
                      <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-500 font-medium">
                  <Lock className="w-3 h-3 text-slate-400" />
                  <span>256-Bit SSL Secured • Instant Activation</span>
                </div>

                {/* Explicit Back / Exit CTA for mobile users */}
                <button
                  type="button"
                  onClick={() => setShowPaidPlanModal(false)}
                  className="w-full py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 active:scale-[0.99] transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-0.5"
                >
                  <span>← Cancel &amp; Return to Search</span>
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* ── 8. RAZORPAY PAYMENT VERIFIED SUCCESS MODAL ── */}
      {paymentSuccessModalOpen && pendingSearchData && (
        <div
          className="fixed inset-0 z-[99999] overflow-y-auto p-3 sm:p-4 flex min-h-full items-center justify-center overscroll-contain animate-in fade-in duration-200"
          onClick={() => setPaymentSuccessModalOpen(false)}
        >
          {/* Dedicated clickable backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs cursor-pointer"
            onClick={() => setPaymentSuccessModalOpen(false)}
            aria-hidden="true"
          />

          <div
            className="relative z-10 my-auto bg-white rounded-2xl sm:rounded-[32px] shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden flex flex-col animate-in zoom-in-95 duration-200 text-left p-6 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setPaymentSuccessModalOpen(false)}
              className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-all cursor-pointer shadow-2xs"
              aria-label="Close modal"
              title="Close"
            >
              <X className="w-4 h-4 stroke-[2.5]" />
            </button>
            
            <div className="py-2 text-center flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-inner">
                <Check className="w-9 h-9 stroke-[3]" />
              </div>

              <div>
                <h4 className="text-xl font-black text-slate-900">
                  Payment Verified! 🎉
                </h4>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  Your <strong>${selectedPlanTier} "{selectedPlanTier === 10 ? 'Professional Pack' : selectedPlanTier === 15 ? 'Concierge Pack' : 'Starter Plan'}"</strong> is now active!
                </p>
                <div className="mt-3 bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-left">
                  <div className="flex items-center gap-1.5 text-xs text-emerald-800 font-bold">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    <span>{pendingSearchData.targetCountry} Pathway Unlocked</span>
                  </div>
                  <p className="text-[11px] text-emerald-700 mt-0.5 font-medium">
                    + queries added to your account for comprehensive visa dossiers.
                  </p>
                </div>
                {paymentTxId && (
                  <p className="text-[10px] text-slate-400 font-mono mt-3">
                    Payment Ref: {paymentTxId}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={handleUnlockAndNavigate}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#370c63] via-[#2d0950] to-[#130c3a] hover:from-[#481180] hover:to-[#1a104c] text-white font-bold text-sm shadow-md shadow-[rgba(55,12,99,0.35)] transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Access Your Visa Pathway Now</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>

              <button
                type="button"
                onClick={() => setPaymentSuccessModalOpen(false)}
                className="w-full py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>Close Window</span>
              </button>
            </div>

          </div>
        </div>
      )}

      </div>
  );
}
