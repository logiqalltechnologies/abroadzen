import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  Check,
  CheckCircle2,
  ExternalLink,
  Globe,
  Loader2,
  Plus,
  Save,
  Send,
  Trash2,
  X,
} from 'lucide-react';

type PosterType = 'service_provider' | 'recruiter' | 'direct_employer';
type WorkType = 'Full time' | 'Part time' | 'Contract';
type HiringScope = 'local' | 'overseas' | 'both';
type PaidBy = 'Employer' | 'Worker' | 'Shared';

interface HiringStep {
  id: string;
  whatHappens: string;
  details: string;
  expectedTime: string;
}

interface OverseasCostItem {
  id: string;
  label: string;
  amount: string;
  paidBy: PaidBy;
}

export interface WorkPermitOrderFormProps {
  isEmbedded?: boolean;
  onCancel?: () => void;
  onPublished?: (job: any) => void;
}

const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'AED', 'SGD', 'INR', 'PLN', 'RON', 'SAR', 'QAR'];
const PAY_PERIODS = ['month', 'week', 'hour', 'year'];

const BENEFIT_OPTIONS = [
  { key: 'healthInsurance', label: 'Health insurance' },
  { key: 'lifeInsurance', label: 'Life / accident insurance' },
  { key: 'housing', label: 'Housing' },
  { key: 'transport', label: 'Transport' },
  { key: 'meals', label: 'Meals' },
  { key: 'flightTickets', label: 'Flight tickets' },
  { key: 'paidLeave', label: 'Paid leave' },
  { key: 'overtimePay', label: 'Overtime pay' },
  { key: 'bonusPay', label: 'Bonus / end-of-service pay' },
] as const;

const POPULAR_COUNTRIES = [
  'Canada', 'Germany', 'United Kingdom', 'United States', 'Australia',
  'United Arab Emirates', 'Poland', 'Romania', 'Greece', 'Portugal',
  'Netherlands', 'Ireland', 'New Zealand', 'Singapore', 'Saudi Arabia', 'Qatar',
];

const DRAFT_KEY = 'travltik_job_offer_campaign_draft_v2';

function resolveCountryCode(countryName: string): string {
  const c = (countryName || '').toLowerCase();
  if (c.includes('canada')) return 'ca';
  if (c.includes('uk') || c.includes('united kingdom') || c.includes('britain')) return 'gb';
  if (c.includes('germany')) return 'de';
  if (c.includes('poland')) return 'pl';
  if (c.includes('romania')) return 'ro';
  if (c.includes('uae') || c.includes('dubai') || c.includes('emirates')) return 'ae';
  if (c.includes('australia')) return 'au';
  if (c.includes('new zealand')) return 'nz';
  if (c.includes('greece')) return 'gr';
  if (c.includes('usa') || c.includes('united states')) return 'us';
  if (c.includes('singapore')) return 'sg';
  if (c.includes('portugal')) return 'pt';
  if (c.includes('ireland')) return 'ie';
  if (c.includes('netherlands')) return 'nl';
  if (c.includes('saudi')) return 'sa';
  if (c.includes('qatar')) return 'qa';
  return 'eu';
}

function StepNumber({ num }: { num: number }) {
  return (
    <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#430f7a] to-[#6c22c3] text-white text-xs font-extrabold flex items-center justify-center shrink-0 shadow-sm shadow-purple-900/20">
      {num}
    </span>
  );
}

function makeStep(prefix: string): HiringStep {
  return {
    id: `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    whatHappens: '',
    details: '',
    expectedTime: '',
  };
}

function makeCostItem(label = '', amount = '', paidBy: PaidBy = 'Employer'): OverseasCostItem {
  return {
    id: `cost-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label,
    amount,
    paidBy,
  };
}

