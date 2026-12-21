import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  Bookmark,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  FileCheck2,
  Lock,
  MessageSquare,
  Plane,
  Plus,
  RefreshCw,
  Scale,
  ShieldCheck,
  Unlock,
  X,
} from "lucide-react";

interface ConsultationsProps {
  activeTab: string;
  setActiveTab?: (tab: string) => void;
}

interface SeekerCaseItem {
  id: number;
  provider_name?: string;
  provider_category?: string;
  visa_category?: string;
  case_status?: string;
  requirement_title?: string | null;
  requirement_status?: string | null;
  done_milestones?: number;
  total_milestones?: number;
  created_at?: string;
}

interface RequirementRecord {
  id: number;
  title: string;
  instructions: string;
  required_items: string[];
  estimated_timeline: string;
  status: string;
  user_note?: string | null;
  submitted_at?: string | null;
  user_responded_at?: string | null;
}

interface WorkflowMilestone {
  id: number;
  step_order: number;
  name: string;
  description?: string;
  owner: string;
  status: string;
  completed_date?: string | null;
  note?: string | null;
}

interface CostItem {
  id: number;
  name: string;
  payee: string;
  amount: number;
  cost_type: string;
  note?: string;
}

interface PaymentItem {
  id: number;
  name: string;
  trigger_condition: string;
  amount: number;
  due_date: string;
  status: string;
}

interface DocumentItem {
  id: number;
  name: string;
  requested_by_date: string;
  availability: string;
  user_comment?: string | null;
  provider_comment?: string | null;
  status: string;
  file_name?: string | null;
  file_url?: string | null;
  file_size?: number | null;
  mime_type?: string | null;
  decision_comment?: string | null;
}

interface ConsentRecord {
  applicant_accepted: boolean;
  applicant_accepted_at?: string | null;
  provider_accepted: boolean;
  provider_accepted_at?: string | null;
  agreement_version: string;
}

interface DisputeComment {
  id: number;
  author_role: string;
  comment_text: string;
  created_at: string;
}

interface DisputeItem {
  id: number;
  dispute_code: string;
  category: string;
  subject: string;
  detail: string;
  status: string;
  raised_by: string;
  raised_at: string;
  comments: DisputeComment[];
}

interface ActivityLogItem {
  id: number;
  actor_role: string;
  action_text: string;
  created_at: string;
}

interface SeekerWorkspaceBundle {
  booking: SeekerCaseItem & { seeker_name?: string; seeker_email?: string; details?: string };
  case_status: string;
  requirements: RequirementRecord | null;
  workflow: WorkflowMilestone[];
  costs: CostItem[];
  payments: PaymentItem[];
  documents: DocumentItem[];
  consent: ConsentRecord | null;
  disputes: DisputeItem[];
  activity: ActivityLogItem[];
}

const CARD_CLS =
  "bg-white/95 backdrop-blur-sm rounded-[24px] border border-[#dccaf7]/70 p-6 sm:p-7 shadow-[0_16px_40px_-18px_rgba(67,15,122,0.12)] animate-fade-up";
