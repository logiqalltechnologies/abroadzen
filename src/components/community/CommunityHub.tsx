// src/components/community/CommunityHub.tsx
import React, { useState, useEffect, useRef } from 'react';
import {
  Search, Mail, ChevronDown, CheckCheck,
  Smile, Send, MoreVertical,
  Users, X, ArrowLeft, Check, LogOut,
  ExternalLink, MessageSquare, Shield, ShieldAlert, CheckCircle2, Sparkles,
  Info, Globe, Compass, FileText, Share2, HelpCircle
} from 'lucide-react';

interface GroupMember {
  id: string;
  name: string;
  avatar: string;
  role?: 'Admin' | 'Moderator' | 'Member' | 'Licensed Expert';
}

interface ChatMessage {
  id: string;
  senderName: string;
  senderAvatar: string;
  isSelf: boolean;
  text?: string;
  timestamp: string;
}

interface ChatRoom {
  id: string;
  title: string;
  type: 'group' | 'direct';
  countryCode?: string;
  flagComponent?: React.ReactNode;
  iconType?: 'flag' | 'plane' | 'food' | 'avatar';
  avatar?: string;
  memberCount: string;
  activeStatus: string;
  lastMessageSnippet: string;
  lastMessageTime: string;
  unreadCount: number;
  bannerImage: string;
  description: string;
  isJoined: boolean;
  totalMembersCountText: string;
  memberAvatars: string[];
  members: GroupMember[];
  parentId?: string;
  isSubgroup?: boolean;
}

// Country Roundel Flag Components
const CanadaRoundel = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full">
    <circle cx="50" cy="50" r="50" fill="#FF0000" />
    <rect x="25" y="0" width="50" height="100" fill="#FFFFFF" />
    <path
      d="M50 20 L53 35 L62 30 L59 40 L69 43 L63 50 L72 58 L57 56 L55 68 L50 63 L45 68 L43 56 L28 58 L37 50 L31 43 L41 40 L38 30 L47 35 Z M49 63 L49 76 L51 76 L51 63 Z"
      fill="#FF0000"
    />
  </svg>
);

const GermanyRoundel = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full">
    <clipPath id="germany-clip"><circle cx="50" cy="50" r="50" /></clipPath>
    <g clipPath="url(#germany-clip)">
      <rect x="0" y="0" width="100" height="33.3" fill="#000000" />
      <rect x="0" y="33.3" width="100" height="33.3" fill="#DD0000" />
      <rect x="0" y="66.6" width="100" height="33.4" fill="#FFCE00" />
    </g>
  </svg>
);

const UKRoundel = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full">
    <clipPath id="uk-clip"><circle cx="50" cy="50" r="50" /></clipPath>
    <g clipPath="url(#uk-clip)">
      <rect x="0" y="0" width="100" height="100" fill="#012169" />
      <path d="M0 0 L100 100 M100 0 L0 100" stroke="#FFFFFF" strokeWidth="16" />
      <path d="M0 0 L100 100 M100 0 L0 100" stroke="#C8102E" strokeWidth="8" />
      <path d="M50 0 L50 100 M0 50 L100 50" stroke="#FFFFFF" strokeWidth="24" />
      <path d="M50 0 L50 100 M0 50 L100 50" stroke="#C8102E" strokeWidth="14" />
    </g>
  </svg>
);

const AustraliaRoundel = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full">
    <clipPath id="aus-clip"><circle cx="50" cy="50" r="50" /></clipPath>
    <g clipPath="url(#aus-clip)">
      <rect x="0" y="0" width="100" height="100" fill="#00008B" />
      <rect x="0" y="0" width="50" height="50" fill="#012169" />
      <path d="M0 0 L50 50 M50 0 L0 50" stroke="#FFFFFF" strokeWidth="8" />
      <path d="M0 0 L50 50 M50 0 L0 50" stroke="#C8102E" strokeWidth="4" />
      <path d="M25 0 L25 50 M0 25 L50 25" stroke="#FFFFFF" strokeWidth="12" />
      <path d="M25 0 L25 50 M0 25 L50 25" stroke="#C8102E" strokeWidth="7" />
      <circle cx="25" cy="72" r="9" fill="#FFFFFF" />
      <circle cx="78" cy="24" r="4.5" fill="#FFFFFF" />
      <circle cx="66" cy="46" r="4.5" fill="#FFFFFF" />
      <circle cx="86" cy="56" r="4.5" fill="#FFFFFF" />
      <circle cx="75" cy="78" r="4.5" fill="#FFFFFF" />
      <circle cx="73" cy="54" r="2.5" fill="#FFFFFF" />
    </g>
  </svg>
);

const ThailandRoundel = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full">
    <clipPath id="thailand-clip"><circle cx="50" cy="50" r="50" /></clipPath>
    <g clipPath="url(#thailand-clip)">
      <rect x="0" y="0" width="100" height="16.7" fill="#A51931" />
      <rect x="0" y="16.7" width="100" height="16.7" fill="#F4F5F8" />
      <rect x="0" y="33.4" width="100" height="33.2" fill="#2D2A4A" />
      <rect x="0" y="66.6" width="100" height="16.7" fill="#F4F5F8" />
      <rect x="0" y="83.3" width="100" height="16.7" fill="#A51931" />
    </g>
  </svg>
);

const UAERoundel = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full">
    <clipPath id="uae-clip"><circle cx="50" cy="50" r="50" /></clipPath>
    <g clipPath="url(#uae-clip)">
      <rect x="0" y="0" width="100" height="33.3" fill="#00732F" />
      <rect x="0" y="33.3" width="100" height="33.3" fill="#FFFFFF" />
      <rect x="0" y="66.6" width="100" height="33.4" fill="#000000" />
      <rect x="0" y="0" width="28" height="100" fill="#FF0000" />
    </g>
  </svg>
);

const TravelRoundel = () => (
  <div className="w-full h-full rounded-full bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center text-white shadow-xs">
    <span className="text-xl">✈️</span>
  </div>
);

const FoodRoundel = () => (
  <div className="w-full h-full rounded-full bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-xs">
    <span className="text-xl">🍱</span>
  </div>
);