export function WorkPermitOrderForm({ isEmbedded = false, onCancel, onPublished }: WorkPermitOrderFormProps = {}) {
  // Section 1: Who is posting
  const [posterType, setPosterType] = useState<PosterType>('service_provider');
  const [companyName, setCompanyName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  // Section 2: The job
  const [jobRole, setJobRole] = useState('');
  const [openings, setOpenings] = useState('1');
  const [jobDescription, setJobDescription] = useState('');
  const [requirements, setRequirements] = useState('');

  // Section 3: Where the job is
  const [country, setCountry] = useState('');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [villageOrArea, setVillageOrArea] = useState('');

  // Section 4: Type of work
  const [workType, setWorkType] = useState<WorkType>('Full time');

  // Section 5: Salary
  const [currency, setCurrency] = useState('USD');
  const [paidPer, setPaidPer] = useState('month');
  const [salaryLowest, setSalaryLowest] = useState('');
  const [salaryHighest, setSalaryHighest] = useState('');
  const [salaryDetails, setSalaryDetails] = useState('');

  // Section 6: Additional benefits
  const [selectedBenefits, setSelectedBenefits] = useState<Record<string, boolean>>({});
  const [otherBenefits, setOtherBenefits] = useState('');

  // Section 7: Who you are hiring
  const [hiringScope, setHiringScope] = useState<HiringScope>('local');
  const [localSteps, setLocalSteps] = useState<HiringStep[]>([makeStep('local')]);
  const [overseasSteps, setOverseasSteps] = useState<HiringStep[]>([makeStep('overseas')]);
  const [overseasCosts, setOverseasCosts] = useState<OverseasCostItem[]>([
    makeCostItem('Work permit / Government fee', '', 'Employer'),
    makeCostItem('Visa & embassy fee', '', 'Employer'),
  ]);

  // UI state
  const [isPublishing, setIsPublishing] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [publishedOffer, setPublishedOffer] = useState<any | null>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4200);
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const savedDraft = localStorage.getItem(DRAFT_KEY);
      if (savedDraft) {
        const d = JSON.parse(savedDraft);
        if (d.posterType) setPosterType(d.posterType);
        if (d.companyName) setCompanyName(d.companyName);
        if (d.contactEmail) setContactEmail(d.contactEmail);
        if (d.contactPhone) setContactPhone(d.contactPhone);
        if (d.jobRole) setJobRole(d.jobRole);
        if (d.openings) setOpenings(d.openings);
        if (d.jobDescription) setJobDescription(d.jobDescription);
        if (d.requirements) setRequirements(d.requirements);
        if (d.country) setCountry(d.country);
        if (d.district) setDistrict(d.district);
        if (d.city) setCity(d.city);
        if (d.villageOrArea) setVillageOrArea(d.villageOrArea);
        if (d.workType) setWorkType(d.workType);
        if (d.currency) setCurrency(d.currency);
        if (d.paidPer) setPaidPer(d.paidPer);
        if (d.salaryLowest) setSalaryLowest(d.salaryLowest);
        if (d.salaryHighest) setSalaryHighest(d.salaryHighest);
        if (d.salaryDetails) setSalaryDetails(d.salaryDetails);
        if (d.selectedBenefits) setSelectedBenefits(d.selectedBenefits);
        if (d.otherBenefits) setOtherBenefits(d.otherBenefits);
        if (d.hiringScope) setHiringScope(d.hiringScope);
        if (Array.isArray(d.localSteps) && d.localSteps.length > 0) setLocalSteps(d.localSteps);
        if (Array.isArray(d.overseasSteps) && d.overseasSteps.length > 0) setOverseasSteps(d.overseasSteps);
        if (Array.isArray(d.overseasCosts) && d.overseasCosts.length > 0) setOverseasCosts(d.overseasCosts);
      }

      // Prefill provider identity if blank
      const storedCompany = localStorage.getItem('expert_businessName') || localStorage.getItem('expert_name') || '';
      const storedEmail = localStorage.getItem('expert_email') || '';
      const storedPhone = localStorage.getItem('expert_phone') || '';
      setCompanyName((prev) => prev || storedCompany);
      setContactEmail((prev) => prev || storedEmail);
      setContactPhone((prev) => prev || storedPhone);
    } catch {
      // ignore draft parse errors
    }
  }, []);

  const costTotals = useMemo(() => {
    let employer = 0;
    let worker = 0;
    let shared = 0;
    for (const item of overseasCosts) {
      const val = Number(item.amount) || 0;
      if (item.paidBy === 'Employer') employer += val;
      else if (item.paidBy === 'Worker') worker += val;
      else shared += val;
    }
    return { employer, worker, shared, total: employer + worker + shared };
  }, [overseasCosts]);

  const toggleBenefit = (key: string) => {
    setSelectedBenefits((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const updateStepList = (
    setter: React.Dispatch<React.SetStateAction<HiringStep[]>>,
    id: string,
    field: keyof HiringStep,
    value: string
  ) => {
    setter((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  };

  const moveStep = (
    setter: React.Dispatch<React.SetStateAction<HiringStep[]>>,
    index: number,
    direction: -1 | 1
  ) => {
    setter((prev) => {
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIndex, 0, item);
      return copy;
    });
  };

  const removeStep = (setter: React.Dispatch<React.SetStateAction<HiringStep[]>>, id: string) => {
    setter((prev) => (prev.length <= 1 ? prev : prev.filter((s) => s.id !== id)));
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          posterType,
          companyName,
          contactEmail,
          contactPhone,
          jobRole,
          openings,
          jobDescription,
          requirements,
          country,
          district,
          city,
          villageOrArea,
          workType,
          currency,
          paidPer,
          salaryLowest,
          salaryHighest,
          salaryDetails,
          selectedBenefits,
          otherBenefits,
          hiringScope,
          localSteps,
          overseasSteps,
          overseasCosts,
        })
      );
      showToast('Draft saved locally.', 'success');
    } catch {
      showToast('Could not save draft.', 'error');
    }
  };

  const resetForm = () => {
    setPublishedOffer(null);
    setJobRole('');
    setOpenings('1');
    setJobDescription('');
    setRequirements('');
    setCountry('');
    setDistrict('');
    setCity('');
    setVillageOrArea('');
    setSalaryLowest('');
    setSalaryHighest('');
    setSalaryDetails('');
    setSelectedBenefits({});
    setOtherBenefits('');
    setLocalSteps([makeStep('local')]);
    setOverseasSteps([makeStep('overseas')]);
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {}
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!companyName.trim()) {
      showToast('Please enter your company or agency name.', 'error');
      return;
    }
    if (!jobRole.trim()) {
      showToast('Please enter the job role.', 'error');
      return;
    }
    if (!jobDescription.trim()) {
      showToast('Please enter a job description.', 'error');
      return;
    }
    if (!country.trim()) {
      showToast('Please enter the country where the job is located.', 'error');
      return;
    }

    setIsPublishing(true);

    try {
      const expertEmail =
        contactEmail.trim() ||
        localStorage.getItem('expert_email') ||
        '';
      const expertPhoto =
        localStorage.getItem('expert_profilePhoto') ||
        localStorage.getItem('expert_profilePhotoUrl') ||
        localStorage.getItem('expert_logo') ||
        localStorage.getItem('expert_avatar') ||
        '';

      const locationParts = [villageOrArea, city, district, country]
        .map((p) => p.trim())
        .filter(Boolean);
      const formattedLocation = locationParts.join(', ');

      const lowNum = Number(salaryLowest);
      const highNum = Number(salaryHighest);
      let formattedSalary = `${currency} Competitive`;
      if (lowNum > 0 && highNum > lowNum) {
        formattedSalary = `${currency} ${lowNum.toLocaleString()} – ${highNum.toLocaleString()}`;
      } else if (lowNum > 0) {
        formattedSalary = `${currency} ${lowNum.toLocaleString()}`;
      }

      const activeBenefitLabels = BENEFIT_OPTIONS.filter((b) => selectedBenefits[b.key]).map((b) => b.label);

      // Build unified processSteps for /jobs detail modal
      const combinedSteps: any[] = [];
      let stepCounter = 1;
      if (hiringScope === 'local' || hiringScope === 'both') {
        for (const s of localSteps) {
          if (!s.whatHappens.trim() && !s.details.trim()) continue;
          combinedSteps.push({
            id: s.id,
            number: stepCounter++,
            title: s.whatHappens.trim() || 'Local hiring step',
            description: s.details.trim(),
            estimatedTime: s.expectedTime.trim() || 'TBD',
            milestone: hiringScope === 'both' ? 'Local' : 'None',
          });
        }
      }
      if (hiringScope === 'overseas' || hiringScope === 'both') {
        for (const s of overseasSteps) {
          if (!s.whatHappens.trim() && !s.details.trim()) continue;
          combinedSteps.push({
            id: s.id,
            number: stepCounter++,
            title: s.whatHappens.trim() || 'Overseas hiring step',
            description: s.details.trim(),
            estimatedTime: s.expectedTime.trim() || 'TBD',
            milestone: 'Overseas / Visa',
          });
        }
      }

      const posterLabel =
        posterType === 'service_provider'
          ? 'Service Provider'
          : posterType === 'recruiter'
          ? 'Recruiter'
          : 'Direct Employer';

      const descriptionSections = [
        jobDescription.trim(),
        requirements.trim() ? `Requirements: ${requirements.trim()}` : '',
        salaryDetails.trim() ? `Salary details: ${salaryDetails.trim()}` : '',
        otherBenefits.trim() ? `Other benefits: ${otherBenefits.trim()}` : '',
        `Posted by: ${posterLabel}${contactPhone.trim() ? ` • Contact: ${contactPhone.trim()}` : ''}`,
      ].filter(Boolean);

      const tags = [
        posterLabel,
        workType,
        hiringScope === 'local' ? 'Local Applicants' : hiringScope === 'overseas' ? 'Overseas / Visa Support' : 'Local & Overseas',
        ...activeBenefitLabels.slice(0, 3),
      ];

      const offerId = `wp-${Date.now()}`;
      const slotsNum = Math.max(1, Number(openings) || 1);

      const payload = {
        id: offerId,
        title: jobRole.trim(),
        company: companyName.trim(),
        location: formattedLocation || country.trim(),
        country: country.trim(),
        countryCode: resolveCountryCode(country),
        category: 'Work & Careers',
        salary: formattedSalary,
        salaryNote: `per ${paidPer}`,
        salaryAmount: lowNum > 0 ? lowNum : null,
        salaryCurrency: currency,
        salaryPeriod: paidPer,
        posted: 'Just now',
        type: `${workType} (${slotsNum} ${slotsNum === 1 ? 'opening' : 'openings'})`,
        slots: slotsNum,
        sponsorship: hiringScope !== 'local',
        relocation: Boolean(selectedBenefits.housing || selectedBenefits.flightTickets || selectedBenefits.transport),
        featured: true,
        urgent: false,
        logo: expertPhoto,
        heroImg: '/images/job_construction_greece.png',
        tags,
        desc: descriptionSections.join('\n\n'),
        processSteps: combinedSteps,
        benefits: {
          ...selectedBenefits,
          accommodation: Boolean(selectedBenefits.housing),
          otherBenefits: otherBenefits.trim(),
          posterType,
          contactPhone: contactPhone.trim(),
          hiringScope,
        },
        costs:
          hiringScope === 'overseas' || hiringScope === 'both'
            ? {
                currency,
                totalCost: `${currency} ${costTotals.total.toLocaleString()}`,
                employerTotal: costTotals.employer,
                workerTotal: costTotals.worker,
                items: overseasCosts.filter((c) => c.label.trim()),
              }
            : {},
        expertEmail,
      };

      const res = await fetch('/api/jobs/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.status !== 'success') {
        throw new Error(data.message || 'Failed to publish job offer.');
      }

      const publishedJob = {
        ...payload,
        id: data.job?.offer_id || offerId,
        isProviderOffer: true,
        createdAt: new Date().toISOString(),
      };

      // Update localStorage cache so /jobs and dashboard reflect immediately
      try {
        const existingJobs = JSON.parse(localStorage.getItem('travltik_published_jobs') || '[]');
        localStorage.setItem('travltik_published_jobs', JSON.stringify([publishedJob, ...existingJobs]));
        const existingOffers = JSON.parse(localStorage.getItem('travltik_published_offers') || '[]');
        localStorage.setItem('travltik_published_offers', JSON.stringify([publishedJob, ...existingOffers]));
        localStorage.removeItem(DRAFT_KEY);
      } catch {}

      setPublishedOffer(publishedJob);
      showToast('Job offer published and live on AbroadZen!', 'success');
      if (onPublished) onPublished(publishedJob);
    } catch (err: any) {
      showToast(err?.message || 'Error publishing job offer.', 'error');
    } finally {
      setIsPublishing(false);
    }
  };

  const renderStepBuilder = (
    title: string,
    subtitle: string,
    steps: HiringStep[],
    setter: React.Dispatch<React.SetStateAction<HiringStep[]>>,
    addLabel: string,
    prefix: string
  ) => (
    <div className="pt-5 mt-5 border-t border-[#ede9f6]">
      <h4 className="text-base font-extrabold text-[#1b1233]">{title}</h4>
      <p className="text-xs text-slate-500 mt-0.5 mb-4">{subtitle}</p>

      <div className="space-y-3">
        {steps.map((step, idx) => (
          <div
            key={step.id}
            className="rounded-xl border border-[#e5daf8] bg-[#faf8fe] p-4 space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#581db5]">
                STEP {idx + 1}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveStep(setter, idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-[#430f7a] hover:bg-white disabled:opacity-30 transition-colors"
                  title="Move up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveStep(setter, idx, 1)}
                  disabled={idx === steps.length - 1}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-[#430f7a] hover:bg-white disabled:opacity-30 transition-colors"
                  title="Move down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeStep(setter, step.id)}
                  disabled={steps.length <= 1}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-white disabled:opacity-30 transition-colors"
                  title="Remove step"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <input
              type="text"
              value={step.whatHappens}
              onChange={(e) => updateStepList(setter, step.id, 'whatHappens', e.target.value)}
              placeholder="What happens, e.g. Interview"
              className="w-full rounded-xl border border-[#dccaf7] bg-white px-3.5 py-2 text-sm text-[#1b1233] placeholder:text-slate-400 focus:border-[#581db5] focus:ring-2 focus:ring-[#581db5]/15 outline-none"
            />
            <textarea
              rows={2}
              value={step.details}
              onChange={(e) => updateStepList(setter, step.id, 'details', e.target.value)}
              placeholder="Details: documents needed, where, who does it"
              className="w-full rounded-xl border border-[#dccaf7] bg-white px-3.5 py-2 text-sm text-[#1b1233] placeholder:text-slate-400 focus:border-[#581db5] focus:ring-2 focus:ring-[#581db5]/15 outline-none"
            />
            <input
              type="text"
              value={step.expectedTime}
              onChange={(e) => updateStepList(setter, step.id, 'expectedTime', e.target.value)}
              placeholder="Expected time, e.g. 2 weeks"
              className="w-full rounded-xl border border-[#dccaf7] bg-white px-3.5 py-2 text-sm text-[#1b1233] placeholder:text-slate-400 focus:border-[#581db5] focus:ring-2 focus:ring-[#581db5]/15 outline-none"
            />
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setter((prev) => [...prev, makeStep(prefix)])}
        className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-[#dccaf7] bg-white px-4 py-2 text-xs font-extrabold text-[#430f7a] hover:bg-[#f5f0ff] transition-colors shadow-2xs"
      >
        <Plus className="w-3.5 h-3.5" />
        {addLabel}
      </button>
    </div>
  );

  return (
    <div className={isEmbedded ? 'w-full' : 'max-w-4xl mx-auto py-8 px-4'}>
      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-sm font-bold ${
            toast.type === 'success'
              ? 'bg-[#e2f7ee] text-[#008f5a] border-[#00b070]/30'
              : 'bg-rose-50 text-rose-700 border-rose-200'
          }`}
        >
          <span>{toast.msg}</span>
          <button type="button" onClick={() => setToast(null)} className="opacity-70 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="mb-5 rounded-2xl border border-[#dccaf7] bg-white p-5 sm:p-6 shadow-[0_8px_24px_rgba(67,15,122,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f5f0ff] border border-[#dccaf7] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#581db5]">
            <Briefcase className="w-3 h-3" />
            For Service Providers and Recruiters
          </span>
          <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#1b1233] leading-tight mt-2.5">
            Post a job offer
          </h2>
          <p className="text-sm text-[#4b4268] mt-1.5 max-w-3xl leading-relaxed">
            Tell workers exactly what to expect: the role, where it is, the pay and benefits, and every step of the hiring process, including visa and work permit costs for overseas hires.
          </p>
        </div>
        <div className="shrink-0 hidden md:flex flex-col items-end gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#e2f7ee] border border-[#00b070]/25 px-3 py-1.5 text-xs font-extrabold text-[#008f5a]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00b070]" />
            Publishes Live to Jobs
          </span>
          <span className="text-[11px] font-semibold text-slate-500">7 transparent sections</span>
        </div>
      </div>

      {/* Success Banner after publish */}
      {publishedOffer && (
        <div className="mb-6 rounded-2xl border border-[#00b070]/35 bg-[#e2f7ee]/70 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#00b070] text-white flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#1b1233]">
                {publishedOffer.title} is now live!
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Your job offer has been saved to PostgreSQL and published on the AbroadZen Jobs board.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/jobs"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#00b070] hover:bg-[#009961] text-white text-xs font-extrabold px-4 py-2.5 transition-colors"
            >
              View Live on Jobs <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-[#dccaf7] bg-white hover:bg-[#f5f0ff] text-[#430f7a] text-xs font-extrabold px-3.5 py-2.5 transition-colors"
            >
              Post Another
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handlePublish} className="space-y-5">
        {/* 1. Who is posting */}
        <section className="rounded-2xl border border-[#dccaf7] bg-white p-5 sm:p-6 shadow-[0_8px_24px_rgba(67,15,122,0.05)]">
          <div className="flex items-start gap-3 mb-4">
            <StepNumber num={1} />
            <div>
              <h3 className="text-lg font-extrabold text-[#1b1233] leading-snug">Who is posting</h3>
              <p className="text-xs text-slate-500 mt-0.5">Applicants see this on the job offer.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            {[
              { id: 'service_provider' as PosterType, title: 'Service provider', desc: 'Manpower or staffing company' },
              { id: 'recruiter' as PosterType, title: 'Recruiter', desc: 'Hiring on behalf of a client' },
              { id: 'direct_employer' as PosterType, title: 'Direct employer', desc: 'Hiring for your own business' },
            ].map((opt) => {
              const selected = posterType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPosterType(opt.id)}
                  className={`text-left rounded-xl border p-3.5 flex items-start gap-2.5 transition-all ${
                    selected
                      ? 'bg-[#f5f0ff] border-[#581db5] ring-1 ring-[#581db5]'
                      : 'bg-[#faf8fe] border-[#e7ddf7] hover:border-[#c8b2ef]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 border ${
                      selected
                        ? 'bg-[#00b070] border-[#00b070] text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-[#1b1233] leading-tight">{opt.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{opt.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-[#1b1233] mb-1.5">
                Company or agency name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Enter your company or agency name"
                className="w-full rounded-xl border border-[#dccaf7] bg-white px-4 py-2.5 text-sm text-[#1b1233] placeholder:text-slate-400 focus:border-[#581db5] focus:ring-2 focus:ring-[#581db5]/15 outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#1b1233] mb-1.5">Contact email</label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="hiring@company.com"
                  className="w-full rounded-xl border border-[#dccaf7] bg-white px-4 py-2.5 text-sm text-[#1b1233] placeholder:text-slate-400 focus:border-[#581db5] focus:ring-2 focus:ring-[#581db5]/15 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1b1233] mb-1.5">Contact phone</label>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+1 555 000 0000"
                  className="w-full rounded-xl border border-[#dccaf7] bg-white px-4 py-2.5 text-sm text-[#1b1233] placeholder:text-slate-400 focus:border-[#581db5] focus:ring-2 focus:ring-[#581db5]/15 outline-none"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. The job */}
        <section className="rounded-2xl border border-[#dccaf7] bg-white p-5 sm:p-6 shadow-[0_8px_24px_rgba(67,15,122,0.05)]">
          <div className="flex items-start gap-3 mb-4">
            <StepNumber num={2} />
            <div>
              <h3 className="text-lg font-extrabold text-[#1b1233] leading-snug">The job</h3>
            </div>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#1b1233] mb-1.5">
                  Job role <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={jobRole}
                  onChange={(e) => setJobRole(e.target.value)}
                  placeholder="e.g. Electrician, Caregiver, Hotel cook"
                  className="w-full rounded-xl border border-[#dccaf7] bg-white px-4 py-2.5 text-sm text-[#1b1233] placeholder:text-slate-400 focus:border-[#581db5] focus:ring-2 focus:ring-[#581db5]/15 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1b1233] mb-1.5">
                  Number of openings <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  type="number"
                  min={1}
                  value={openings}
                  onChange={(e) => setOpenings(e.target.value)}
                  className="w-full rounded-xl border border-[#dccaf7] bg-white px-4 py-2.5 text-sm text-[#1b1233] focus:border-[#581db5] focus:ring-2 focus:ring-[#581db5]/15 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1b1233] mb-1.5">
                Job description <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={4}
                required
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Daily duties, working hours, days per week, who the worker reports to"
                className="w-full rounded-xl border border-[#dccaf7] bg-white px-4 py-2.5 text-sm text-[#1b1233] placeholder:text-slate-400 focus:border-[#581db5] focus:ring-2 focus:ring-[#581db5]/15 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1b1233] mb-1.5">
                Requirements <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <textarea
                rows={2}
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="Experience, certificates, languages, age limits"
                className="w-full rounded-xl border border-[#dccaf7] bg-white px-4 py-2.5 text-sm text-[#1b1233] placeholder:text-slate-400 focus:border-[#581db5] focus:ring-2 focus:ring-[#581db5]/15 outline-none"
              />
            </div>
          </div>
        </section>

        {/* 3. Where the job is */}
        <section className="rounded-2xl border border-[#dccaf7] bg-white p-5 sm:p-6 shadow-[0_8px_24px_rgba(67,15,122,0.05)]">
          <div className="flex items-start gap-3 mb-4">
            <StepNumber num={3} />
            <div>
              <h3 className="text-lg font-extrabold text-[#1b1233] leading-snug">Where the job is</h3>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#1b1233] mb-1.5">
                Country <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                list="abroadzen-country-options"
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="e.g. Germany, Canada, Romania"
                className="w-full rounded-xl border border-[#dccaf7] bg-white px-4 py-2.5 text-sm text-[#1b1233] placeholder:text-slate-400 focus:border-[#581db5] focus:ring-2 focus:ring-[#581db5]/15 outline-none"
              />
              <datalist id="abroadzen-country-options">
                {POPULAR_COUNTRIES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#1b1233] mb-1.5">District</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="State, province, or district"
                className="w-full rounded-xl border border-[#dccaf7] bg-white px-4 py-2.5 text-sm text-[#1b1233] placeholder:text-slate-400 focus:border-[#581db5] focus:ring-2 focus:ring-[#581db5]/15 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#1b1233] mb-1.5">City or town</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City or town"
                className="w-full rounded-xl border border-[#dccaf7] bg-white px-4 py-2.5 text-sm text-[#1b1233] placeholder:text-slate-400 focus:border-[#581db5] focus:ring-2 focus:ring-[#581db5]/15 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#1b1233] mb-1.5">
                Village or area <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                type="text"
                value={villageOrArea}
                onChange={(e) => setVillageOrArea(e.target.value)}
                placeholder="Neighborhood, zone, or village"
                className="w-full rounded-xl border border-[#dccaf7] bg-white px-4 py-2.5 text-sm text-[#1b1233] placeholder:text-slate-400 focus:border-[#581db5] focus:ring-2 focus:ring-[#581db5]/15 outline-none"
              />
            </div>
          </div>
        </section>

        {/* 4. Type of work */}
        <section className="rounded-2xl border border-[#dccaf7] bg-white p-5 sm:p-6 shadow-[0_8px_24px_rgba(67,15,122,0.05)]">
          <div className="flex items-start gap-3 mb-4">
            <StepNumber num={4} />
            <div>
              <h3 className="text-lg font-extrabold text-[#1b1233] leading-snug">Type of work</h3>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'Full time' as WorkType, title: 'Full time', desc: '' },
              { id: 'Part time' as WorkType, title: 'Part time', desc: '' },
              { id: 'Contract' as WorkType, title: 'Contract', desc: 'For a fixed period' },
            ].map((opt) => {
              const selected = workType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setWorkType(opt.id)}
                  className={`text-left rounded-xl border p-3.5 flex items-start gap-2.5 transition-all ${
                    selected
                      ? 'bg-[#f5f0ff] border-[#581db5] ring-1 ring-[#581db5]'
                      : 'bg-[#faf8fe] border-[#e7ddf7] hover:border-[#c8b2ef]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 border ${
                      selected
                        ? 'bg-[#00b070] border-[#00b070] text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-[#1b1233] leading-tight">{opt.title}</p>
                    {opt.desc && <p className="text-xs text-slate-500 mt-0.5">{opt.desc}</p>}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 5. Salary */}
        <section className="rounded-2xl border border-[#dccaf7] bg-white p-5 sm:p-6 shadow-[0_8px_24px_rgba(67,15,122,0.05)]">
          <div className="flex items-start gap-3 mb-4">
            <StepNumber num={5} />
            <div>
              <h3 className="text-lg font-extrabold text-[#1b1233] leading-snug">Salary</h3>
            </div>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#1b1233] mb-1.5">Currency</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full rounded-xl border border-[#dccaf7] bg-white px-4 py-2.5 text-sm text-[#1b1233] focus:border-[#581db5] focus:ring-2 focus:ring-[#581db5]/15 outline-none"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1b1233] mb-1.5">Paid per</label>
                <select
                  value={paidPer}
                  onChange={(e) => setPaidPer(e.target.value)}
                  className="w-full rounded-xl border border-[#dccaf7] bg-white px-4 py-2.5 text-sm text-[#1b1233] focus:border-[#581db5] focus:ring-2 focus:ring-[#581db5]/15 outline-none"
                >
                  {PAY_PERIODS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#1b1233] mb-1.5">Salary (lowest)</label>
                <input
                  type="number"
                  min={0}
                  value={salaryLowest}
                  onChange={(e) => setSalaryLowest(e.target.value)}
                  placeholder="e.g. 1500"
                  className="w-full rounded-xl border border-[#dccaf7] bg-white px-4 py-2.5 text-sm text-[#1b1233] placeholder:text-slate-400 focus:border-[#581db5] focus:ring-2 focus:ring-[#581db5]/15 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1b1233] mb-1.5">
                  Salary (highest) <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  type="number"
                  min={0}
                  value={salaryHighest}
                  onChange={(e) => setSalaryHighest(e.target.value)}
                  placeholder="e.g. 2200"
                  className="w-full rounded-xl border border-[#dccaf7] bg-white px-4 py-2.5 text-sm text-[#1b1233] placeholder:text-slate-400 focus:border-[#581db5] focus:ring-2 focus:ring-[#581db5]/15 outline-none"
                />
                <p className="text-[11px] text-slate-500 mt-1">Leave empty for a fixed salary.</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1b1233] mb-1.5">
                Salary details <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <textarea
                rows={2}
                value={salaryDetails}
                onChange={(e) => setSalaryDetails(e.target.value)}
                placeholder="Pay day, overtime rate, deductions, raises"
                className="w-full rounded-xl border border-[#dccaf7] bg-white px-4 py-2.5 text-sm text-[#1b1233] placeholder:text-slate-400 focus:border-[#581db5] focus:ring-2 focus:ring-[#581db5]/15 outline-none"
              />
            </div>
          </div>
        </section>

        {/* 6. Additional benefits */}
        <section className="rounded-2xl border border-[#dccaf7] bg-white p-5 sm:p-6 shadow-[0_8px_24px_rgba(67,15,122,0.05)]">
          <div className="flex items-start gap-3 mb-4">
            <StepNumber num={6} />
            <div>
              <h3 className="text-lg font-extrabold text-[#1b1233] leading-snug">Additional benefits</h3>
              <p className="text-xs text-slate-500 mt-0.5">Tick everything the worker receives.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
            {BENEFIT_OPTIONS.map((opt) => {
              const checked = Boolean(selectedBenefits[opt.key]);
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => toggleBenefit(opt.key)}
                  className={`text-left rounded-xl border px-3.5 py-2.5 flex items-center gap-2.5 transition-all ${
                    checked
                      ? 'bg-[#f5f0ff] border-[#581db5] ring-1 ring-[#581db5]'
                      : 'bg-[#faf8fe] border-[#e7ddf7] hover:border-[#c8b2ef]'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border ${
                      checked
                        ? 'bg-[#00b070] border-[#00b070] text-white'
                        : 'bg-white border-slate-400'
                    }`}
                  >
                    {checked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </span>
                  <span className="text-sm font-semibold text-[#1b1233]">{opt.label}</span>
                </button>
              );
            })}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1b1233] mb-1.5">
              Other benefits <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              rows={2}
              value={otherBenefits}
              onChange={(e) => setOtherBenefits(e.target.value)}
              placeholder="Uniform, tools, training, family visa"
              className="w-full rounded-xl border border-[#dccaf7] bg-white px-4 py-2.5 text-sm text-[#1b1233] placeholder:text-slate-400 focus:border-[#581db5] focus:ring-2 focus:ring-[#581db5]/15 outline-none"
            />
          </div>
        </section>

        {/* 7. Who you are hiring */}
        <section className="rounded-2xl border border-[#dccaf7] bg-white p-5 sm:p-6 shadow-[0_8px_24px_rgba(67,15,122,0.05)]">
          <div className="flex items-start gap-3 mb-4">
            <StepNumber num={7} />
            <div>
              <h3 className="text-lg font-extrabold text-[#1b1233] leading-snug">Who you are hiring</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Choose where applicants can come from, then describe the hiring procedure for each.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'local' as HiringScope, title: 'Locally only', desc: 'People already in the country' },
              { id: 'overseas' as HiringScope, title: 'From overseas', desc: 'People travelling from abroad' },
              { id: 'both' as HiringScope, title: 'Both', desc: 'Local and overseas applicants' },
            ].map((opt) => {
              const selected = hiringScope === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setHiringScope(opt.id)}
                  className={`text-left rounded-xl border p-3.5 flex items-start gap-2.5 transition-all ${
                    selected
                      ? 'bg-[#f5f0ff] border-[#581db5] ring-1 ring-[#581db5]'
                      : 'bg-[#faf8fe] border-[#e7ddf7] hover:border-[#c8b2ef]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 border ${
                      selected
                        ? 'bg-[#00b070] border-[#00b070] text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-[#1b1233] leading-tight">{opt.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{opt.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {(hiringScope === 'local' || hiringScope === 'both') &&
            renderStepBuilder(
              'Hiring procedure for local applicants',
              'List the steps in order, from applying to the first day.',
              localSteps,
              setLocalSteps,
              'Add local step',
              'local'
            )}

          {(hiringScope === 'overseas' || hiringScope === 'both') && (
            <>
              {renderStepBuilder(
                'Hiring procedure for overseas applicants',
                'List the steps in order, from applying to visa approval and arrival.',
                overseasSteps,
                setOverseasSteps,
                'Add overseas step',
                'overseas'
              )}

              {/* Overseas Visa & Work Permit Costs */}
              <div className="pt-5 mt-5 border-t border-[#ede9f6]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <div>
                    <h4 className="text-base font-extrabold text-[#1b1233] flex items-center gap-2">
                      <Globe className="w-4 h-4 text-[#581db5]" />
                      Visa & work permit costs for overseas hires
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Show who pays for each government, visa, medical, or travel cost.
                    </p>
                  </div>
                  <div className="text-xs font-extrabold text-[#430f7a] bg-[#f5f0ff] border border-[#dccaf7] rounded-xl px-3 py-1.5">
                    Total: {currency} {costTotals.total.toLocaleString()}
                  </div>
                </div>

                <div className="space-y-2.5">
                  {overseasCosts.map((cost) => (
                    <div
                      key={cost.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center rounded-xl border border-[#e5daf8] bg-[#faf8fe] p-3"
                    >
                      <input
                        type="text"
                        value={cost.label}
                        onChange={(e) =>
                          setOverseasCosts((prev) =>
                            prev.map((c) => (c.id === cost.id ? { ...c, label: e.target.value } : c))
                          )
                        }
                        placeholder="e.g. Work permit fee, Visa fee, Flight"
                        className="sm:col-span-5 rounded-xl border border-[#dccaf7] bg-white px-3 py-2 text-sm text-[#1b1233] placeholder:text-slate-400 focus:border-[#581db5] outline-none"
                      />
                      <div className="sm:col-span-3 relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                          {currency}
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={cost.amount}
                          onChange={(e) =>
                            setOverseasCosts((prev) =>
                              prev.map((c) => (c.id === cost.id ? { ...c, amount: e.target.value } : c))
                            )
                          }
                          placeholder="0"
                          className="w-full rounded-xl border border-[#dccaf7] bg-white pl-12 pr-3 py-2 text-sm text-[#1b1233] focus:border-[#581db5] outline-none"
                        />
                      </div>
                      <select
                        value={cost.paidBy}
                        onChange={(e) =>
                          setOverseasCosts((prev) =>
                            prev.map((c) =>
                              c.id === cost.id ? { ...c, paidBy: e.target.value as PaidBy } : c
                            )
                          )
                        }
                        className="sm:col-span-3 rounded-xl border border-[#dccaf7] bg-white px-3 py-2 text-sm text-[#1b1233] focus:border-[#581db5] outline-none"
                      >
                        <option value="Employer">Paid by Employer</option>
                        <option value="Worker">Paid by Worker</option>
                        <option value="Shared">Shared</option>
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          setOverseasCosts((prev) => prev.filter((c) => c.id !== cost.id))
                        }
                        className="sm:col-span-1 p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-white justify-self-end"
                        title="Remove cost"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setOverseasCosts((prev) => [...prev, makeCostItem()])}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-[#dccaf7] bg-white px-4 py-2 text-xs font-extrabold text-[#430f7a] hover:bg-[#f5f0ff] transition-colors shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add cost item
                </button>
              </div>
            </>
          )}
        </section>

        {/* Bottom Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="rounded-xl border border-[#dccaf7] bg-white hover:bg-[#f5f0ff] text-slate-700 text-sm font-bold px-4 py-2.5 transition-colors"
              >
                Cancel
              </button>
            )}
            <button
              type="button"
              onClick={handleSaveDraft}
              className="inline-flex items-center gap-2 rounded-xl border border-[#dccaf7] bg-white hover:bg-[#f5f0ff] text-[#430f7a] text-sm font-extrabold px-4 py-2.5 transition-colors"
            >
              <Save className="w-4 h-4" />
              Save as Draft
            </button>
          </div>

          <button
            type="submit"
            disabled={isPublishing}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:from-[#4f118c] hover:via-[#6c22c3] hover:to-[#892dd8] text-white text-sm font-extrabold px-6 py-3 shadow-md shadow-purple-950/25 disabled:opacity-60 transition-all"
          >
            {isPublishing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Publishing...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Post job offer
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default WorkPermitOrderForm;