const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:from-[#4f118c] hover:to-[#892dd8] text-white px-5 py-2.5 rounded-full text-xs font-extrabold shadow-[0_8px_22px_-6px_rgba(88,29,181,0.5)] hover:-translate-y-0.5 transition-all cursor-pointer";

const VISA_SERVICE_TERMS_12 = [
  "1. Scope of Engagement: Services are strictly limited to the visa route, eligibility evaluation, documentation audit, and application preparation agreed in this case workspace.",
  "2. Government Authority Discretion: Approval, refusal, interview waivers, and processing timelines remain the sole prerogative of the destination embassy, consulate, or immigration ministry.",
  "3. Fee Transparency & Pay Separation: Consultation sessions are billed on a Pay & Use basis; ongoing service filing fees and third-party/government charges must be listed item-by-item in Cost & Milestones.",
  "4. Milestone Settlement Integrity: Scheduled service fee installments are released or marked settled only upon completion of the defined milestone trigger.",
  "5. Document Authenticity: Both the applicant and the service provider warrant that all records uploaded to the Documents Vault are genuine, unaltered, and verifiable.",
  "6. Provider Review & Refusal Accountability: Every document verification decision (Approved, Review required, or Refused) requires a clear written reason stored in the permanent case record.",
  "7. Privacy & DPDP Compliance: Sensitive passport, financial, and personal records are processed solely for visa filing purposes in accordance with applicable data protection laws.",
  "8. Turnaround & Availability: Applicants agree to share requested files by the stated target dates; delays in applicant uploads extend downstream filing timelines proportionally.",
  "9. Clear Communication Record: Material scope updates, notes, and clarifications should be logged in this workspace so both parties share an auditable single source of truth.",
  "10. Dispute Resolution Window: Any discrepancy regarding deliverables, cost items, or milestone quality must be raised under the Disputes tab with supporting details within the service window.",
  "11. Refund Responsibility: Refund eligibility for unmet provider milestones follows the mutually agreed written milestone terms and Published Refund Policy.",
  "12. Independent Practitioner Relationship: AbroadZen / Logiqall Technologies provides technology infrastructure only; the consulting firm or licensed practitioner remains independently responsible for professional immigration advice.",
];

const fmtINR = (val: number) =>
  `₹${(Number(val) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const fmtTimestamp = (iso?: string | null) => {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return String(iso);
  }
};

function caseStatusBadge(status?: string) {
  switch (status) {
    case "in_progress":
      return {
        label: "Approved & In Progress",
        cls: "bg-[#e2f7ee] text-[#008f5a] border-[#00b070]/30",
        Icon: Unlock,
      };
    case "awaiting_user_approval":
      return {
        label: "Action Needed: Review & Approve Requirements",
        cls: "bg-[#f3ebfd] text-[#581db5] border-[#581db5]/40",
        Icon: AlertCircle,
      };
    case "changes_requested":
      return {
        label: "Changes Requested (Waiting for Provider)",
        cls: "bg-rose-50 text-rose-700 border-rose-200",
        Icon: AlertTriangle,
      };
    default:
      return {
        label: "Waiting for Provider Requirements",
        cls: "bg-amber-50 text-amber-800 border-amber-200",
        Icon: Clock,
      };
  }
}

export const Consultations: React.FC<ConsultationsProps> = ({ activeTab, setActiveTab }) => {
  const [cases, setCases] = useState<SeekerCaseItem[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [bundle, setBundle] = useState<SeekerWorkspaceBundle | null>(null);
  const [loadingList, setLoadingList] = useState(false);
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);
  const [subTab, setSubTab] = useState<"requirements" | "workflow" | "costs" | "documents" | "terms" | "disputes">("requirements");
  const [actionNote, setActionNote] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(null);
  const [docEdits, setDocEdits] = useState<Record<number, { availability: string; user_comment: string; file_name: string }>>({});
  const [consentChecked, setConsentChecked] = useState(false);
  const [showRaiseDispute, setShowRaiseDispute] = useState(false);
  const [newDispute, setNewDispute] = useState({ category: "Milestone Delivery", subject: "", detail: "" });
  const [commentDrafts, setCommentDrafts] = useState<Record<number, string>>({});

  const showToast = useCallback((type: "ok" | "err", msg: string) => {
    setFeedback({ type, msg });
    window.setTimeout(() => setFeedback(null), 4500);
  }, []);

  const loadWorkspace = useCallback(async (bookingId: number) => {
    setLoadingWorkspace(true);
    try {
      const res = await fetch(`/api/seeker/cases/${bookingId}/workspace`, { credentials: "include" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to load case workspace");
      setBundle(data);
      setConsentChecked(Boolean(data.consent?.applicant_accepted));
      const drafts: Record<number, { availability: string; user_comment: string; file_name: string }> = {};
      for (const d of data.documents || []) {
        drafts[d.id] = {
          availability: d.availability || "Not available",
          user_comment: d.user_comment || "",
          file_name: d.file_name || "",
        };
      }
      setDocEdits(drafts);
    } catch (err: any) {
      showToast("err", err?.message || "Failed to load workspace details.");
    } finally {
      setLoadingWorkspace(false);
    }
  }, [showToast]);

  const loadCases = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await fetch("/api/seeker/cases", { credentials: "include" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to fetch cases");
      const list: SeekerCaseItem[] = data.cases || [];
      setCases(list);
      const urlBidRaw = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("bookingId") : null;
      const urlBid = urlBidRaw ? parseInt(urlBidRaw, 10) : null;
      const storedIdRaw = typeof window !== "undefined" ? window.localStorage.getItem("az_selected_seeker_booking_id") : null;
      const storedId = storedIdRaw ? parseInt(storedIdRaw, 10) : null;
      const preferred =
        (urlBid && list.some((c) => c.id === urlBid) ? urlBid : null) ||
        (storedId && list.some((c) => c.id === storedId) ? storedId : null) ||
        list.find((c) => c.case_status === "awaiting_user_approval")?.id ||
        list[0]?.id ||
        null;
      if (preferred) {
        setSelectedId(preferred);
        await loadWorkspace(preferred);
      } else {
        setSelectedId(null);
        setBundle(null);
      }
    } catch {
      setCases([]);
    } finally {
      setLoadingList(false);
    }
  }, [loadWorkspace]);

  useEffect(() => {
    if (activeTab === "consultations") {
      loadCases();
    }
  }, [activeTab, loadCases]);

  useEffect(() => {
    const handler = (e: any) => {
      const bookingId = Number(e?.detail?.bookingId || 0);
      if (bookingId > 0) {
        setSelectedId(bookingId);
        loadWorkspace(bookingId);
      }
    };
    window.addEventListener("az-open-seeker-booking", handler);
    return () => window.removeEventListener("az-open-seeker-booking", handler);
  }, [loadWorkspace]);

  const handleApprove = async () => {
    if (!selectedId) return;
    setBusy("approve");
    try {
      const res = await fetch(`/api/seeker/cases/${selectedId}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ user_note: actionNote.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Approval failed");
      setActionNote("");
      await loadCases();
      await loadWorkspace(selectedId);
      showToast("ok", "Requirements approved! Service provider workflow is now unlocked.");
    } catch (err: any) {
      showToast("err", err?.message || "Failed to approve requirements.");
    } finally {
      setBusy(null);
    }
  };

  const handleRequestChanges = async () => {
    if (!selectedId) return;
    if (!actionNote.trim()) {
      showToast("err", "Please describe the requested changes before submitting.");
      return;
    }
    setBusy("changes");
    try {
      const res = await fetch(`/api/seeker/cases/${selectedId}/request-changes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ user_note: actionNote.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to send change request");
      setActionNote("");
      await loadCases();
      await loadWorkspace(selectedId);
      showToast("ok", "Change request sent to provider. Process remains locked until resolved.");
    } catch (err: any) {
      showToast("err", err?.message || "Failed to request changes.");
    } finally {
      setBusy(null);
    }
  };

  const handleUploadDocFile = async (docId: number, file: File) => {
    if (!selectedId) return;
    setBusy(`upload-${docId}`);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`/api/cases/${selectedId}/documents/${docId}/upload`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "File upload failed");
      await loadWorkspace(selectedId);
      showToast("ok", `Uploaded "${file.name}" and notified your provider.`);
    } catch (err: any) {
      showToast("err", err?.message || "Could not upload file.");
    } finally {
      setBusy(null);
    }
  };

  const handleSaveDoc = async (docId: number) => {
    if (!selectedId) return;
    const draft = docEdits[docId];
    if (!draft) return;
    setBusy(`doc-${docId}`);
    try {
      const res = await fetch(`/api/seeker/cases/${selectedId}/documents/${docId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(draft),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to save document");
      await loadWorkspace(selectedId);
      showToast("ok", "Document update saved and shared with provider.");
    } catch (err: any) {
      showToast("err", err?.message || "Could not update document.");
    } finally {
      setBusy(null);
    }
  };

  const handleRecordConsent = async () => {
    if (!selectedId) return;
    setBusy("consent");
    try {
      const res = await fetch(`/api/seeker/cases/${selectedId}/consent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ accepted: consentChecked, agreement_version: "1.0" }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to save consent");
      await loadWorkspace(selectedId);
      showToast("ok", consentChecked ? "Your terms consent is recorded." : "Consent withdrawn.");
    } catch (err: any) {
      showToast("err", err?.message || "Failed to save consent.");
    } finally {
      setBusy(null);
    }
  };

  const handleRaiseDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setBusy("dispute");
    try {
      const res = await fetch(`/api/seeker/cases/${selectedId}/disputes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(newDispute),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to raise dispute");
      setShowRaiseDispute(false);
      setNewDispute({ category: "Milestone Delivery", subject: "", detail: "" });
      await loadWorkspace(selectedId);
      showToast("ok", `Dispute ${data.dispute?.dispute_code || ""} submitted.`);
    } catch (err: any) {
      showToast("err", err?.message || "Failed to raise dispute.");
    } finally {
      setBusy(null);
    }
  };

  const handlePostComment = async (disputeId: number) => {
    if (!selectedId) return;
    const text = (commentDrafts[disputeId] || "").trim();
    if (!text) return;
    setBusy(`comment-${disputeId}`);
    try {
      const res = await fetch(`/api/seeker/cases/${selectedId}/disputes/${disputeId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ comment_text: text }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Comment failed");
      setCommentDrafts((prev) => ({ ...prev, [disputeId]: "" }));
      await loadWorkspace(selectedId);
      showToast("ok", "Comment added.");
    } catch (err: any) {
      showToast("err", err?.message || "Failed to add comment.");
    } finally {
      setBusy(null);
    }
  };

  const savedExperts = useMemo(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem("saved_experts") || localStorage.getItem("favourite_experts") || "[]";
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [activeTab]);

  if (activeTab === "consultations") {
    const statusMeta = caseStatusBadge(bundle?.case_status);
    const pendingApproval = bundle?.case_status === "awaiting_user_approval";

    return (
      <div className="space-y-5 animate-fade-up">
        {feedback && (
          <div
            className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl border shadow-xl text-xs font-bold ${
              feedback.type === "ok"
                ? "bg-white border-[#00b070]/40 text-[#008f5a]"
                : "bg-white border-rose-200 text-rose-700"
            }`}
          >
            {feedback.type === "ok" ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{feedback.msg}</span>
          </div>
        )}

        <div className={CARD_CLS}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold text-[#1b1233] tracking-tight">
                My Consultations &amp; Active Case Workspaces
              </h3>
              <p className="text-xs text-[#675f80] mt-0.5">
                Review service provider requirements, approve execution milestones, upload requested documents, and track costs.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={loadCases}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#dccaf7] bg-white hover:bg-[#f7f2fe] text-xs font-bold text-[#430f7a] cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingList ? "animate-spin" : ""}`} />
                Refresh
              </button>
              <a href="/find-experts" className={BTN_PRIMARY}>
                <span>Book New 1-on-1</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {!loadingList && cases.length === 0 ? (
            <div className="mt-6 text-center p-8 rounded-2xl border border-dashed border-[#dccaf7] bg-[#faf8fd] space-y-3">
              <Calendar className="w-9 h-9 text-[#581db5] mx-auto" />
              <h4 className="text-sm font-extrabold text-[#1b1233]">No Active Bookings Yet</h4>
              <p className="text-xs text-[#675f80] max-w-md mx-auto">
                Once you book an immigration consultant or a service provider starts a case for you, it will appear here for requirement approval and milestone tracking.
              </p>
            </div>
          ) : (
            <div className="mt-5 flex flex-wrap gap-2.5">
              {cases.map((c) => {
                const selected = c.id === selectedId;
                const badge = caseStatusBadge(c.case_status);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(c.id);
                      if (typeof window !== "undefined") {
                        window.localStorage.setItem("az_selected_seeker_booking_id", String(c.id));
                      }
                      loadWorkspace(c.id);
                    }}
                    className={`text-left px-4 py-3 rounded-2xl border transition-all cursor-pointer min-w-[220px] ${
                      selected
                        ? "border-[#581db5] bg-[#f7f2fe] shadow-sm"
                        : "border-[#e7ddf8] bg-[#faf8fd] hover:border-[#dccaf7]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#1b1233] truncate">
                        Case #{c.id} · {c.provider_name || "Provider"}
                      </span>
                      {c.case_status === "awaiting_user_approval" && (
                        <span className="w-2 h-2 rounded-full bg-[#581db5] animate-pulse shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] font-semibold text-[#675f80] mt-0.5 truncate">
                      {c.visa_category || "Visa Consultation"}
                    </p>
                    <span className={`inline-flex items-center gap-1 mt-1.5 text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Case Workspace */}
        {loadingWorkspace && !bundle && (
          <div className={`${CARD_CLS} text-center text-xs font-bold text-[#675f80]`}>
            Loading case details...
          </div>
        )}

        {bundle && (
          <div className={CARD_CLS}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#f3ebfd]">
              <div>
                <h4 className="text-base font-extrabold text-[#1b1233]">
                  Case #{bundle.booking.id} — {bundle.booking.provider_name}
                </h4>
                <p className="text-xs text-[#675f80]">{bundle.booking.visa_category || "Visa Services"}</p>
              </div>
              <span className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold px-3 py-1 rounded-full border ${statusMeta.cls}`}>
                <statusMeta.Icon className="w-3.5 h-3.5" />
                {statusMeta.label}
              </span>
            </div>

            {/* Sub-tabs */}
            <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-2">
              {[
                { id: "requirements", label: "Requirements & Approval" },
                { id: "workflow", label: `Workflow (${bundle.workflow.length})` },
                { id: "costs", label: `Costs & Payments (${bundle.costs.length + bundle.payments.length})` },
                { id: "documents", label: `Documents (${bundle.documents.length})` },
                { id: "terms", label: "Terms & Consent" },
                { id: "disputes", label: `Disputes & Log (${bundle.disputes.length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSubTab(t.id as any)}
                  className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                    subTab === t.id
                      ? "bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white shadow-sm"
                      : "bg-[#faf8fd] border border-[#e7ddf8] text-[#675f80] hover:text-[#430f7a]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* REQUIREMENT APPROVAL PANEL */}
            {subTab === "requirements" && (
              <div className="mt-5 space-y-4">
                {!bundle.requirements ? (
                  <div className="rounded-2xl bg-[#faf8fd] border border-[#e7ddf8] p-6 text-center space-y-2">
                    <Clock className="w-8 h-8 text-amber-600 mx-auto" />
                    <h5 className="text-sm font-extrabold text-[#1b1233]">Waiting for Provider Requirements</h5>
                    <p className="text-xs text-[#675f80] max-w-md mx-auto">
                      Your service provider will submit the case checklist, instructions, and estimated timeline here for your approval before the process begins.
                    </p>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#dccaf7] bg-[#faf8fd] p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#581db5]">
                          Submitted Case Requirements
                        </p>
                        <h5 className="text-base font-extrabold text-[#1b1233] mt-0.5">
                          {bundle.requirements.title}
                        </h5>
                      </div>
                      {bundle.requirements.estimated_timeline && (
                        <span className="px-3 py-1 rounded-full bg-white border border-[#dccaf7] text-xs font-bold text-[#430f7a]">
                          Est. Timeline: {bundle.requirements.estimated_timeline}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-[#433a5e] leading-relaxed bg-white p-3.5 rounded-xl border border-[#e7ddf8]">
                      {bundle.requirements.instructions}
                    </p>

                    <div className="space-y-2">
                      <p className="text-xs font-extrabold text-[#1b1233]">Required Items &amp; Deliverables:</p>
                      <ul className="space-y-1.5">
                        {(bundle.requirements.required_items || []).map((item, idx) => (
                          <li key={idx} className="flex items-center gap-2 text-xs text-[#1b1233] bg-white px-3 py-2 rounded-xl border border-[#e7ddf8]">
                            <span className="w-5 h-5 rounded-md bg-[#f3ebfd] text-[#581db5] text-[10px] font-extrabold flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {pendingApproval && (
                      <div className="pt-3 border-t border-[#dccaf7] space-y-3">
                        <label className="block text-xs font-bold text-[#1b1233]">
                          Response Note (Optional for approval, required when requesting changes):
                        </label>
                        <textarea
                          rows={2}
                          value={actionNote}
                          onChange={(e) => setActionNote(e.target.value)}
                          placeholder="Add confirmation notes or specify any edits needed before approving..."
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-white text-xs outline-none focus:border-[#581db5]"
                        />
                        <div className="flex flex-wrap items-center justify-end gap-2.5">
                          <button
                            type="button"
                            disabled={busy === "changes" || busy === "approve"}
                            onClick={handleRequestChanges}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
                          >
                            <AlertTriangle className="w-3.5 h-3.5" />
                            {busy === "changes" ? "Sending..." : "Request Changes"}
                          </button>
                          <button
                            type="button"
                            disabled={busy === "approve" || busy === "changes"}
                            onClick={handleApprove}
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#00b070] hover:bg-[#009960] text-white text-xs font-extrabold shadow-md cursor-pointer"
                          >
                            <Check className="w-4 h-4" />
                            {busy === "approve" ? "Approving..." : "Approve & Start Process"}
                          </button>
                        </div>
                      </div>
                    )}

                    {bundle.case_status === "in_progress" && (
                      <div className="rounded-xl bg-[#e2f7ee] border border-[#00b070]/30 p-3 text-xs font-bold text-[#008f5a] flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>
                          You approved these requirements on {fmtTimestamp(bundle.requirements.user_responded_at)}. Case workflow is active.
                        </span>
                      </div>
                    )}

                    {bundle.case_status === "changes_requested" && (
                      <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                        <span className="font-extrabold">Changes Requested:</span> "{bundle.requirements.user_note}". Waiting for provider to resubmit.
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* WORKFLOW */}
            {subTab === "workflow" && (
              <div className="mt-5 space-y-3">
                {bundle.workflow.length === 0 ? (
                  <div className="text-center py-8 text-xs text-[#675f80] border border-dashed border-[#dccaf7] rounded-2xl">
                    {bundle.case_status === "in_progress"
                      ? "No milestones created yet by your provider."
                      : "Workflow milestones will unlock once you approve the provider's submitted requirements."}
                  </div>
                ) : (
                  bundle.workflow.map((m) => (
                    <div key={m.id} className="rounded-2xl border border-[#e7ddf8] bg-[#faf8fd] p-4 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className={`w-7 h-7 rounded-xl text-xs font-extrabold flex items-center justify-center shrink-0 ${m.status === "done" ? "bg-[#e2f7ee] text-[#008f5a]" : "bg-[#f3ebfd] text-[#581db5]"}`}>
                          {m.step_order}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-extrabold text-[#1b1233]">{m.name}</span>
                            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${m.status === "done" ? "bg-[#e2f7ee] text-[#008f5a]" : "bg-amber-50 text-amber-800"}`}>
                              {m.status === "done" ? "Done" : "Pending"}
                            </span>
                          </div>
                          {m.description && <p className="text-xs text-[#675f80] mt-0.5">{m.description}</p>}
                          {m.note && <p className="text-xs text-[#430f7a] mt-1">Note: {m.note}</p>}
                        </div>
                      </div>
                      {m.completed_date && (
                        <span className="text-[11px] font-bold text-[#008f5a] shrink-0">{m.completed_date}</span>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* COSTS & PAYMENTS */}
            {subTab === "costs" && (
              <div className="mt-5 space-y-5">
                <div className="space-y-2">
                  <h5 className="text-sm font-extrabold text-[#1b1233]">Itemized Cost Breakdown</h5>
                  {bundle.costs.length === 0 ? (
                    <div className="text-center py-6 text-xs text-[#675f80] border border-dashed border-[#dccaf7] rounded-2xl">
                      No cost items added yet.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-[#dccaf7] text-[10px] uppercase text-[#675f80]">
                            <th className="py-2 px-3">Component</th>
                            <th className="py-2 px-3">Payee</th>
                            <th className="py-2 px-3">Type</th>
                            <th className="py-2 px-3">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#f3ebfd]">
                          {bundle.costs.map((c) => (
                            <tr key={c.id}>
                              <td className="py-2.5 px-3 font-bold text-[#1b1233]">{c.name}</td>
                              <td className="py-2.5 px-3 text-[#675f80]">{c.payee}</td>
                              <td className="py-2.5 px-3">{c.cost_type}</td>
                              <td className="py-2.5 px-3 font-extrabold text-[#1b1233]">{fmtINR(c.amount)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <h5 className="text-sm font-extrabold text-[#1b1233]">Payment Schedule</h5>
                  {bundle.payments.length === 0 ? (
                    <div className="text-center py-6 text-xs text-[#675f80] border border-dashed border-[#dccaf7] rounded-2xl">
                      No payment milestones scheduled yet.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-[#dccaf7] text-[10px] uppercase text-[#675f80]">
                            <th className="py-2 px-3">Milestone</th>
                            <th className="py-2 px-3">Trigger</th>
                            <th className="py-2 px-3">Amount</th>
                            <th className="py-2 px-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#f3ebfd]">
                          {bundle.payments.map((p) => (
                            <tr key={p.id}>
                              <td className="py-2.5 px-3 font-bold text-[#1b1233]">{p.name}</td>
                              <td className="py-2.5 px-3 text-[#675f80]">{p.trigger_condition}</td>
                              <td className="py-2.5 px-3 font-extrabold text-[#1b1233]">{fmtINR(p.amount)}</td>
                              <td className="py-2.5 px-3">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${p.status === "Paid" ? "bg-[#e2f7ee] text-[#008f5a]" : "bg-amber-50 text-amber-800"}`}>
                                  {p.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* DOCUMENTS VAULT */}
            {subTab === "documents" && (
              <div className="mt-5 space-y-3">
                {bundle.documents.length === 0 ? (
                  <div className="text-center py-8 text-xs text-[#675f80] border border-dashed border-[#dccaf7] rounded-2xl">
                    No documents requested by your service provider yet.
                  </div>
                ) : (
                  bundle.documents.map((d) => {
                    const draft = docEdits[d.id] || {
                      availability: d.availability || "Not available",
                      user_comment: d.user_comment || "",
                      file_name: d.file_name || "",
                    };
                    return (
                      <div key={d.id} className="rounded-2xl border border-[#e7ddf8] bg-[#faf8fd] p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <FileCheck2 className="w-4 h-4 text-[#581db5]" />
                            <span className="text-sm font-extrabold text-[#1b1233]">{d.name}</span>
                            <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#dccaf7] text-[10px] font-extrabold text-[#581db5]">
                              {d.status}
                            </span>
                          </div>
                          <span className="text-[11px] font-semibold text-[#675f80]">Due: {d.requested_by_date || "Flexible"}</span>
                        </div>
                        {d.provider_comment && (
                          <p className="text-xs text-[#433a5e] bg-white px-3 py-2 rounded-xl border border-[#e7ddf8]">
                            <span className="font-bold text-[#581db5]">Provider note:</span> {d.provider_comment}
                          </p>
                        )}
                        {d.decision_comment && (
                          <p className="text-xs text-[#008f5a] bg-[#e2f7ee] px-3 py-2 rounded-xl">
                            <span className="font-bold">Provider decision:</span> {d.decision_comment}
                          </p>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                          <select
                            value={draft.availability}
                            onChange={(e) =>
                              setDocEdits((prev) => ({
                                ...prev,
                                [d.id]: { ...draft, availability: e.target.value },
                              }))
                            }
                            className="px-3 py-2 rounded-xl border border-[#dccaf7] bg-white text-xs font-semibold outline-none"
                          >
                            <option value="Not available">Not available</option>
                            <option value="Partially available">Partially available</option>
                            <option value="Available">Available</option>
                          </select>
                          <input
                            type="text"
                            value={draft.file_name}
                            onChange={(e) =>
                              setDocEdits((prev) => ({
                                ...prev,
                                [d.id]: { ...draft, file_name: e.target.value },
                              }))
                            }
                            placeholder="Filename / Vault reference"
                            className="px-3 py-2 rounded-xl border border-[#dccaf7] bg-white text-xs outline-none"
                          />
                          <input
                            type="text"
                            value={draft.user_comment}
                            onChange={(e) =>
                              setDocEdits((prev) => ({
                                ...prev,
                                [d.id]: { ...draft, user_comment: e.target.value },
                              }))
                            }
                            placeholder="Add note for provider"
                            className="px-3 py-2 rounded-xl border border-[#dccaf7] bg-white text-xs outline-none"
                          />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#dccaf7] bg-[#f7f2fe] hover:bg-[#eee3fc] text-xs font-bold text-[#430f7a] cursor-pointer">
                              {busy === `upload-${d.id}` ? "Uploading..." : "Upload File (PDF/JPG/DOC)"}
                              <input
                                type="file"
                                accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx"
                                className="hidden"
                                disabled={busy === `upload-${d.id}`}
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) handleUploadDocFile(d.id, f);
                                  e.currentTarget.value = "";
                                }}
                              />
                            </label>
                            {d.file_url && (
                              <a
                                href={`/api/cases/${selectedId}/documents/${d.id}/file`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#00b070]/40 text-[#008f5a] text-xs font-bold hover:bg-[#e2f7ee]"
                              >
                                Open {d.file_name || "File"}
                              </a>
                            )}
                          </div>
                          <button
                            type="button"
                            disabled={busy === `doc-${d.id}`}
                            onClick={() => handleSaveDoc(d.id)}
                            className="px-4 py-1.5 rounded-full bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white text-xs font-bold cursor-pointer"
                          >
                            {busy === `doc-${d.id}` ? "Saving..." : "Save Document Update"}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* TERMS & CONSENT */}
            {subTab === "terms" && (
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl bg-[#faf8fd] border border-[#e7ddf8] p-4 space-y-2 max-h-64 overflow-y-auto text-xs text-[#433a5e] leading-relaxed">
                  {VISA_SERVICE_TERMS_12.map((clause, i) => (
                    <p key={i}>{clause}</p>
                  ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-[#dccaf7] bg-white p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#1b1233]">Your Consent (Applicant)</span>
                      {bundle.consent?.applicant_accepted && (
                        <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#e2f7ee] text-[#008f5a]">
                          Accepted {fmtTimestamp(bundle.consent.applicant_accepted_at)}
                        </span>
                      )}
                    </div>
                    <label className="flex items-start gap-2.5 text-xs text-[#433a5e] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={consentChecked}
                        onChange={(e) => setConsentChecked(e.target.checked)}
                        className="mt-0.5 accent-[#581db5]"
                      />
                      <span>I accept the 12-point Visa Assistance Service Terms v1.0 for this case.</span>
                    </label>
                    <button
                      type="button"
                      disabled={busy === "consent"}
                      onClick={handleRecordConsent}
                      className="px-4 py-2 rounded-full bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white text-xs font-bold cursor-pointer"
                    >
                      {busy === "consent" ? "Saving..." : "Record Consent"}
                    </button>
                  </div>
                  <div className="rounded-2xl border border-[#dccaf7] bg-[#faf8fd] p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#1b1233]">Service Provider Consent</span>
                      <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${bundle.consent?.provider_accepted ? "bg-[#e2f7ee] text-[#008f5a]" : "bg-amber-50 text-amber-700"}`}>
                        {bundle.consent?.provider_accepted ? "Accepted" : "Pending"}
                      </span>
                    </div>
                    <p className="text-xs text-[#675f80]">
                      {bundle.consent?.provider_accepted
                        ? `Confirmed on ${fmtTimestamp(bundle.consent.provider_accepted_at)}`
                        : "Waiting for provider confirmation."}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* DISPUTES & ACTIVITY LOG */}
            {subTab === "disputes" && (
              <div className="mt-5 space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Scale className="w-4 h-4 text-[#581db5]" />
                    <h5 className="text-sm font-extrabold text-[#1b1233]">Case Disputes</h5>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowRaiseDispute(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Raise Dispute
                  </button>
                </div>

                {bundle.disputes.length === 0 ? (
                  <div className="text-center py-6 text-xs text-[#675f80] border border-dashed border-[#dccaf7] rounded-2xl">
                    No disputes raised for this case.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {bundle.disputes.map((dsp) => (
                      <div key={dsp.id} className="rounded-2xl border border-[#e7ddf8] bg-[#faf8fd] p-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-extrabold text-[#1b1233]">
                            {dsp.dispute_code} · {dsp.subject}
                          </span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${dsp.status === "Resolved" ? "bg-[#e2f7ee] text-[#008f5a]" : "bg-amber-50 text-amber-800"}`}>
                            {dsp.status}
                          </span>
                        </div>
                        <p className="text-xs text-[#433a5e]">{dsp.detail}</p>
                        {dsp.comments?.map((c) => (
                          <p key={c.id} className="text-xs text-[#1b1233] pl-3 border-l-2 border-[#dccaf7]">
                            <span className="font-bold text-[#581db5]">{c.author_role}:</span> {c.comment_text}
                          </p>
                        ))}
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={commentDrafts[dsp.id] || ""}
                            onChange={(e) => setCommentDrafts((prev) => ({ ...prev, [dsp.id]: e.target.value }))}
                            placeholder="Add reply comment..."
                            className="flex-1 px-3 py-2 rounded-xl border border-[#dccaf7] bg-white text-xs outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handlePostComment(dsp.id)}
                            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#430f7a] text-white text-xs font-bold cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5" /> Reply
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-2 pt-2 border-t border-[#f3ebfd]">
                  <h5 className="text-sm font-extrabold text-[#1b1233]">Activity Log</h5>
                  {bundle.activity.length === 0 ? (
                    <p className="text-xs text-[#675f80]">No activity logged yet.</p>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {bundle.activity.map((act) => (
                        <div key={act.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-3.5 py-2 rounded-xl bg-[#faf8fd] border border-[#e7ddf8] text-xs">
                          <div>
                            <span className="font-extrabold text-[#581db5]">{act.actor_role}: </span>
                            <span className="text-[#1b1233]">{act.action_text}</span>
                          </div>
                          <span className="text-[10px] text-[#675f80] shrink-0">{fmtTimestamp(act.created_at)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {showRaiseDispute && (
          <div className="fixed inset-0 z-50 bg-[#1b1233]/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-[24px] border border-[#dccaf7] max-w-md w-full p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-base font-extrabold text-[#1b1233]">Raise Case Dispute</h4>
                <button type="button" onClick={() => setShowRaiseDispute(false)} className="text-[#675f80] cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleRaiseDispute} className="space-y-3">
                <select
                  value={newDispute.category}
                  onChange={(e) => setNewDispute({ ...newDispute, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] text-xs font-semibold outline-none"
                >
                  <option value="Milestone Delivery">Milestone Delivery</option>
                  <option value="Cost & Billing">Cost &amp; Billing</option>
                  <option value="Document Quality">Document Quality</option>
                  <option value="Communication">Communication</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Dispute Subject *"
                  value={newDispute.subject}
                  onChange={(e) => setNewDispute({ ...newDispute, subject: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] text-xs font-semibold outline-none"
                />
                <textarea
                  rows={3}
                  required
                  placeholder="Explain issue *"
                  value={newDispute.detail}
                  onChange={(e) => setNewDispute({ ...newDispute, detail: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] text-xs outline-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowRaiseDispute(false)}
                    className="px-4 py-2 rounded-full border border-[#dccaf7] text-xs font-bold text-[#675f80] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busy === "dispute"}
                    className="px-5 py-2 rounded-full bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white text-xs font-bold cursor-pointer"
                  >
                    Submit Dispute
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (activeTab === "favourite-experts") {
    return (
      <div className={`${CARD_CLS} space-y-6`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f7f2fe] pb-4">
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-[#1b1233] flex items-center gap-2 tracking-tight">
              <Bookmark className="w-5 h-5 text-[#581db5]" /> Saved Service Providers
            </h3>
            <p className="text-xs text-[#675f80] font-medium mt-0.5">
              Compare shortlisted licensed visa consultants before booking into escrow.
            </p>
          </div>
          <a href="/find-experts" className={BTN_PRIMARY}>
            <span>Browse Verified Experts</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {savedExperts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedExperts.map((exp: any, i: number) => (
              <div key={exp.id || i} className="p-4 rounded-2xl border border-[#dccaf7]/70 bg-[#f7f2fe]/45 space-y-2">
                <h4 className="text-sm font-extrabold text-[#1b1233]">{exp.name || exp.business_name || "Verified Consultant"}</h4>
                <p className="text-xs text-[#675f80]">{exp.role || exp.city || "Immigration Specialist"}</p>
                <a href={`/expert/${exp.id || "expert"}`} className="inline-flex items-center gap-1 text-xs font-bold text-[#581db5] hover:underline">
                  View Profile →
                </a>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-10 text-center rounded-2xl border border-[#dccaf7]/70 bg-[#f7f2fe]/35 space-y-3">
            <Bookmark className="w-10 h-10 text-[#9a6bdc] mx-auto" />
            <h4 className="text-sm sm:text-base font-extrabold text-[#1b1233]">No Saved Consultants Yet</h4>
            <p className="text-xs text-[#675f80] max-w-md mx-auto">
              Shortlist verified MARA, RCIC, and OISC experts from our directory to compare fees and reviews here.
            </p>
          </div>
        )}
      </div>
    );
  }

  if (activeTab === "escrow-milestones") {
    return (
      <div className={`${CARD_CLS} space-y-6`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#f7f2fe] pb-4">
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-[#1b1233] flex items-center gap-2 tracking-tight">
              <Lock className="w-5 h-5 text-[#581db5]" /> Abroad Zen 100% Escrow Protection
            </h3>
            <p className="text-xs text-[#675f80] font-medium mt-0.5">
              Your funds remain safely locked in escrow and are only released upon milestone completion.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 bg-[#e2f7ee] text-[#008f5a] text-xs font-black px-3.5 py-1.5 rounded-full border border-[#00b070]/30 self-start sm:self-auto">
            <ShieldCheck className="w-4 h-4" /> 100% Money-Back Protection
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-5 bg-[#f7f2fe]/60 rounded-2xl border border-[#dccaf7]/70 space-y-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#581db5]">1st installment of payment</span>
            <h4 className="font-extrabold text-[#1b1233]">AI &amp; Legal Quality Audit</h4>
            <p className="text-[#675f80] text-[11px]">Released when all mandatory checklist items are verified.</p>
          </div>
          <div className="p-5 bg-[#f7f2fe]/60 rounded-2xl border border-[#dccaf7]/70 space-y-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#581db5]">02nd installment of payment</span>
            <h4 className="font-extrabold text-[#1b1233]">Embassy / VFS Filing</h4>
            <p className="text-[#675f80] text-[11px]">Released when official visa submission receipt is generated.</p>
          </div>
          <div className="p-5 bg-[#f1fbf6] rounded-2xl border border-[#00b070]/25 space-y-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#008f5a]">Final payment</span>
            <h4 className="font-extrabold text-[#1b1233]">Visa Decision Clearance</h4>
            <p className="text-[#675f80] text-[11px]">Released upon decision outcome and delivery.</p>
          </div>
        </div>
        <p className="text-[11px] text-[#675f80] italic mt-3">
          <em>Note: All milestone and payment percentages shall be decided and mutually agreed upon between the consultant and applicant before starting the process.</em>
        </p>
      </div>
    );
  }

  if (activeTab === "travel-history" || activeTab === "visa-history") {
    return (
      <div className={`${CARD_CLS} text-center space-y-4`}>
        <div className="w-14 h-14 rounded-2xl bg-[#f7f2fe] border border-[#dccaf7] text-[#581db5] flex items-center justify-center mx-auto">
          <Plane className="w-7 h-7" />
        </div>
        <h3 className="text-lg sm:text-xl font-extrabold text-[#1b1233] tracking-tight">Your International Travel History</h3>
        <p className="text-xs sm:text-sm font-medium text-[#675f80] max-w-md mx-auto">
          Track your past visas, entry/exit stamps, and international journeys to strengthen your visa readiness footprint.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => (setActiveTab ? setActiveTab("scanned-documents") : (window.location.href = "/traveller/dashboard?tab=scanned-documents"))}
            className={BTN_PRIMARY}
          >
            <span>Upload Passport Stamps in Document Vault</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${CARD_CLS} text-center space-y-4`}>
      <div className="w-14 h-14 rounded-2xl bg-[#f7f2fe] border border-[#dccaf7] text-[#581db5] flex items-center justify-center mx-auto">
        <Briefcase className="w-7 h-7" />
      </div>
      <h3 className="text-lg sm:text-xl font-extrabold text-[#1b1233] capitalize tracking-tight">{activeTab.replace("-", " ")} Portal</h3>
      <p className="text-xs sm:text-sm font-medium text-[#675f80] max-w-md mx-auto">
        All your active {activeTab.replace("-", " ")} records are synchronized in real-time with your Abroad Zen profile.
      </p>
      <a href="/find-experts" className={BTN_PRIMARY}>
        <span>Connect with Service Provider</span>
        <ArrowUpRight className="w-4 h-4" />
      </a>
    </div>
  );
};

export default Consultations;