// High-quality vibrant initial helper
const getAvatarGradient = (name: string) => {
  const gradients = [
    'from-emerald-500 to-teal-600',
    'from-blue-500 to-indigo-600',
    'from-purple-500 to-pink-600',
    'from-amber-500 to-rose-600',
    'from-cyan-500 to-blue-600',
    'from-teal-500 to-emerald-600',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return gradients[Math.abs(hash) % gradients.length];
};

const getInitials = (name: string) => {
  if (!name) return 'EX';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

export default function CommunityHub() {
  // Current user state (strictly loaded from real logged in session)
  const [currentUser, setCurrentUser] = useState<{
    id: string;
    name: string;
    email: string;
    avatar: string;
    role: string;
    userType: 'seeker' | 'expert' | 'guest';
    isExpert: boolean;
    isLoggedIn: boolean;
  }>({
    id: '',
    name: '',
    email: '',
    avatar: '',
    role: 'Member',
    userType: 'guest',
    isExpert: false,
    isLoggedIn: false
  });
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showExpertAlertModal, setShowExpertAlertModal] = useState(false);

  const [activeRoomId, setActiveRoomId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const roomParam = (params.get('room') || '').trim();
      if (roomParam) return roomParam;
      const c = (params.get('country') || '').toLowerCase();
      const t = (params.get('topic') || '').toLowerCase();
      if (c.includes('canada')) return 'canada';
      if (c.includes('germany')) return 'germany';
      if (c.includes('united kingdom') || c.includes('uk')) return 'uk';
      if (c.includes('australia')) return 'australia';
      if (c.includes('emirates') || c.includes('uae') || c.includes('dubai')) return 'uae';
      if (c.includes('europe') || c.includes('schengen') || c.includes('global') || t.includes('settling') || t.includes('first week') || t.includes('housing')) return 'lifestyle';
      if (t.includes('visa') || t.includes('relocation')) return 'travel';
    }
    return 'canada';
  });
  const [roomSearchQuery, setRoomSearchQuery] = useState('');
  const [activeCategoryTab, setActiveCategoryTab] = useState<'All' | 'Joined'>('All');
  const [globalSearch, setGlobalSearch] = useState('');

  const [showLeftSidebarMobile, setShowLeftSidebarMobile] = useState(false);
  const [showRightDetailsMobile, setShowRightDetailsMobile] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const [inputText, setInputText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState('');
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const currentUserRef = useRef(currentUser);
  currentUserRef.current = currentUser;

  // Real Database Members & Stats
  const [registeredMembers, setRegisteredMembers] = useState<GroupMember[]>([]);
  const [totalMembersCount, setTotalMembersCount] = useState<number | null>(null);
  const [isLoadingMessages, setIsLoadingMessages] = useState<boolean>(true);
  const prevMsgCountRef = useRef<number>(0);

  // Clean Curated Rooms (NO dummy last message snippets, NO fake unread counts)
  const [rooms, setRooms] = useState<ChatRoom[]>([
    {
      id: 'canada',
      title: 'Indians in Canada',
      type: 'group',
      countryCode: 'CA',
      flagComponent: <CanadaRoundel />,
      iconType: 'flag',
      memberCount: 'Active Hub',
      activeStatus: 'Live Chat',
      lastMessageSnippet: 'Express Entry, PNP & Indian expat community',
      lastMessageTime: '',
      unreadCount: 0,
      bannerImage: '/images/univ_toronto_night.png',
      description: 'Official community hub for Indians in Canada: Express Entry PR, work permits, study visas, housing, and provincial nominee programs.',
      isJoined: true,
      totalMembersCountText: 'Group Members',
      memberAvatars: [],
      members: []
    },
    {
      id: 'germany',
      title: 'Germany Job Seekers',
      type: 'group',
      countryCode: 'DE',
      flagComponent: <GermanyRoundel />,
      iconType: 'flag',
      memberCount: 'Active Hub',
      activeStatus: 'Live Chat',
      lastMessageSnippet: 'Chancenkarte, Blue Card & IT careers',
      lastMessageTime: '',
      unreadCount: 0,
      bannerImage: '/images/tum_munich_tech_campus.jpg',
      description: 'Opportunity Card (Chancenkarte), EU Blue Card, CV translation, German language learning, and tech recruitment in Germany.',
      isJoined: true,
      totalMembersCountText: 'Group Members',
      memberAvatars: [],
      members: []
    },
    {
      id: 'uk',
      title: 'Chinese in UK',
      type: 'group',
      countryCode: 'GB',
      flagComponent: <UKRoundel />,
      iconType: 'flag',
      memberCount: 'Active Hub',
      activeStatus: 'Live Chat',
      lastMessageSnippet: 'UK Skilled Worker, Graduate routes & London life',
      lastMessageTime: '',
      unreadCount: 0,
      bannerImage: '/images/univ_ucl_night.png',
      description: 'Community hub for Chinese students and professionals in the UK: Skilled Worker visas, Graduate routes, NHS work permits, London & Manchester housing.',
      isJoined: true,
      totalMembersCountText: 'Group Members',
      memberAvatars: [],
      members: []
    },
    {
      id: 'uk-skilled-worker',
      parentId: 'uk',
      isSubgroup: true,
      title: 'Skilled Worker & CoS',
      type: 'group',
      countryCode: 'GB',
      flagComponent: <UKRoundel />,
      iconType: 'flag',
      memberCount: 'UK Subgroup',
      activeStatus: 'Live Chat',
      lastMessageSnippet: 'Sponsorship, SOC codes, salary thresholds & IHS',
      lastMessageTime: '',
      unreadCount: 0,
      bannerImage: '/images/univ_ucl_night.png',
      description: 'Subgroup of Chinese in UK: Certificate of Sponsorship (CoS), Skilled Worker visa thresholds, SOC codes, IHS fees, and employer sponsorship.',
      isJoined: true,
      totalMembersCountText: 'Subgroup Members',
      memberAvatars: [],
      members: []
    },
    {
      id: 'uk-graduate-route',
      parentId: 'uk',
      isSubgroup: true,
      title: 'Graduate Route & UK Jobs',
      type: 'group',
      countryCode: 'GB',
      flagComponent: <UKRoundel />,
      iconType: 'flag',
      memberCount: 'UK Subgroup',
      activeStatus: 'Live Chat',
      lastMessageSnippet: 'PSW to Skilled Worker switching & UK tech/finance roles',
      lastMessageTime: '',
      unreadCount: 0,
      bannerImage: '/images/univ_ucl_night.png',
      description: 'Subgroup of Chinese in UK: Graduate Route (PSW), switching to Skilled Worker, UK CV prep, ATAS clearance, and graduate job referrals.',
      isJoined: true,
      totalMembersCountText: 'Subgroup Members',
      memberAvatars: [],
      members: []
    },
    {
      id: 'uk-housing',
      parentId: 'uk',
      isSubgroup: true,
      title: 'London & Manchester Housing',
      type: 'group',
      countryCode: 'GB',
      flagComponent: <UKRoundel />,
      iconType: 'flag',
      memberCount: 'UK Subgroup',
      activeStatus: 'Live Chat',
      lastMessageSnippet: 'Flatshares, student halls, council tax & guarantors',
      lastMessageTime: '',
      unreadCount: 0,
      bannerImage: '/images/univ_ucl_night.png',
      description: 'Subgroup of Chinese in UK: Safe flatshares in London, Manchester, Birmingham & Edinburgh, UK guarantor services, Right to Rent checks, and council tax exemptions.',
      isJoined: true,
      totalMembersCountText: 'Subgroup Members',
      memberAvatars: [],
      members: []
    },
    {
      id: 'uk-life-banking',
      parentId: 'uk',
      isSubgroup: true,
      title: 'NHS, Banking & eVisa',
      type: 'group',
      countryCode: 'GB',
      flagComponent: <UKRoundel />,
      iconType: 'flag',
      memberCount: 'UK Subgroup',
      activeStatus: 'Live Chat',
      lastMessageSnippet: 'BRP to eVisa, Monzo/HSBC setup, GP & NI number',
      lastMessageTime: '',
      unreadCount: 0,
      bannerImage: '/images/univ_ucl_night.png',
      description: 'Subgroup of Chinese in UK: UKVI eVisa transition, Monzo/HSBC bank accounts, National Insurance number, GP registration, and daily life in the UK.',
      isJoined: true,
      totalMembersCountText: 'Subgroup Members',
      memberAvatars: [],
      members: []
    },
    {
      id: 'thailand',
      title: 'American Expats in Thailand',
      type: 'group',
      countryCode: 'TH',
      flagComponent: <ThailandRoundel />,
      iconType: 'flag',
      memberCount: 'Active Hub',
      activeStatus: 'Live Chat',
      lastMessageSnippet: 'DTV, retirement & Bangkok/Chiang Mai living',
      lastMessageTime: '',
      unreadCount: 0,
      bannerImage: '/images/hero_landmarks_skyline.jpg',
      description: 'Connect with American expats in Thailand discussing DTV digital nomad visas, Non-O extensions, banking, TM.30, and city life across Bangkok, Chiang Mai, and Phuket.',
      isJoined: true,
      totalMembersCountText: 'Group Members',
      memberAvatars: [],
      members: []
    },
    {
      id: 'australia',
      title: 'Australia Life & Migration',
      type: 'group',
      countryCode: 'AU',
      flagComponent: <AustraliaRoundel />,
      iconType: 'flag',
      memberCount: 'Active Hub',
      activeStatus: 'Live Chat',
      lastMessageSnippet: 'Subclass 189/190/491 & skills updates',
      lastMessageTime: '',
      unreadCount: 0,
      bannerImage: '/images/univ_melb_night.png',
      description: 'Subclass 189/190/491 points-tested visas, ACS/Engineers Australia assessments, job search, and settlement in Sydney/Melbourne.',
      isJoined: true,
      totalMembersCountText: 'Group Members',
      memberAvatars: [],
      members: []
    },
    {
      id: 'uae',
      title: 'UAE Expats & Golden Visa',
      type: 'group',
      countryCode: 'AE',
      flagComponent: <UAERoundel />,
      iconType: 'flag',
      memberCount: 'Active Hub',
      activeStatus: 'Live Chat',
      lastMessageSnippet: 'Dubai Golden Visas & freelance permits',
      lastMessageTime: '',
      unreadCount: 0,
      bannerImage: '/images/offers/dubai_special.jpg',
      description: 'Dubai Golden Visas, freezone company formation, freelance permits, banking setup, and tax-friendly living in UAE.',
      isJoined: false,
      totalMembersCountText: 'Group Members',
      memberAvatars: [],
      members: []
    },
    {
      id: 'travel',
      title: 'Global Travel & Relocation',
      type: 'group',
      iconType: 'plane',
      flagComponent: <TravelRoundel />,
      memberCount: 'Active Hub',
      activeStatus: 'Live Chat',
      lastMessageSnippet: 'Relocation guides, transit visas & tips',
      lastMessageTime: '',
      unreadCount: 0,
      bannerImage: '/images/hero_landmarks_skyline.jpg',
      description: 'Pre-departure checklists, transit visas, visa-free routes, and relocation tips from experienced global movers.',
      isJoined: true,
      totalMembersCountText: 'Group Members',
      memberAvatars: [],
      members: []
    },
    {
      id: 'lifestyle',
      title: 'Food, Culture & Settlement',
      type: 'group',
      iconType: 'food',
      flagComponent: <FoodRoundel />,
      memberCount: 'Active Hub',
      activeStatus: 'Live Chat',
      lastMessageSnippet: 'Indian groceries, culture & community meetups',
      lastMessageTime: '',
      unreadCount: 0,
      bannerImage: '/images/offers/escorted_tour.jpg',
      description: 'Finding Indian groceries abroad, vegetarian food, cultural festivals, healthcare registration, and expat meetups.',
      isJoined: false,
      totalMembersCountText: 'Group Members',
      memberAvatars: [],
      members: []
    }
  ]);

  // Messages Map
  const [messagesMap, setMessagesMap] = useState<{ [roomId: string]: ChatMessage[] }>({});

  // 1. Detect Real User Identity from Server Session & localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Purge any rogue test data left in localStorage
    try {
      const expBiz = localStorage.getItem('expert_businessName');
      if (expBiz && (expBiz.toLowerCase().includes('team 7z') || expBiz.toLowerCase().includes('dummy') || expBiz.toLowerCase().includes('test'))) {
        localStorage.removeItem('expert_businessName');
      }
      ['canada', 'germany', 'uk', 'australia', 'uae', 'travel', 'lifestyle'].forEach(slug => {
        const saved = localStorage.getItem(`travltik_chat_${slug}`);
        if (saved && (saved.includes('dummy') || saved.includes('Alex Morgan') || saved.includes('John Doe') || saved.includes('Elena Rostova'))) {
          localStorage.removeItem(`travltik_chat_${slug}`);
        }
      });
    } catch (e) {}

    const detectRealUser = async () => {
      let loggedUser: any = null;

      // Check verified server session from /api/auth/me
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          if (data.status === 'success' && data.user && data.user.email) {
            const displayName = data.user.displayName || data.user.email.split('@')[0];
            const isExp = data.user.type === 'expert';
            loggedUser = {
              id: data.user.uid,
              name: displayName,
              email: data.user.email,
              avatar: data.user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=00A86B&color=fff&bold=true`,
              role: isExp ? 'Licensed Expert' : 'Member',
              userType: isExp ? 'expert' : 'seeker',
              isExpert: isExp,
              isLoggedIn: true
            };
          }
        }
      } catch (e) {
        console.warn('Could not check server session:', e);
      }

      // Check client-side valid travltik_user in localStorage
      if (!loggedUser) {
        try {
          const stored = (localStorage.getItem('abroadzen_user') || localStorage.getItem('travltik_user'));
          if (stored && stored !== 'null' && stored !== 'undefined') {
            const parsed = JSON.parse(stored);
            if (parsed && parsed.email && !parsed.email.toLowerCase().includes('dummy')) {
              const name = parsed.displayName || parsed.name || `${parsed.first_name || ''} ${parsed.last_name || ''}`.trim() || parsed.email.split('@')[0];
              if (!name.toLowerCase().includes('team 7z')) {
                const isExp = parsed.type === 'expert';
                loggedUser = {
                  id: parsed.uid || parsed.id || parsed.email,
                  name: name,
                  email: parsed.email,
                  avatar: parsed.photoURL || parsed.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=00A86B&color=fff&bold=true`,
                  role: isExp ? 'Licensed Expert' : 'Member',
                  userType: isExp ? 'expert' : 'seeker',
                  isExpert: isExp,
                  isLoggedIn: true
                };
              }
            }
          }
        } catch (e) {
          console.warn('Could not parse travltik_user:', e);
        }
      }

      if (loggedUser) {
        setCurrentUser(loggedUser);
      } else {
        setCurrentUser({
          id: '',
          name: '',
          email: '',
          avatar: '',
          role: 'Member',
          userType: 'guest',
          isExpert: false,
          isLoggedIn: false
        });
      }
      setIsAuthLoading(false);
    };

    detectRealUser();
  }, []);

  // Handle Logout / Switch Account
  const handleLogout = async () => {
    try {
      await fetch('/api/logout', { method: 'POST' });
    } catch (e) {}
    try {
      localStorage.removeItem('abroadzen_user'); localStorage.removeItem('travltik_user');
      localStorage.removeItem('expert_businessName');
      localStorage.removeItem('expert_email');
      localStorage.removeItem('expert_fullName');
      localStorage.removeItem('expert_isLoggedIn');
      localStorage.removeItem('seeker_firstName');
      localStorage.removeItem('seeker_lastName');
      localStorage.removeItem('seeker_email');
      localStorage.removeItem('seeker_phone');
    } catch (e) {}
    setCurrentUser({
      id: '',
      name: '',
      email: '',
      avatar: '',
      role: 'Member',
      userType: 'guest',
      isExpert: false,
      isLoggedIn: false
    });
    setShowUserDropdown(false);
  };

  const handleSwitchToTraveller = async () => {
    await handleLogout();
    if (typeof window !== 'undefined') {
      window.location.href = '/login?redirect=%2Fcommunity';
    }
  };

  // 2. Fetch Real Messages & Real Registered Members from Backend
  const fetchChannelData = async (channelSlug: string, isInitialLoad: boolean = false) => {
    try {
      if (isInitialLoad) {
        setIsLoadingMessages(true);
      }
      const url = isInitialLoad
        ? `/api/community/messages?channel=${encodeURIComponent(channelSlug)}`
        : `/api/community/messages?channel=${encodeURIComponent(channelSlug)}&mode=poll`;
      const res = await fetch(url, {
        cache: 'no-store'
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          if (typeof data.stats?.total_members === 'number') {
            setTotalMembersCount(data.stats.total_members);
          }

          // Populate real registered members (Travellers only, fast local initials without external image requests)
          if (!isInitialLoad && registeredMembers.length > 0) {
            // Keep existing member DOM stable during fast polling
          } else if (data.seniors && Array.isArray(data.seniors)) {
            const cleanMembers: GroupMember[] = data.seniors.map((s: any) => ({
              id: String(s.id),
              name: s.name,
              avatar: s.avatar_url || '',
              role: s.role || 'Member'
            }));
            setRegisteredMembers(cleanMembers);
          }

          const activeUser = currentUserRef.current;
          const isOwnUserMessage = (msgUserId: any, msgSenderName: any) => {
            if (!activeUser.isLoggedIn) return false;
            const cleanUid = String(msgUserId || '').trim();
            const myUid = String(activeUser.id || '').trim();
            if (cleanUid && myUid && (cleanUid === myUid || cleanUid === `seeker_${myUid}`)) {
              return true;
            }
            if (activeUser.name && msgSenderName && String(msgSenderName).toLowerCase().trim() === activeUser.name.toLowerCase().trim()) {
              return true;
            }
            return false;
          };

          // Map database messages
          const mappedMessages: ChatMessage[] = (data.messages || []).map((m: any) => {
            const isMe = isOwnUserMessage(m.user_id, m.sender_name);

            return {
              id: String(m.id),
              senderName: isMe ? 'You' : (m.sender_name || 'Community Member'),
              senderAvatar: (m.sender_avatar && !String(m.sender_avatar).includes('ui-avatars.com')) ? m.sender_avatar : '',
              isSelf: isMe,
              text: m.content,
              timestamp: m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently'
            };
          });

          setMessagesMap(prev => {
            const currentList = prev[channelSlug] || [];
            const pendingOptimistic = currentList.filter(
              (m) => m.id.startsWith('temp-') && !mappedMessages.some((dbM) => dbM.text === m.text && dbM.isSelf)
            );
            const combined = [...mappedMessages, ...pendingOptimistic];

            if (
              currentList.length === combined.length &&
              currentList.every((item, idx) => item.id === combined[idx].id && item.text === combined[idx].text && item.isSelf === combined[idx].isSelf)
            ) {
              return prev;
            }
            return {
              ...prev,
              [channelSlug]: combined
            };
          });

          // Sync snippets across all channels from persisted DB rows
          const snippetBySlug = new Map<string, any>();
          if (Array.isArray(data.snippets)) {
            data.snippets.forEach((sn: any) => {
              if (sn?.channel_slug) snippetBySlug.set(String(sn.channel_slug), sn);
            });
          }

          setRooms(prevRooms => prevRooms.map(r => {
            if (r.id === channelSlug && mappedMessages.length > 0) {
              const last = mappedMessages[mappedMessages.length - 1];
              return {
                ...r,
                lastMessageSnippet: last.text ? (last.isSelf ? `You: ${last.text}` : `${last.senderName}: ${last.text}`) : 'Active discussion',
                lastMessageTime: last.timestamp
              };
            }
            const sn = snippetBySlug.get(r.id);
            if (sn && sn.content) {
              const isSnMe = isOwnUserMessage(sn.user_id, sn.sender_name);
              return {
                ...r,
                lastMessageSnippet: isSnMe ? `You: ${sn.content}` : `${sn.sender_name || 'Member'}: ${sn.content}`,
                lastMessageTime: sn.created_at ? new Date(sn.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : r.lastMessageTime
              };
            }
            return r;
          }));
        }
      }
    } catch (err) {
      console.warn('Failed to load community feed:', err);
    } finally {
      if (isInitialLoad) {
        setIsLoadingMessages(false);
      }
    }
  };

  // Real-time Active-Window Polling (every 4s only while tab/window is visible)
  useEffect(() => {
    prevMsgCountRef.current = 0;
    fetchChannelData(activeRoomId, true);

    const pollInterval = setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        fetchChannelData(activeRoomId, false);
      }
    }, 4000);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        fetchChannelData(activeRoomId, false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);

    return () => {
      clearInterval(pollInterval);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
    };
  }, [activeRoomId, currentUser.id, currentUser.name, currentUser.isLoggedIn]);

  const activeRoom = rooms.find(r => r.id === activeRoomId) || rooms[0];
  const activeMessages = messagesMap[activeRoomId] || [];

  // Auto scroll only when message count grows or switching rooms
  useEffect(() => {
    if (activeMessages.length > 0 && activeMessages.length !== prevMsgCountRef.current) {
      prevMsgCountRef.current = activeMessages.length;
      chatBottomRef.current?.scrollIntoView({ behavior: 'auto' });
    }
  }, [activeMessages.length, activeRoomId]);

  const filteredRooms = rooms.filter(room => {
    const matchesSearch = room.title.toLowerCase().includes(roomSearchQuery.toLowerCase()) ||
                          room.lastMessageSnippet.toLowerCase().includes(roomSearchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (activeCategoryTab === 'Joined') return room.isJoined;
    return true;
  });

  const handleSelectRoom = (roomId: string) => {
    setActiveRoomId(roomId);
    setChatError('');
    setShowLeftSidebarMobile(false);
    setRooms(prev => prev.map(r => r.id === roomId ? { ...r, unreadCount: 0 } : r));
  };

  const handleToggleJoin = () => {
    if (currentUser.isExpert) {
      setShowExpertAlertModal(true);
      return;
    }
    setRooms(prev => prev.map(r => {
      if (r.id === activeRoomId) {
        return { ...r, isJoined: !r.isJoined };
      }
      return r;
    }));
  };

  // Real Message Sending to PostgreSQL DB (Travellers Only + Optimistic Rollback on Error)
  const handleSendMessage = async (overrideText?: string) => {
    if (!currentUser.isLoggedIn) {
      setShowAuthModal(true);
      return;
    }
    if (currentUser.isExpert) {
      setShowExpertAlertModal(true);
      return;
    }
    const rawText = typeof overrideText === 'string' ? overrideText : inputText;
    const textToSend = rawText.trim();
    if (!textToSend || isSending) return;

    setChatError('');
    if (!overrideText) setInputText('');
    setShowEmojiPicker(false);
    setIsSending(true);

    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const tempId = 'temp-' + Date.now();

    const optimisticMsg: ChatMessage = {
      id: tempId,
      senderName: 'You',
      senderAvatar: currentUser.avatar,
      isSelf: true,
      text: textToSend,
      timestamp: timeString
    };

    setMessagesMap(prev => ({
      ...prev,
      [activeRoomId]: [...(prev[activeRoomId] || []), optimisticMsg]
    }));

    setRooms(prev => prev.map(r => {
      if (r.id === activeRoomId) {
        return {
          ...r,
          lastMessageSnippet: `You: ${textToSend}`,
          lastMessageTime: timeString
        };
      }
      return r;
    }));

    try {
      const res = await fetch('/api/community/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel_slug: activeRoomId,
          content: textToSend,
          user_type: currentUser.userType
        })
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.message) {
        setMessagesMap(prev => {
          const list = prev[activeRoomId] || [];
          return {
            ...prev,
            [activeRoomId]: list.map(m => m.id === tempId ? {
              ...m,
              id: String(data.message.id),
              timestamp: data.message.created_at
                ? new Date(data.message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : m.timestamp
            } : m)
          };
        });
      } else {
        // Rollback unsaved optimistic bubble
        setMessagesMap(prev => ({
          ...prev,
          [activeRoomId]: (prev[activeRoomId] || []).filter(m => m.id !== tempId)
        }));
        if (res.status === 401) {
          setShowAuthModal(true);
        } else if (res.status === 403) {
          setShowExpertAlertModal(true);
        } else {
          if (!overrideText) setInputText(textToSend);
          setChatError(data.message || 'Could not send message. Please try again.');
        }
      }
    } catch (err) {
      setMessagesMap(prev => ({
        ...prev,
        [activeRoomId]: (prev[activeRoomId] || []).filter(m => m.id !== tempId)
      }));
      if (!overrideText) setInputText(textToSend);
      setChatError('Connection interrupted. Please check your network and try again.');
    } finally {
      setIsSending(false);
    }
  };

  const EMOJIS = ['👍', '❤️', '🎉', '🔥', '👏', '🙏', '💯', '✨', '🇨🇦', '🇩🇪', '🇬🇧', '🇦🇺', '✈️', '💼', '🏡', '🤝'];

  return (
    <div className="h-[100dvh] w-full flex flex-col bg-[radial-gradient(ellipse_at_top_right,_#f3ecfc_0%,_#fdfcff_45%,_#edf9f4_100%)] text-[#1b1233] font-sans overflow-hidden relative">

      {/* ── TOP HEADER (AbroadZen Community — Centered Logo, No Bell) ── */}
      <header className="h-[72px] bg-white border-b border-[#eceaf4] px-3 sm:px-6 lg:px-8 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4 shrink-0 z-30 shadow-[0_2px_14px_-6px_rgba(67,15,122,0.08)]">
        
        {/* Left: Mobile Drawer Toggle & Desktop Search */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 justify-self-start w-full max-w-sm">
          <button
            type="button"
            onClick={() => setShowLeftSidebarMobile(!showLeftSidebarMobile)}
            className="md:hidden p-2 text-[#430f7a] hover:bg-[#f7f2fe] rounded-xl transition-colors cursor-pointer shrink-0"
            title="Toggle chat channels"
            aria-label="Toggle chat channels"
          >
            <Users className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setShowLeftSidebarMobile(true)}
            className="md:hidden p-2 text-[#6b34b3] hover:bg-[#f7f2fe] rounded-xl transition-colors cursor-pointer shrink-0"
            title="Search channels"
            aria-label="Search channels"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          {/* Desktop Search Pill Input */}
          <div className="hidden md:block relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-[#6b34b3] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => {
                setGlobalSearch(e.target.value);
                setRoomSearchQuery(e.target.value);
              }}
              placeholder="Search channels & topics..."
              className="w-full pl-9 pr-8 py-2 bg-[#f7f2fe]/70 hover:bg-[#f7f2fe] focus:bg-white border border-[#eee3fc] focus:border-[#6b34b3] focus:ring-2 focus:ring-[#430f7a]/10 rounded-full text-[13px] font-medium text-[#1b1233] placeholder-[#675f80] outline-none transition-all"
            />
            {globalSearch && (
              <button
                type="button"
                onClick={() => {
                  setGlobalSearch('');
                  setRoomSearchQuery('');
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#675f80] hover:text-[#430f7a] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Center: AbroadZen Official Brand Logo (Centered only on /community) */}
        <a href="/" className="justify-self-center flex items-center gap-2.5 shrink-0 group" title="Return to Abroad Zen Home">
          <img
            src="/logo.png?v=25"
            alt="AbroadZen"
            loading="eager"
            decoding="sync"
            onError={(e) => {
              const img = e.currentTarget;
              if (!img.dataset.fallback) {
                img.dataset.fallback = '1';
                img.src = '/logo.svg';
              }
            }}
            className="h-8 sm:h-9 w-auto max-h-[38px] object-contain transition-transform duration-200 group-hover:scale-[1.03]"
          />
          <div className="hidden xl:flex items-center pl-2.5 border-l border-slate-200">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#430f7a] bg-[#eee3fc] border border-[#dccaf7] px-2.5 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00b070]" />
              Community
            </span>
          </div>
        </a>

        {/* Right Actions: Quick Links & User Profile (No Notification Icon) */}
        <div className="flex items-center justify-end gap-1.5 sm:gap-2.5 justify-self-end relative shrink-0">
          <div className="hidden xl:flex items-center gap-1 mr-1">
            <a href="/find-experts" className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-[#f7f2fe] hover:text-[#430f7a] transition whitespace-nowrap">Find Experts</a>
            <a href="/visa" className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-[#f7f2fe] hover:text-[#430f7a] transition whitespace-nowrap">AI Visa Engine</a>
            <a href="/ai-tools" className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-[#f7f2fe] hover:text-[#430f7a] transition whitespace-nowrap">Tools</a>
          </div>

          {/* User Profile Pill OR Login Buttons */}
          {isAuthLoading ? (
            <div className="w-20 sm:w-28 h-8 bg-slate-100 rounded-full animate-pulse ml-1" />
          ) : currentUser.isLoggedIn ? (
            <div className="relative">
              <div
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-2.5 pl-1 xl:pl-3 xl:border-l border-slate-200/80 cursor-pointer hover:opacity-90 transition-opacity select-none"
              >
                <div className="relative">
                  {currentUser.avatar ? (
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="w-8 h-8 rounded-full object-cover border border-slate-200 shadow-2xs"
                    />
                  ) : (
                    <div className={`w-8 h-8 rounded-full bg-gradient-to-tr ${getAvatarGradient(currentUser.name)} text-white font-bold text-xs flex items-center justify-center shadow-2xs`}>
                      {getInitials(currentUser.name)}
                    </div>
                  )}
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white" />
                </div>
                <div className="hidden sm:flex flex-col text-left leading-tight max-w-[130px]">
                  <span className="text-xs font-bold text-slate-800 truncate">
                    {currentUser.name}
                  </span>
                  <span className="text-[10px] text-slate-400 truncate">
                    {currentUser.role}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:inline-block" />
              </div>

              {/* User Dropdown Menu */}
              {showUserDropdown && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute top-12 right-0 bg-white rounded-2xl border border-slate-200 shadow-xl p-3 w-60 z-50 animate-in fade-in zoom-in-95 duration-150 text-left"
                >
                  <div className="px-2 py-1.5 border-b border-slate-100 mb-2">
                    <p className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</p>
                    {currentUser.email && (
                      <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
                    )}
                    <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      currentUser.isExpert
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}>
                      {currentUser.role}
                    </span>
                  </div>

                  <a
                    href={currentUser.isExpert ? '/service-provider/dashboard' : '/traveller/dashboard'}
                    className="flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <Shield className="w-3.5 h-3.5 text-[#00A86B]" />
                    <span>My Dashboard</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-xl transition-colors text-left cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5 text-rose-500" />
                    <span>Log Out / Switch Account</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2 pl-1 xl:pl-3 xl:border-l border-slate-200/80">
              <a
                href="/login?redirect=%2Fcommunity"
                className="hidden sm:inline-flex px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 rounded-xl transition-all shadow-2xs whitespace-nowrap cursor-pointer"
              >
                Log in
              </a>
              <a
                href="/signup?redirect=%2Fcommunity"
                className="px-3 sm:px-4 py-1.5 text-[11px] sm:text-xs font-bold text-white bg-gradient-to-r from-[#6b34b3] to-[#430f7a] hover:brightness-105 rounded-xl transition-all shadow-[0_6px_16px_-4px_rgba(67,15,122,0.4)] whitespace-nowrap cursor-pointer"
              >
                Sign Up
              </a>
            </div>
          )}

          {/* Right Sidebar Toggle for Mobile */}
          <button
            type="button"
            onClick={() => setShowRightDetailsMobile(!showRightDetailsMobile)}
            className="xl:hidden p-2 text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors"
            title="Group info"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* ── 3-COLUMN FLOATING CARDS LAYOUT (Airbnb / Landing Page Style) ── */}
      <div className="relative z-10 flex-1 min-h-0 max-w-[1440px] w-full mx-auto flex gap-3 lg:gap-4 p-2 sm:p-4 overflow-hidden">
        {(showLeftSidebarMobile || showRightDetailsMobile) && (
          <div
            onClick={() => {
              setShowLeftSidebarMobile(false);
              setShowRightDetailsMobile(false);
            }}
            className="fixed inset-0 bg-[#1b1233]/40 backdrop-blur-[2px] z-30 xl:hidden"
          />
        )}

        {/* COLUMN 1: LEFT SIDEBAR CARD (Official Curated Chat Channels) */}
        <aside
          className={`
            fixed md:relative inset-y-0 left-0 z-40 w-[290px] lg:w-[310px] bg-white border border-[#eee3fc] md:rounded-3xl
            flex flex-col shrink-0 transition-transform duration-300 md:translate-x-0 shadow-[0_14px_38px_-14px_rgba(67,15,122,0.10)] overflow-hidden
            ${showLeftSidebarMobile ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'}
          `}
        >
          {/* Header: Clean Channel Title with Active Counter */}
          <div className="p-4 flex items-center justify-between border-b border-[#f1eef9]">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-extrabold text-[#1b1233] tracking-tight">
                Expat Channels
              </h2>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#eee3fc] text-[#430f7a] border border-[#dccaf7]">
                {rooms.length} Active
              </span>
            </div>
            
            <div className="flex items-center gap-1.5 text-slate-400">
              <span className="inline-flex h-2 w-2 rounded-full bg-[#00b070]"></span>
              <span className="text-[10px] font-bold text-[#008f5a]">Live Hub</span>
            </div>
          </div>

          {/* Search conversations input */}
          <div className="px-3.5 py-2.5 border-b border-[#f1eef9]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#6b34b3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={roomSearchQuery}
                onChange={(e) => setRoomSearchQuery(e.target.value)}
                placeholder="Search channels..."
                className="w-full pl-8 pr-3 py-2 bg-[#f7f2fe]/70 border border-[#eee3fc] focus:border-[#6b34b3] focus:bg-white rounded-2xl text-xs font-medium text-[#1b1233] placeholder-[#675f80] outline-none transition-all"
              />
            </div>
          </div>

          {/* Category Filter Pills: All | Joined */}
          <div className="flex items-center gap-1.5 border-b border-[#f1eef9] px-3.5 py-2 text-xs font-semibold text-[#675f80]">
            {(['All', 'Joined'] as const).map((tab) => {
              const isActive = activeCategoryTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveCategoryTab(tab)}
                  className={`py-1.5 px-3 rounded-full transition-all text-[11px] cursor-pointer ${
                    isActive
                      ? 'bg-[#430f7a] text-white font-bold shadow-xs'
                      : 'text-[#675f80] hover:text-[#430f7a] hover:bg-[#f7f2fe]'
                  }`}
                >
                  {tab === 'All' ? `All Channels (${rooms.length})` : 'Joined Rooms'}
                </button>
              );
            })}
          </div>

          {/* Official Channel List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1 no-scrollbar">
            {filteredRooms.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#675f80]">
                No channels match &ldquo;{roomSearchQuery}&rdquo;.
              </div>
            ) : filteredRooms.map((room) => {
              const isSelected = room.id === activeRoomId;
              return (
                <div
                  key={room.id}
                  onClick={() => handleSelectRoom(room.id)}
                  className={`
                    flex items-center gap-3 cursor-pointer transition-all rounded-2xl border
                    ${room.isSubgroup ? 'ml-4 pl-3 pr-2.5 py-2 border-l-2 border-l-[#d8c7f7]' : 'px-3 py-2.5'}
                    ${isSelected 
                      ? 'bg-gradient-to-r from-[#f7f2fe] to-white border-[#dccaf7] shadow-xs' 
                      : 'hover:bg-[#faf8ff] bg-white border-transparent hover:border-[#f1eef9]'
                    }
                  `}
                >
                  {/* Flag Roundel / Subgroup Hash */}
                  {room.isSubgroup ? (
                    <div className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center text-xs font-extrabold border ${
                      isSelected ? 'bg-[#430f7a] text-white border-[#430f7a]' : 'bg-[#f4f0fd] text-[#6b34b3] border-[#e6dcf9]'
                    }`}>
                      #
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-[#eee3fc] shadow-2xs flex items-center justify-center">
                      {room.flagComponent ? (
                        room.flagComponent
                      ) : (
                        <img src={room.avatar || room.bannerImage} alt={room.title} className="w-full h-full object-cover" />
                      )}
                    </div>
                  )}

                  {/* Title & Real Snippet */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <h3 className={`truncate ${room.isSubgroup ? 'text-[11.5px]' : 'text-xs'} ${isSelected ? 'font-extrabold text-[#430f7a]' : 'font-bold text-[#1b1233]'}`}>
                          {room.title}
                        </h3>
                        {room.isSubgroup && (
                          <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#f4f0fd] text-[#6b34b3] shrink-0">
                            Subgroup
                          </span>
                        )}
                      </div>
                      {room.lastMessageTime && (
                        <span className="text-[10px] text-[#675f80] font-medium shrink-0">
                          {room.lastMessageTime}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#675f80] truncate leading-snug">
                      {room.lastMessageSnippet}
                    </p>
                  </div>

                  {/* Active Indicator Dot */}
                  {isSelected && (
                    <div className="w-2 h-2 rounded-full bg-[#430f7a] shrink-0 shadow-[0_0_8px_rgba(67,15,122,0.4)]" />
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* COLUMN 2: CENTER FLOATING CHAT CARD */}
        <main className="flex-1 flex flex-col bg-white rounded-2xl sm:rounded-3xl border border-[#eee3fc] shadow-[0_18px_48px_-16px_rgba(67,15,122,0.12)] min-w-0 overflow-hidden relative">

          {/* Active Room Header */}
          <div className="h-16 px-4 sm:px-6 border-b border-[#f1eef9] flex items-center justify-between bg-white shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-[#eee3fc] shadow-2xs flex items-center justify-center">
                {activeRoom.flagComponent ? (
                  activeRoom.flagComponent
                ) : (
                  <img src={activeRoom.avatar || activeRoom.bannerImage} alt={activeRoom.title} className="w-full h-full object-cover" />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-sm sm:text-base font-extrabold text-[#1b1233] truncate">
                    {activeRoom.title}
                  </h1>
                  <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#eee3fc] text-[#430f7a] text-[10px] font-extrabold border border-[#dccaf7]">
                    <CheckCircle2 className="w-3 h-3 text-[#430f7a]" />
                    <span>Verified</span>
                  </span>
                </div>
                <p className="text-[11px] text-[#675f80] font-medium mt-0.5 flex items-center gap-1.5">
                  <span>{totalMembersCount !== null ? `${totalMembersCount} registered expats` : 'Official Expat Hub'}</span>
                  <span>•</span>
                  <span className="text-[#008f5a] font-bold">Live Sync</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 sm:gap-2 text-[#430f7a]">
              <button
                type="button"
                onClick={() => setShowRightDetailsMobile(!showRightDetailsMobile)}
                className="p-2 hover:text-[#430f7a] hover:bg-[#f7f2fe] rounded-xl transition-colors cursor-pointer"
                title="View Channel Details & Members"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Feed Stream */}
          <div className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-6 space-y-4 bg-gradient-to-b from-[#faf8ff]/70 via-white to-[#faf8ff]/40">
            
            {isLoadingMessages && activeMessages.length === 0 ? (
              <div className="space-y-4 p-2 animate-pulse">
                <div className="flex items-start gap-2.5 max-w-sm">
                  <div className="w-8 h-8 rounded-full bg-[#eee3fc] shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-3 w-24 bg-[#eee3fc] rounded" />
                    <div className="h-12 bg-slate-100 rounded-2xl" />
                  </div>
                </div>
                <div className="flex items-end justify-end gap-2.5 max-w-sm ml-auto">
                  <div className="h-10 w-56 bg-[#eee3fc] rounded-2xl" />
                  <div className="w-8 h-8 rounded-full bg-[#dccaf7] shrink-0" />
                </div>
              </div>
            ) : activeMessages.length === 0 ? (
              <div className="min-h-full flex flex-col items-center justify-center text-center p-4 sm:p-8 max-w-lg mx-auto">
                <div className="bg-white rounded-3xl border border-[#eee3fc] shadow-[0_24px_60px_-18px_rgba(67,15,122,0.14)] p-6 sm:p-9 w-full flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white shadow-md mb-4 flex items-center justify-center bg-[#f7f2fe] ring-4 ring-[#eee3fc]">
                    {activeRoom.flagComponent ? (
                      activeRoom.flagComponent
                    ) : (
                      <img src={activeRoom.bannerImage} alt={activeRoom.title} className="w-full h-full object-cover" />
                    )}
                  </div>

                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eee3fc] text-[#430f7a] text-[10.5px] font-extrabold uppercase tracking-wider mb-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00b070]" />
                    Official Expat Channel
                  </span>

                  <h3 className="text-lg sm:text-xl font-extrabold text-[#1b1233] mb-2 tracking-tight">
                    Welcome to {activeRoom.title}
                  </h3>
                  
                  <p className="text-xs sm:text-[13px] text-[#675f80] leading-relaxed mb-6">
                    Connect with verified travellers and expats heading abroad. Ask visa questions, compare processing timelines, or share housing tips.
                  </p>

                  <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2.5 w-full">
                    <button
                      type="button"
                      onClick={() => handleSendMessage("Hello everyone! Glad to join this community 👋")}
                      className="px-4 py-2.5 rounded-2xl bg-[#faf8ff] hover:bg-[#f7f2fe] border border-[#eee3fc] hover:border-[#6b34b3] text-[#1b1233] hover:text-[#430f7a] text-xs font-bold transition-all cursor-pointer shadow-2xs"
                    >
                      👋 &ldquo;Hello everyone! Glad to join&rdquo;
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSendMessage("What are current visa processing times?")}
                      className="px-4 py-2.5 rounded-2xl bg-[#faf8ff] hover:bg-[#f7f2fe] border border-[#eee3fc] hover:border-[#6b34b3] text-[#1b1233] hover:text-[#430f7a] text-xs font-bold transition-all cursor-pointer shadow-2xs"
                    >
                      ⏱️ &ldquo;What are current visa processing times?&rdquo;
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* Centered Date Badge */}
                <div className="flex items-center justify-center my-2">
                  <span className="px-3.5 py-1 rounded-full bg-white border border-[#eee3fc] text-[#675f80] text-[11px] font-bold shadow-2xs">
                    Live Channel Messages
                  </span>
                </div>

                {activeMessages.map((msg) => {
                  if (msg.isSelf) {
                    return (
                      <div key={msg.id} className="flex items-end justify-end gap-2 sm:gap-2.5 pl-6 sm:pl-16">
                        <div className="flex flex-col items-end max-w-[85%] sm:max-w-md">
                          <div className="bg-gradient-to-br from-[#6b34b3] via-[#581db5] to-[#430f7a] text-white rounded-2xl rounded-br-sm px-4 py-2.5 text-xs sm:text-sm shadow-[0_8px_20px_-8px_rgba(67,15,122,0.45)] leading-relaxed whitespace-pre-wrap break-words">
                            {msg.text}
                          </div>
                          
                          <div className="flex items-center gap-1 mt-1 text-[10px] text-[#675f80] font-medium">
                            <span>{msg.timestamp}</span>
                            <CheckCheck className="w-3.5 h-3.5 text-[#00b070] stroke-[2.2]" />
                          </div>
                        </div>

                        {currentUser.avatar ? (
                          <img
                            src={currentUser.avatar}
                            alt="You"
                            className="w-7 h-7 rounded-full object-cover shrink-0 border border-[#dccaf7] mb-4"
                          />
                        ) : (
                          <div className={`w-7 h-7 rounded-full bg-gradient-to-tr ${getAvatarGradient('You')} text-white font-bold text-[10px] flex items-center justify-center mb-4 shadow-2xs shrink-0`}>
                            Y
                          </div>
                        )}
                      </div>
                    );
                  }

                  return (
                    <div key={msg.id} className="flex items-start gap-2 sm:gap-2.5 pr-6 sm:pr-16">
                      {msg.senderAvatar ? (
                        <img
                          src={msg.senderAvatar}
                          alt={msg.senderName}
                          className="w-7 h-7 rounded-full object-cover shrink-0 border border-slate-200 mt-0.5"
                        />
                      ) : (
                        <div className={`w-7 h-7 rounded-full bg-gradient-to-tr ${getAvatarGradient(msg.senderName)} text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5 shadow-2xs`}>
                          {getInitials(msg.senderName)}
                        </div>
                      )}

                      <div className="flex flex-col items-start max-w-[85%] sm:max-w-md">
                        <span className="text-[11px] font-bold text-[#430f7a] mb-1">
                          {msg.senderName}
                        </span>

                        {msg.text && (
                          <div className="bg-slate-100 border border-slate-200/80 text-slate-900 rounded-2xl rounded-bl-sm px-4 py-2.5 text-xs sm:text-sm shadow-2xs leading-relaxed whitespace-pre-wrap break-words">
                            <p>{msg.text}</p>
                          </div>
                        )}

                        <span className="text-[10px] text-[#675f80] font-medium mt-1">
                          {msg.timestamp}
                        </span>
                      </div>
                    </div>
                  );
                })}

                <div ref={chatBottomRef} />
              </>
            )}
          </div>

          {chatError && (
            <div className="mx-3 sm:mx-5 mb-2 px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center justify-between gap-2 shrink-0">
              <span>{chatError}</span>
              <button type="button" onClick={() => setChatError('')} className="p-0.5 text-rose-500 hover:text-rose-800 cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* ── STICKY BOTTOM CHAT COMPOSER (Desktop & 375px Mobile Safe) ── */}
          {currentUser.isExpert ? (
            /* Warning banner if logged in as expert */
            <div className="sticky bottom-0 z-20 mx-3 sm:mx-5 mb-3 sm:mb-4 p-3 sm:p-4 bg-amber-50 border border-amber-200 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-amber-900 shadow-xs shrink-0">
              <div className="flex items-center gap-2.5 text-left">
                <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
                <p className="text-xs sm:text-sm font-medium">
                  <strong className="font-bold">Expat Community Chat is for Travellers only.</strong> Service Providers and Experts cannot participate in community chats.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSwitchToTraveller}
                className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold whitespace-nowrap transition-colors shadow-2xs cursor-pointer shrink-0"
              >
                Switch to Traveller Account
              </button>
            </div>
          ) : (
            <div
              id="community-chat-composer"
              className="sticky bottom-0 z-20 p-2.5 sm:p-4 bg-white border-t border-[#f1eef9] flex items-center gap-2 sm:gap-2.5 shrink-0"
            >
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="p-2 text-[#675f80] hover:text-[#430f7a] rounded-full hover:bg-[#f7f2fe] transition-colors cursor-pointer"
                  title="Add Emoji"
                  aria-label="Add Emoji"
                >
                  <Smile className="w-5 h-5 stroke-[1.8]" />
                </button>

                {showEmojiPicker && (
                  <div className="absolute bottom-12 left-0 bg-white rounded-2xl border border-[#eee3fc] shadow-xl p-2.5 grid grid-cols-4 gap-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    {EMOJIS.map(emoji => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => {
                          setInputText(prev => prev + emoji);
                          setShowEmojiPicker(false);
                        }}
                        className="w-8 h-8 flex items-center justify-center text-lg hover:bg-[#f7f2fe] rounded-lg cursor-pointer"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={currentUser.isLoggedIn ? "Type your message..." : "Sign in as a Traveller to chat..."}
                aria-label="Type a community message"
                className="min-w-0 flex-1 bg-[#f7f2fe]/80 hover:bg-[#f7f2fe] focus:bg-white border border-[#dccaf7] focus:border-[#581db5] focus:ring-2 focus:ring-[#430f7a]/10 rounded-full px-4 py-2.5 text-xs sm:text-sm text-[#1b1233] placeholder-[#675f80] outline-none transition-all"
              />

              <button
                type="button"
                onClick={() => handleSendMessage()}
                disabled={isSending}
                className="w-10 h-10 rounded-full bg-gradient-to-r from-[#6b34b3] to-[#430f7a] hover:brightness-110 disabled:opacity-60 text-white flex items-center justify-center shadow-[0_6px_18px_-4px_rgba(67,15,122,0.45)] transition-all active:scale-95 cursor-pointer shrink-0"
                title="Send Message"
                aria-label="Send Message"
              >
                <Send className="w-4 h-4 translate-x-0.5" />
              </button>
            </div>
          )}
        </main>

        {/* COLUMN 3: RIGHT SIDEBAR CARD (Real Group Details & Verified Travellers) */}
        <aside
          className={`
            fixed xl:relative inset-y-0 right-0 z-40 w-[300px] lg:w-[330px] bg-white border border-[#eee3fc] xl:rounded-3xl
            flex flex-col shrink-0 overflow-y-auto transition-transform duration-300 xl:translate-x-0 no-scrollbar shadow-[0_14px_38px_-14px_rgba(67,15,122,0.10)]
            ${showRightDetailsMobile ? 'translate-x-0 shadow-2xl' : 'translate-x-full xl:translate-x-0'}
          `}
        >
          {/* Banner Hero with Safe Royal Gradient Backdrop */}
          <div className="relative w-full h-36 sm:h-40 bg-gradient-to-br from-[#430f7a] via-[#6b34b3] to-[#2e0957] overflow-hidden shrink-0">
            <img
              src={activeRoom.bannerImage}
              alt={activeRoom.title}
              className="w-full h-full object-cover"
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1b1233]/75 via-[#430f7a]/20 to-transparent" />
            
            <button
              type="button"
              onClick={() => setShowRightDetailsMobile(false)}
              className="xl:hidden absolute top-3 right-3 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/70 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="px-5 relative">
            <div className="w-14 h-14 rounded-full border-4 border-white shadow-lg -mt-7 bg-white overflow-hidden flex items-center justify-center relative z-10">
              {activeRoom.flagComponent ? (
                activeRoom.flagComponent
              ) : (
                <img src={activeRoom.avatar || activeRoom.bannerImage} alt={activeRoom.title} className="w-full h-full object-cover" />
              )}
            </div>

            <div className="mt-3">
              <div className="flex items-center gap-1.5">
                <h2 className="text-base font-extrabold text-[#1b1233] leading-tight">
                  {activeRoom.title}
                </h2>
                <CheckCircle2 className="w-4 h-4 text-[#00b070] shrink-0" />
              </div>
              <p className="text-xs text-[#675f80] font-medium mt-0.5">
                {totalMembersCount !== null ? `${totalMembersCount} Registered Expats • ` : ''}Public Group
              </p>
            </div>

            <p className="text-xs text-[#675f80] leading-relaxed mt-2.5">
              {activeRoom.description}
            </p>

            <button
              type="button"
              onClick={handleToggleJoin}
              className={`
                w-full mt-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all shadow-xs active:scale-98 cursor-pointer
                ${currentUser.isExpert
                  ? 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                  : activeRoom.isJoined
                  ? 'bg-[#1b1233] hover:bg-slate-900 text-white shadow-[0_6px_16px_-4px_rgba(27,18,51,0.35)]'
                  : 'bg-gradient-to-r from-[#6b34b3] to-[#430f7a] hover:brightness-105 text-white shadow-[0_6px_16px_-4px_rgba(67,15,122,0.4)]'
                }
              `}
            >
              {currentUser.isExpert
                ? 'Travellers Only • Cannot Join'
                : activeRoom.isJoined ? 'Joined • Click to Leave' : 'Join Group'}
            </button>
          </div>

          <div className="h-px bg-[#f1eef9] my-4 mx-5" />

          {/* Guidelines Mini Card */}
          <div className="mx-5 p-3.5 rounded-2xl bg-[#f7f2fe]/80 border border-[#eee3fc] text-[#1b1233] text-xs space-y-2 mb-3">
            <div className="flex items-center gap-1.5 text-[#430f7a] font-extrabold text-[11px]">
              <Shield className="w-3.5 h-3.5 text-[#430f7a]" />
              <span>Community Guidelines</span>
            </div>
            <p className="text-[11px] text-[#675f80] leading-relaxed">
              100% peer-to-peer discussions for visa applicants and expats. Commercial promotions and expert solicitations are strictly prohibited.
            </p>
          </div>

          {/* Real Group Members Section */}
          <div className="px-5 pb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-slate-900">
                Group Members {totalMembersCount !== null ? `(${totalMembersCount})` : ''}
              </h3>
            </div>

            {/* Overlapping member avatars using real avatars or registered members */}
            <div className="flex items-center -space-x-1.5 mb-4">
              {currentUser.isLoggedIn && !currentUser.isExpert && (
                currentUser.avatar ? (
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-7 h-7 rounded-full object-cover border-2 border-white shadow-2xs"
                    title={`${currentUser.name} (You)`}
                  />
                ) : (
                  <div className={`w-7 h-7 rounded-full bg-gradient-to-tr ${getAvatarGradient(currentUser.name)} border-2 border-white text-white font-bold text-[9px] flex items-center justify-center shadow-2xs`}>
                    {getInitials(currentUser.name)}
                  </div>
                )
              )}
              {registeredMembers.slice(0, currentUser.isLoggedIn && !currentUser.isExpert ? 4 : 5).map((mem, i) => (
                mem.avatar ? (
                  <img
                    key={mem.id || i}
                    src={mem.avatar}
                    alt={mem.name}
                    className="w-7 h-7 rounded-full object-cover border-2 border-white shadow-2xs"
                    title={mem.name}
                  />
                ) : (
                  <div
                    key={mem.id || i}
                    className={`w-7 h-7 rounded-full bg-gradient-to-tr ${getAvatarGradient(mem.name)} border-2 border-white text-white font-bold text-[9px] flex items-center justify-center shadow-2xs`}
                    title={mem.name}
                  >
                    {getInitials(mem.name)}
                  </div>
                )
              ))}
              <div className="w-7 h-7 rounded-full bg-slate-100 border-2 border-white text-slate-600 text-[9px] font-black flex items-center justify-center shadow-2xs">
                +{Math.max(1, totalMembersCount - 5)}
              </div>
            </div>

            {/* Real Registered Members Roster */}
            <div className="space-y-2.5">
              
              {/* Current User in Roster (Only if logged in) */}
              {currentUser.isLoggedIn ? (
                currentUser.isExpert ? (
                  <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/80">
                    <div className="flex items-center gap-2 text-amber-900 font-bold text-xs mb-1">
                      <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>Service Provider Notice</span>
                    </div>
                    <p className="text-[11px] text-amber-800 leading-snug">
                      You are logged in as an Expert. Expat community groups and chats are reserved for Travellers.
                    </p>
                    <button
                      type="button"
                      onClick={handleSwitchToTraveller}
                      className="inline-block mt-2 text-[11px] font-bold text-amber-900 underline hover:text-amber-950 cursor-pointer text-left"
                    >
                      Switch to Traveller Account →
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3 p-2 rounded-xl bg-emerald-50/50 border border-emerald-200/60">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {currentUser.avatar ? (
                        <img
                          src={currentUser.avatar}
                          alt={currentUser.name}
                          className="w-8 h-8 rounded-full object-cover border border-slate-200"
                        />
                      ) : (
                        <div className={`w-8 h-8 rounded-full bg-gradient-to-tr ${getAvatarGradient(currentUser.name)} text-white font-bold text-xs flex items-center justify-center shadow-2xs`}>
                          {getInitials(currentUser.name)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-slate-900 truncate block">
                          {currentUser.name}
                        </span>
                        <span className="text-[10px] text-emerald-700 font-medium">
                          You (Traveller)
                        </span>
                      </div>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 border ${
                      currentUser.role === 'Admin' ? 'bg-purple-50 text-[#420f79] border-purple-200' :
                      currentUser.role === 'Moderator' ? 'bg-sky-50 text-sky-700 border-sky-200' :
                      'bg-slate-100 text-slate-700 border-slate-200'
                    }`}>
                      {currentUser.role}
                    </span>
                  </div>
                )
              ) : (
                <div className="p-3 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center">
                  <p className="text-[11px] font-medium text-slate-600">Want to join the conversation?</p>
                  <a
                    href="/login?redirect=%2Fcommunity"
                    className="inline-block mt-1.5 text-xs font-bold text-[#430f7a] hover:underline"
                  >
                    Log in or Sign Up →
                  </a>
                </div>
              )}

              {/* Real Registered Members from Database */}
              {registeredMembers
                .filter(mem => !currentUser.isLoggedIn || mem.name !== currentUser.name)
                .map((mem) => (
                  <div key={mem.id} className="flex items-center justify-between gap-3 p-1.5 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {mem.avatar ? (
                        <img
                          src={mem.avatar}
                          alt={mem.name}
                          className="w-8 h-8 rounded-full object-cover border border-slate-200"
                        />
                      ) : (
                        <div className={`w-8 h-8 rounded-full bg-gradient-to-tr ${getAvatarGradient(mem.name)} text-white font-bold text-xs flex items-center justify-center shadow-2xs`}>
                          {getInitials(mem.name)}
                        </div>
                      )}
                      <span className="text-xs font-bold text-slate-800 truncate">
                        {mem.name}
                      </span>
                    </div>

                    {mem.role && (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 border ${
                        mem.role === 'Admin' ? 'bg-purple-50 text-[#420f79] border-purple-200' :
                        mem.role === 'Moderator' ? 'bg-sky-50 text-sky-700 border-sky-200' :
                        'bg-slate-100 text-slate-700 border-slate-200/70'
                      }`}>
                        {mem.role}
                      </span>
                    )}
                  </div>
                ))}
            </div>
          </div>
        </aside>

      </div>

      {/* ── AUTH REQUIRED MODAL ── */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100 text-center relative animate-in zoom-in-95 duration-150">
            <button
              type="button"
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[#f7f2fe] border border-[#eee3fc] flex items-center justify-center text-[#581db5] shadow-inner">
              <MessageSquare className="w-7 h-7" />
            </div>

            <h3 className="text-xl font-bold text-[#1b1233]">
              Join the Expat Community
            </h3>
            <p className="text-xs sm:text-sm text-[#675f80] mt-2 leading-relaxed">
              Log in or create a free Traveller account to join live discussions, ask questions, and connect directly with verified expats worldwide.
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <a
                href="/login?redirect=%2Fcommunity"
                className="w-full py-3 px-4 bg-gradient-to-r from-[#6b34b3] to-[#430f7a] hover:brightness-105 text-white font-bold rounded-full text-sm transition-all shadow-[0_8px_20px_-6px_rgba(67,15,122,0.45)] active:scale-98 text-center"
              >
                Log In to Chat
              </a>
              <a
                href="/signup/traveller?redirect=%2Fcommunity"
                className="w-full py-3 px-4 bg-[#f7f2fe] hover:bg-[#eee3fc] text-[#430f7a] font-bold rounded-full text-sm transition-all active:scale-98 text-center border border-[#dccaf7]"
              >
                Create Traveller Account
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ── EXPERT RESTRICTION ALERT MODAL ── */}
      {showExpertAlertModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100 text-center relative animate-in zoom-in-95 duration-150">
            <button
              type="button"
              onClick={() => setShowExpertAlertModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shadow-inner">
              <ShieldAlert className="w-7 h-7" />
            </div>

            <h3 className="text-xl font-bold text-slate-900">
              Traveller Account Required
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
              Expat Community chat and groups are strictly reserved for Travellers and Expats. Service providers and Visa Experts cannot join community groups or post messages.
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleSwitchToTraveller}
                className="w-full py-3 px-4 bg-gradient-to-r from-[#6b34b3] to-[#430f7a] hover:brightness-105 text-white font-bold rounded-full text-sm transition-all shadow-[0_8px_20px_-6px_rgba(67,15,122,0.45)] active:scale-98 text-center cursor-pointer"
              >
                Switch to a Traveller Account
              </button>
              <button
                type="button"
                onClick={() => setShowExpertAlertModal(false)}
                className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-semibold rounded-full text-xs transition-all cursor-pointer"
              >
                Continue Viewing (Read Only)
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
