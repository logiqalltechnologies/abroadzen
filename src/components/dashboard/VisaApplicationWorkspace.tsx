import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Plus, RefreshCw, X, Check, AlertTriangle, FileUp } from "lucide-react";

type NavKey = "workflow" | "costs" | "documents" | "terms" | "disputes" | "activity";

export interface BookingSummary {
  id: number;
  seeker_name?: string;
  seeker_email?: string;
  seeker_phone?: string;
  visa_category?: string;
  status?: string;
  details?: string;
  created_at?: string;
}

interface Props {
  initialBookingId?: number | null;
  onCaseCountChange?: (count: number) => void;
}

const SIDEBAR_ITEMS: Array<{ id: NavKey; label: string; icon: string; bottom?: boolean }> = [
  { id: "workflow", label: "Provider workflow", icon: "↗" },
  { id: "costs", label: "Cost & milestones", icon: "₹" },
  { id: "documents", label: "Documents vault", icon: "▤" },
  { id: "terms", label: "Terms & consent", icon: "§" },
  { id: "disputes", label: "Disputes", icon: "⚑" },
  { id: "activity", label: "Activity log", icon: "◷", bottom: true },
];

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

const fmtINR = (val: number) => `₹${(Number(val) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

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

function getBadgeClass(kind: "green" | "amber" | "purple" | "red") {
  if (kind === "green") return "bg-[#e3f8f0] text-[#117451]";
  if (kind === "amber") return "bg-[#fff3e5] text-[#a45d0c]";
  if (kind === "red") return "bg-[#fff0f1] text-[#b63849]";
  return "bg-[#eeebff] text-[#5146a5]";
}

export function VisaApplicationWorkspace({ initialBookingId, onCaseCountChange }: Props) {
  const [cases, setCases] = useState<BookingSummary[]>([]);
  const [selectedBookingId, setSelectedBookingId] = useState<number | null>(() => {
    if (initialBookingId && initialBookingId > 0) return initialBookingId;
    if (typeof window !== "undefined") {
      const qsId = parseInt(new URLSearchParams(window.location.search).get("bookingId") || "", 10);
      if (qsId > 0) return qsId;
      const saved = parseInt(localStorage.getItem("az_active_case_booking_id") || "", 10);
      if (saved > 0) return saved;
    }
    return null;
  });

  const [activeNav, setActiveNav] = useState<NavKey>(() => {
    if (typeof window !== "undefined") {
      const qsSec = new URLSearchParams(window.location.search).get("section") as NavKey | null;
      if (qsSec && SIDEBAR_ITEMS.some((i) => i.id === qsSec)) return qsSec;
    }
    return "workflow";
  });

  const [loadingCases, setLoadingCases] = useState(true);
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);
  const [workspaceError, setWorkspaceError] = useState("");
  const [actionBusy, setActionBusy] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Case Bundle State (100% DB-backed)
  const [booking, setBooking] = useState<BookingSummary | null>(null);
  const [workflow, setWorkflow] = useState<any[]>([]);
  const [costs, setCosts] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [consent, setConsent] = useState<any>(null);
  const [disputes, setDisputes] = useState<any[]>([]);
  const [activity, setActivity] = useState<any[]>([]);

  // Module Local Drafts & Modals
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [showAddMilestone, setShowAddMilestone] = useState(false);
  const [newMilestoneName, setNewMilestoneName] = useState("");
  const [newMilestoneDesc, setNewMilestoneDesc] = useState("");
  const [newMilestoneOwner, setNewMilestoneOwner] = useState("Provider");

  const [showAddCost, setShowAddCost] = useState(false);
  const [newCostName, setNewCostName] = useState("");
  const [newCostPayee, setNewCostPayee] = useState("Service Provider");
  const [newCostAmount, setNewCostAmount] = useState("");
  const [newCostType, setNewCostType] = useState("Provider fee");
  const [newCostNote, setNewCostNote] = useState("");

  const [showAddPayment, setShowAddPayment] = useState(false);
  const [newPayName, setNewPayName] = useState("");
  const [newPayTrigger, setNewPayTrigger] = useState("");
  const [newPayAmount, setNewPayAmount] = useState("");
  const [newPayDueDate, setNewPayDueDate] = useState("");

  const [docFilter, setDocFilter] = useState<"All" | "Requested" | "Uploaded" | "Verified">("All");
  const [showRequestDoc, setShowRequestDoc] = useState(false);
  const [newDocName, setNewDocName] = useState("");
  const [newDocDueDate, setNewDocDueDate] = useState("");
  const [newDocProviderComment, setNewDocProviderComment] = useState("");
  const [docDrafts, setDocDrafts] = useState<Record<number, {
    availability: string;
    user_comment: string;
    provider_comment: string;
    file_name: string;
    decision_comment: string;
    decisionError?: string;
  }>>({});
  const fileInputsRef = useRef<Record<number, HTMLInputElement | null>>({});

  const [applicantCheckDraft, setApplicantCheckDraft] = useState(false);
  const [providerCheckDraft, setProviderCheckDraft] = useState(false);

  const [showRaiseDispute, setShowRaiseDispute] = useState(false);
  const [newDisputeCat, setNewDisputeCat] = useState("Milestone Delivery");
  const [newDisputeSub, setNewDisputeSub] = useState("");
  const [newDisputeDetail, setNewDisputeDetail] = useState("");
  const [newDisputeRole, setNewDisputeRole] = useState("Service Provider");
  const [commentDrafts, setCommentDrafts] = useState<Record<number, string>>({});

  const [showCreateCaseModal, setShowCreateCaseModal] = useState(false);
  const [newCaseApplicant, setNewCaseApplicant] = useState("");
  const [newCaseEmail, setNewCaseEmail] = useState("");
  const [newCasePhone, setNewCasePhone] = useState("");
  const [newCaseCategory, setNewCaseCategory] = useState("Student Visa");

  const showNotice = useCallback((type: "ok" | "err", text: string) => {
    setToastMsg({ type, text });
    setTimeout(() => setToastMsg(null), 3200);
  }, []);

  const syncUrlAndStorage = useCallback((bId: number | null, section: NavKey) => {
    if (typeof window === "undefined") return;
    try {
      if (bId) localStorage.setItem("az_active_case_booking_id", String(bId));
      const url = new URL(window.location.href);
      if (bId) url.searchParams.set("bookingId", String(bId));
      url.searchParams.set("section", section);
      window.history.replaceState({}, "", url.toString());
    } catch {}
  }, []);

  useEffect(() => {
    if (initialBookingId && initialBookingId > 0 && initialBookingId !== selectedBookingId) {
      setSelectedBookingId(initialBookingId);
    }
  }, [initialBookingId]);

  const hydrateBundle = useCallback((data: any) => {
    setBooking(data.booking || null);
    setWorkflow(Array.isArray(data.workflow) ? data.workflow : []);
    setCosts(Array.isArray(data.costs) ? data.costs : []);
    setPayments(Array.isArray(data.payments) ? data.payments : []);
    const docs = Array.isArray(data.documents) ? data.documents : [];
    setDocuments(docs);

    const nextDrafts: Record<number, any> = {};
    docs.forEach((d: any) => {
      nextDrafts[d.id] = {
        availability: d.availability || "Not available",
        user_comment: d.user_comment || "",
        provider_comment: d.provider_comment || "",
        file_name: d.file_name || "",
        decision_comment: d.decision_comment || d.provider_comment || "",
        decisionError: "",
      };
    });
    setDocDrafts(nextDrafts);

    const c = data.consent || null;
    setConsent(c);
    setApplicantCheckDraft(Boolean(c?.applicant_accepted));
    setProviderCheckDraft(Boolean(c?.provider_accepted));

    setDisputes(Array.isArray(data.disputes) ? data.disputes : []);
    setActivity(Array.isArray(data.activity) ? data.activity : []);
  }, []);

  const loadCasesList = useCallback(async () => {
    setLoadingCases(true);
    try {
      const res = await fetch("/api/provider/cases");
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.cases)) {
        setCases(data.cases);
        onCaseCountChange?.(data.cases.length);
        setSelectedBookingId((prev) => {
          if (prev && data.cases.some((c: BookingSummary) => Number(c.id) === Number(prev))) {
            return prev;
          }
          return data.cases.length > 0 ? Number(data.cases[0].id) : null;
        });
      }
    } catch (err) {
      console.error("[Workspace loadCasesList]", err);
    } finally {
      setLoadingCases(false);
    }
  }, [onCaseCountChange]);

  const loadWorkspaceBundle = useCallback(async (bId: number) => {
    setLoadingWorkspace(true);
    setWorkspaceError("");
    try {
      const res = await fetch(`/api/provider/cases/${bId}/workspace`);
      const data = await res.json();
      if (!res.ok || !data.success) {
        setWorkspaceError(data.error || "Unable to load case workspace.");
        return;
      }
      hydrateBundle(data);
    } catch (err: any) {
      setWorkspaceError(err?.message || "Network error loading workspace.");
    } finally {
      setLoadingWorkspace(false);
    }
  }, [hydrateBundle]);

  useEffect(() => {
    loadCasesList();
  }, [loadCasesList]);

  useEffect(() => {
    if (selectedBookingId && selectedBookingId > 0) {
      syncUrlAndStorage(selectedBookingId, activeNav);
      loadWorkspaceBundle(selectedBookingId);
    }
  }, [selectedBookingId]);

  const handleSelectNav = (nav: NavKey) => {
    setActiveNav(nav);
    syncUrlAndStorage(selectedBookingId, nav);
  };

  const refreshWorkspace = async () => {
    if (selectedBookingId) await loadWorkspaceBundle(selectedBookingId);
  };

  // ── ACTION HANDLERS (ALL PERSISTED TO POSTGRESQL) ─────────────────────────

  const handleCreateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCaseApplicant.trim() || actionBusy) return;
    setActionBusy(true);
    try {
      const res = await fetch("/api/provider/cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seekerName: newCaseApplicant.trim(),
          seekerEmail: newCaseEmail.trim(),
          seekerPhone: newCasePhone.trim(),
          visaCategory: newCaseCategory.trim() || "Visa Application",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotice("err", data.error || "Failed to create visa case.");
        return;
      }
      setShowCreateCaseModal(false);
      setNewCaseApplicant("");
      setNewCaseEmail("");
      setNewCasePhone("");
      await loadCasesList();
      setSelectedBookingId(Number(data.booking.id));
      showNotice("ok", `Visa case #${data.booking.id} created.`);
    } finally {
      setActionBusy(false);
    }
  };

  const handleToggleMilestone = async (m: any) => {
    if (!selectedBookingId || actionBusy) return;
    setActionBusy(true);
    const nextStatus = m.status === "done" ? "pending" : "done";
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/workflow/${m.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotice("err", data.error || "Failed to update milestone.");
        return;
      }
      await refreshWorkspace();
      showNotice("ok", nextStatus === "done" ? "Milestone marked complete." : "Milestone reopened.");
    } finally {
      setActionBusy(false);
    }
  };

  const handleSaveMilestoneNote = async (m: any) => {
    if (!selectedBookingId || actionBusy) return;
    setActionBusy(true);
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/workflow/${m.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: noteDraft }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotice("err", data.error || "Failed to save note.");
        return;
      }
      setEditingNoteId(null);
      await refreshWorkspace();
      showNotice("ok", "Milestone note saved.");
    } finally {
      setActionBusy(false);
    }
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingId || !newMilestoneName.trim() || actionBusy) return;
    setActionBusy(true);
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/workflow`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newMilestoneName.trim(),
          description: newMilestoneDesc.trim(),
          owner: newMilestoneOwner,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotice("err", data.error || "Failed to add milestone.");
        return;
      }
      setShowAddMilestone(false);
      setNewMilestoneName("");
      setNewMilestoneDesc("");
      await refreshWorkspace();
      showNotice("ok", "Custom milestone added.");
    } finally {
      setActionBusy(false);
    }
  };

  const handleAddCost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingId || !newCostName.trim() || actionBusy) return;
    setActionBusy(true);
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/costs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCostName.trim(),
          payee: newCostPayee.trim() || "To be confirmed",
          amount: Number(newCostAmount) || 0,
          cost_type: newCostType,
          note: newCostNote.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotice("err", data.error || "Failed to save cost item.");
        return;
      }
      setShowAddCost(false);
      setNewCostName("");
      setNewCostAmount("");
      setNewCostNote("");
      await refreshWorkspace();
      showNotice("ok", "Cost breakdown item added.");
    } finally {
      setActionBusy(false);
    }
  };

  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingId || !newPayName.trim() || actionBusy) return;
    setActionBusy(true);
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/payments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newPayName.trim(),
          trigger_condition: newPayTrigger.trim() || "Upon milestone deliverable",
          amount: Number(newPayAmount) || 0,
          due_date: newPayDueDate.trim() || "On trigger",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotice("err", data.error || "Failed to save payment milestone.");
        return;
      }
      setShowAddPayment(false);
      setNewPayName("");
      setNewPayTrigger("");
      setNewPayAmount("");
      setNewPayDueDate("");
      await refreshWorkspace();
      showNotice("ok", "Payment milestone scheduled.");
    } finally {
      setActionBusy(false);
    }
  };

  const handleTogglePayment = async (p: any) => {
    if (!selectedBookingId || actionBusy) return;
    setActionBusy(true);
    const nextStatus = p.status === "Paid" ? "Pending" : "Paid";
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/payments/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotice("err", data.error || "Failed to update payment status.");
        return;
      }
      await refreshWorkspace();
      showNotice("ok", `Payment marked ${nextStatus}.`);
    } finally {
      setActionBusy(false);
    }
  };

  const handleRequestDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingId || !newDocName.trim() || actionBusy) return;
    setActionBusy(true);
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/documents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newDocName.trim(),
          requested_by_date: newDocDueDate.trim(),
          provider_comment: newDocProviderComment.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotice("err", data.error || "Failed to request document.");
        return;
      }
      setShowRequestDoc(false);
      setNewDocName("");
      setNewDocDueDate("");
      setNewDocProviderComment("");
      await refreshWorkspace();
      showNotice("ok", "Document requested and applicant notified.");
    } finally {
      setActionBusy(false);
    }
  };

  const updateDocDraft = (docId: number, patch: Partial<typeof docDrafts[number]>) => {
    setDocDrafts((prev) => ({
      ...prev,
      [docId]: {
        ...(prev[docId] || {
          availability: "Not available",
          user_comment: "",
          provider_comment: "",
          file_name: "",
          decision_comment: "",
        }),
        ...patch,
      },
    }));
  };

  const handleSaveDocMeta = async (doc: any, customFileName?: string) => {
    if (!selectedBookingId || actionBusy) return;
    const draft = docDrafts[doc.id] || {
      availability: doc.availability || "Not available",
      user_comment: doc.user_comment || "",
      provider_comment: doc.provider_comment || "",
      file_name: doc.file_name || "",
      decision_comment: doc.decision_comment || "",
    };
    const fileToSave = customFileName !== undefined ? customFileName : draft.file_name;

    setActionBusy(true);
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/documents/${doc.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          availability: draft.availability,
          user_comment: draft.user_comment,
          provider_comment: draft.provider_comment,
          file_name: fileToSave,
          status: fileToSave && doc.status === "Requested" ? "Uploaded" : doc.status,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotice("err", data.error || "Failed to save document details.");
        return;
      }
      await refreshWorkspace();
      showNotice("ok", customFileName ? `Attached "${customFileName}".` : "Document record saved.");
    } finally {
      setActionBusy(false);
    }
  };

  const handleDocDecision = async (doc: any, decision: "Approved" | "Review required" | "Refused") => {
    if (!selectedBookingId || actionBusy) return;
    const draft = docDrafts[doc.id];
    const comment = (draft?.decision_comment || draft?.provider_comment || "").trim();
    if (!comment) {
      updateDocDraft(doc.id, {
        decisionError: "Please enter a review/decision comment before recording Approve, Review, or Refuse.",
      });
      return;
    }

    updateDocDraft(doc.id, { decisionError: "" });
    setActionBusy(true);
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/documents/${doc.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision,
          decision_comment: comment,
          provider_comment: comment,
          availability: draft?.availability || doc.availability,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotice("err", data.error || "Failed to record decision.");
        return;
      }
      await refreshWorkspace();
      showNotice("ok", `Document marked "${decision}".`);
    } finally {
      setActionBusy(false);
    }
  };

  const handleRecordConsent = async (role: "applicant" | "provider", accepted: boolean) => {
    if (!selectedBookingId || actionBusy) return;
    setActionBusy(true);
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/consent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, accepted, agreement_version: "1.0" }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotice("err", data.error || "Failed to record consent.");
        return;
      }
      await refreshWorkspace();
      showNotice("ok", `${role === "provider" ? "Service Provider" : "Visa Seeker"} consent saved.`);
    } finally {
      setActionBusy(false);
    }
  };

  const handleRaiseDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingId || !newDisputeSub.trim() || !newDisputeDetail.trim() || actionBusy) return;
    setActionBusy(true);
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/disputes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: newDisputeCat,
          subject: newDisputeSub.trim(),
          detail: newDisputeDetail.trim(),
          raised_by: newDisputeRole,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotice("err", data.error || "Failed to raise dispute.");
        return;
      }
      setShowRaiseDispute(false);
      setNewDisputeSub("");
      setNewDisputeDetail("");
      await refreshWorkspace();
      showNotice("ok", `Dispute ${data.dispute?.dispute_code || ""} logged.`);
    } finally {
      setActionBusy(false);
    }
  };

  const handleToggleDisputeStatus = async (disp: any) => {
    if (!selectedBookingId || actionBusy) return;
    setActionBusy(true);
    const nextStatus = disp.status === "Resolved" ? "Open" : "Resolved";
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/disputes/${disp.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotice("err", data.error || "Failed to update dispute.");
        return;
      }
      await refreshWorkspace();
      showNotice("ok", `Dispute ${disp.dispute_code} marked ${nextStatus}.`);
    } finally {
      setActionBusy(false);
    }
  };

  const handleAddDisputeComment = async (disp: any) => {
    if (!selectedBookingId || actionBusy) return;
    const text = (commentDrafts[disp.id] || "").trim();
    if (!text) return;
    setActionBusy(true);
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/disputes/${disp.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author_role: "Service Provider", comment_text: text }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotice("err", data.error || "Failed to post comment.");
        return;
      }
      setCommentDrafts((prev) => ({ ...prev, [disp.id]: "" }));
      await refreshWorkspace();
      showNotice("ok", "Comment added.");
    } finally {
      setActionBusy(false);
    }
  };

  // ── COMPUTED METRICS ──────────────────────────────────────────────────────

  const completedSteps = useMemo(() => workflow.filter((w) => w.status === "done").length, [workflow]);
  const totalSteps = workflow.length;
  const workflowPct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  const costStats = useMemo(() => {
    const costSum = costs.reduce((acc, c) => acc + (Number(c.amount) || 0), 0);
    const paymentSum = payments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
    const totalEstimated = costSum > 0 ? costSum : paymentSum;
    const paidAmount = payments
      .filter((p) => p.status === "Paid")
      .reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
    const balanceDue = Math.max(0, totalEstimated - paidAmount);
    const nextPending = payments.find((p) => p.status !== "Paid");
    return {
      totalEstimated,
      paidAmount,
      balanceDue,
      nextTrigger: nextPending ? `${nextPending.name} (${fmtINR(nextPending.amount)})` : "All milestones settled",
    };
  }, [costs, payments]);

  const docStats = useMemo(() => {
    const requested = documents.length;
    const uploaded = documents.filter((d) => d.status === "Uploaded" || Boolean(d.file_name)).length;
    const pendingUser = documents.filter((d) => d.status === "Requested" || d.status === "Rejected").length;
    const verified = documents.filter((d) => d.status === "Verified").length;
    return { requested, uploaded, pendingUser, verified };
  }, [documents]);

  const filteredDocuments = useMemo(() => {
    if (docFilter === "All") return documents;
    return documents.filter((d) => d.status === docFilter);
  }, [documents, docFilter]);

  const disputeStats = useMemo(() => {
    const total = disputes.length;
    const open = disputes.filter((d) => d.status !== "Resolved").length;
    const resolved = disputes.filter((d) => d.status === "Resolved").length;
    return { total, open, resolved };
  }, [disputes]);

  const mutualAccepted = Boolean(consent?.applicant_accepted && consent?.provider_accepted);

  const cardStyle: React.CSSProperties = {
    background: "#fff",
    border: "1px solid #e9e7f1",
    borderRadius: "13px",
    boxShadow: "0 12px 34px rgba(36,32,79,.075)",
  };

  return (
    <div className="space-y-4">
      <style>{`
        .vp-nav-item {
          transition: transform 0.18s ease, background 0.18s ease, color 0.18s ease;
        }
        .vp-nav-item:hover {
          transform: translateX(4px);
          background: rgba(255, 255, 255, 0.095);
        }
        @media (max-width: 680px) {
          .vp-shell {
            flex-direction: column !important;
          }
          .vp-sidebar {
            width: 100% !important;
            min-width: 100% !important;
            min-height: auto !important;
            border-radius: 13px !important;
            padding: 10px 12px !important;
            gap: 8px !important;
          }
          .vp-sidebar-list {
            display: flex !important;
            flex-direction: row !important;
            overflow-x: auto !important;
            gap: 6px !important;
            padding-bottom: 4px;
          }
          .vp-nav-item {
            width: auto !important;
            padding: 8px 12px !important;
            white-space: nowrap !important;
            flex-shrink: 0 !important;
          }
          .vp-nav-item:hover {
            transform: none !important;
          }
          .vp-sidebar-bottom {
            margin-top: 0 !important;
            padding-top: 0 !important;
            border-top: none !important;
          }
        }
      `}</style>

      {/* Case Picker + New Case Header Card */}
      <div style={cardStyle} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#eeebff] text-[#5146a5]">
              Visa Application Workspace
            </span>
            {booking && (
              <span className="text-xs font-bold text-[#302a69]">
                Case #{booking.id} · {booking.visa_category || "Visa Filing"}
              </span>
            )}
          </div>
          <p className="text-xs text-[#675f80] font-medium">
            {booking
              ? `Applicant: ${booking.seeker_name || "Applicant"}${booking.seeker_email ? ` (${booking.seeker_email})` : ""}`
              : "Select or open a booking case to manage workflow milestones, costs, vault documents, terms & disputes."}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {cases.length > 0 && (
            <select
              value={selectedBookingId ?? ""}
              onChange={(e) => setSelectedBookingId(Number(e.target.value))}
              className="px-3 py-2 rounded-xl border border-[#e9e7f1] bg-[#faf9fe] text-xs font-bold text-[#302a69] outline-none focus:border-[#5146a5] max-w-[260px]"
            >
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  #{c.id} · {c.seeker_name || "Applicant"} ({c.visa_category || "Visa"})
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={() => setShowCreateCaseModal(true)}
            className="px-3.5 py-2 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            style={{ background: "linear-gradient(120deg, #5146a5, #7668d0)" }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Visa Case</span>
          </button>
          {selectedBookingId && (
            <button
              type="button"
              onClick={refreshWorkspace}
              disabled={loadingWorkspace}
              className="p-2 rounded-xl border border-[#e9e7f1] text-[#5146a5] hover:bg-[#eeebff]/50 cursor-pointer"
              title="Refresh workspace from database"
            >
              <RefreshCw className={`w-4 h-4 ${loadingWorkspace ? "animate-spin" : ""}`} />
            </button>
          )}
        </div>
      </div>

      {/* Inline Toast Banner */}
      {toastMsg && (
        <div
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between ${
            toastMsg.type === "ok" ? "bg-[#e3f8f0] text-[#117451] border border-[#c8eddd]" : "bg-[#fff0f1] text-[#b63849] border border-[#f5d1d5]"
          }`}
        >
          <span>{toastMsg.text}</span>
          <button type="button" onClick={() => setToastMsg(null)} className="cursor-pointer opacity-70 hover:opacity-100">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {loadingCases ? (
        <div style={cardStyle} className="p-12 text-center space-y-2">
          <RefreshCw className="w-7 h-7 text-[#5146a5] animate-spin mx-auto" />
          <p className="text-xs font-bold text-[#675f80]">Loading provider cases from Neon DB...</p>
        </div>
      ) : !selectedBookingId || cases.length === 0 ? (
        <div style={cardStyle} className="p-10 sm:p-14 text-center space-y-3">
          <h3 className="text-lg font-extrabold text-[#302a69]">No Booking Case Selected</h3>
          <p className="text-xs text-[#675f80] max-w-md mx-auto">
            You do not have an active booking case yet. Create a Visa Case for a client to launch the 8-step Workflow, Cost &amp; Milestones, Documents Vault, Terms &amp; Consent, and Disputes workspace.
          </p>
          <button
            type="button"
            onClick={() => setShowCreateCaseModal(true)}
            className="px-5 py-2.5 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            style={{ background: "linear-gradient(120deg, #5146a5, #7668d0)" }}
          >
            <Plus className="w-4 h-4" />
            <span>Open First Visa Case</span>
          </button>
        </div>
      ) : (
        /* MAIN WORKSPACE SHELL: DARK PURPLE SIDEBAR + MODULE PANEL */
        <div className="vp-shell flex gap-5 items-start">
          {/* Dark Purple Gradient Sidebar */}
          <aside
            className="vp-sidebar w-[240px] shrink-0 rounded-[13px] p-3.5 text-white flex flex-col justify-between shadow-[0_14px_34px_rgba(36,32,79,0.22)]"
            style={{ background: "linear-gradient(180deg, #24204f 0%, #40378a 100%)", minHeight: "520px" }}
          >
            <div className="space-y-3">
              <div className="px-2.5 pt-1 pb-2 border-b border-white/10">
                <div className="text-[10px] font-bold uppercase tracking-widest text-white/60">
                  Case #{selectedBookingId}
                </div>
                <div className="text-xs font-extrabold text-white truncate mt-0.5">
                  {booking?.seeker_name || "Applicant"}
                </div>
              </div>

              <div className="vp-sidebar-list space-y-1">
                {SIDEBAR_ITEMS.filter((i) => !i.bottom).map((item) => {
                  const isActive = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectNav(item.id)}
                      className="vp-nav-item w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-xs font-bold text-left cursor-pointer"
                      style={
                        isActive
                          ? {
                              background: "linear-gradient(90deg, rgba(255,255,255,0.14), rgba(255,255,255,0.05))",
                              boxShadow: "inset 3px 0 #ff9877",
                              color: "#ffffff",
                            }
                          : { color: "rgba(255,255,255,0.8)" }
                      }
                    >
                      <span className="w-5 text-center text-sm font-bold opacity-95">{item.icon}</span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="vp-sidebar-bottom mt-4 pt-3 border-t border-white/10">
              {SIDEBAR_ITEMS.filter((i) => i.bottom).map((item) => {
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectNav(item.id)}
                    className="vp-nav-item w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-xs font-bold text-left cursor-pointer"
                    style={
                      isActive
                        ? {
                            background: "linear-gradient(90deg, rgba(255,255,255,0.14), rgba(255,255,255,0.05))",
                            boxShadow: "inset 3px 0 #ff9877",
                            color: "#ffffff",
                          }
                        : { color: "rgba(255,255,255,0.8)" }
                    }
                  >
                    <span className="w-5 text-center text-sm font-bold opacity-95">{item.icon}</span>
                    <span>{item.label}</span>
                    {activity.length > 0 && (
                      <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-white/15 text-white">
                        {activity.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main Workspace Content Area */}
          <div className="flex-1 min-w-0 space-y-4">
            {workspaceError && (
              <div className="p-4 rounded-[13px] bg-[#fff0f1] border border-[#f5d1d5] text-[#b63849] text-xs font-bold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{workspaceError}</span>
              </div>
            )}

            {loadingWorkspace ? (
              <div style={cardStyle} className="p-12 text-center space-y-2">
                <RefreshCw className="w-6 h-6 text-[#5146a5] animate-spin mx-auto" />
                <p className="text-xs font-bold text-[#675f80]">Syncing case data...</p>
              </div>
            ) : (
              <>
                {/* 1. PROVIDER WORKFLOW */}
                {activeNav === "workflow" && (
                  <div style={cardStyle} className="p-5 sm:p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h3 className="text-lg font-extrabold text-[#302a69]">Provider Workflow</h3>
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${getBadgeClass("purple")}`}>
                            {completedSteps} / {totalSteps} complete
                          </span>
                        </div>
                        <p className="text-xs text-[#675f80] mt-1">
                          Track milestone execution, record stage notes, and notify the applicant automatically.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowAddMilestone(true)}
                        className="px-4 py-2 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                        style={{ background: "linear-gradient(120deg, #5146a5, #7668d0)" }}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add milestone</span>
                      </button>
                    </div>

                    {/* Teal-Purple Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] font-bold text-[#302a69]">
                        <span>Application Stage Completion</span>
                        <span>{workflowPct}%</span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-[#eeebff] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${workflowPct}%`,
                            background: "linear-gradient(90deg, #5146a5, #18b5a2)",
                          }}
                        />
                      </div>
                    </div>

                    {/* Workflow Rows */}
                    <div className="space-y-3">
                      {workflow.map((m) => {
                        const isDone = m.status === "done";
                        const isEditing = editingNoteId === m.id;
                        return (
                          <div
                            key={m.id}
                            className="rounded-[13px] border border-[#e9e7f1] p-4 bg-[#fcfbfe] space-y-2.5"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div className="flex items-start gap-3">
                                <span
                                  className={`w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 ${
                                    isDone ? "bg-[#e3f8f0] text-[#117451]" : "bg-[#eeebff] text-[#5146a5]"
                                  }`}
                                >
                                  {isDone ? "✓" : m.step_order}
                                </span>
                                <div>
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-sm font-extrabold text-[#302a69]">{m.name}</span>
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${getBadgeClass(
                                        isDone ? "green" : m.status === "progress" ? "purple" : "amber"
                                      )}`}
                                    >
                                      {isDone ? "Done" : m.status === "progress" ? "In Progress" : "Pending"}
                                    </span>
                                  </div>
                                  {m.description && (
                                    <p className="text-xs text-[#675f80] mt-0.5">{m.description}</p>
                                  )}
                                  <div className="flex items-center gap-3 mt-1.5 text-[11px] font-semibold text-[#675f80] flex-wrap">
                                    <span>Owner: <strong className="text-[#302a69]">{m.owner}</strong></span>
                                    {m.completed_date && (
                                      <span>Completed: <strong className="text-[#117451]">{m.completed_date}</strong></span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  disabled={actionBusy}
                                  onClick={() => handleToggleMilestone(m)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border transition-colors ${
                                    isDone
                                      ? "bg-[#fff4e6] text-[#995b0c] border-[#f5dfbd]"
                                      : "bg-[#e6f8f0] text-[#117451] border-[#c8eddd]"
                                  }`}
                                >
                                  {isDone ? "Reopen" : "Mark complete"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (isEditing) {
                                      setEditingNoteId(null);
                                    } else {
                                      setEditingNoteId(m.id);
                                      setNoteDraft(m.note || "");
                                    }
                                  }}
                                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#eeebff] text-[#5146a5] hover:bg-[#e1dcff] cursor-pointer"
                                >
                                  Note
                                </button>
                              </div>
                            </div>

                            {m.note && !isEditing && (
                              <div className="text-xs bg-white border border-[#e9e7f1] rounded-lg px-3 py-2 text-[#302a69]">
                                <span className="font-bold text-[#5146a5]">Provider Note:</span> {m.note}
                              </div>
                            )}

                            {isEditing && (
                              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                                <input
                                  type="text"
                                  value={noteDraft}
                                  onChange={(e) => setNoteDraft(e.target.value)}
                                  placeholder="Enter stage update or instructions..."
                                  className="flex-1 px-3 py-2 rounded-lg border border-[#e9e7f1] text-xs font-medium text-[#302a69] outline-none focus:border-[#5146a5]"
                                />
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleSaveMilestoneNote(m)}
                                    disabled={actionBusy}
                                    className="px-3.5 py-2 rounded-lg text-white text-xs font-bold cursor-pointer"
                                    style={{ background: "linear-gradient(120deg, #5146a5, #7668d0)" }}
                                  >
                                    Save Note
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingNoteId(null)}
                                    className="px-3 py-2 rounded-lg border border-[#e9e7f1] text-xs font-bold text-[#675f80] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 2. COST & MILESTONES */}
                {activeNav === "costs" && (
                  <div className="space-y-4">
                    {/* 4 Stat Cards */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                      <div style={cardStyle} className="p-4">
                        <div className="text-[11px] font-bold text-[#675f80] uppercase tracking-wider">Total Estimated Cost</div>
                        <div className="text-xl font-extrabold text-[#302a69] mt-1" style={{ fontFamily: "'Manrope', 'Plus Jakarta Sans', sans-serif" }}>
                          {fmtINR(costStats.totalEstimated)}
                        </div>
                      </div>
                      <div style={cardStyle} className="p-4">
                        <div className="text-[11px] font-bold text-[#675f80] uppercase tracking-wider">Paid / Acknowledged</div>
                        <div className="text-xl font-extrabold text-[#117451] mt-1" style={{ fontFamily: "'Manrope', 'Plus Jakarta Sans', sans-serif" }}>
                          {fmtINR(costStats.paidAmount)}
                        </div>
                      </div>
                      <div style={cardStyle} className="p-4">
                        <div className="text-[11px] font-bold text-[#675f80] uppercase tracking-wider">Balance Due</div>
                        <div className="text-xl font-extrabold text-[#302a69] mt-1" style={{ fontFamily: "'Manrope', 'Plus Jakarta Sans', sans-serif" }}>
                          {fmtINR(costStats.balanceDue)}
                        </div>
                      </div>
                      <div style={cardStyle} className="p-4">
                        <div className="text-[11px] font-bold text-[#675f80] uppercase tracking-wider">Next Payment Trigger</div>
                        <div className="text-xs font-extrabold text-[#302a69] mt-2 line-clamp-2" style={{ fontFamily: "'Manrope', 'Plus Jakarta Sans', sans-serif" }}>
                          {costStats.nextTrigger}
                        </div>
                      </div>
                    </div>

                    {/* Itemized Cost Breakdown Table */}
                    <div style={cardStyle} className="p-5 sm:p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-base font-extrabold text-[#302a69]">Itemized Cost Breakdown</h3>
                          <p className="text-xs text-[#675f80]">Transparent breakdown of service fees, government charges &amp; third-party fees.</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowAddCost(true)}
                          className="px-3.5 py-2 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          style={{ background: "linear-gradient(120deg, #5146a5, #7668d0)" }}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add cost item</span>
                        </button>
                      </div>

                      {costs.length > 0 ? (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="border-b border-[#e9e7f1] text-[#675f80] uppercase text-[10.5px]">
                                <th className="py-2.5 px-3">Cost component</th>
                                <th className="py-2.5 px-3">Payee</th>
                                <th className="py-2.5 px-3">Amount</th>
                                <th className="py-2.5 px-3">Type</th>
                                <th className="py-2.5 px-3">Notes</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#f1eff7]">
                              {costs.map((c) => (
                                <tr key={c.id} className="hover:bg-[#faf9fe]">
                                  <td className="py-3 px-3 font-bold text-[#302a69]">{c.name}</td>
                                  <td className="py-3 px-3 text-[#675f80]">{c.payee}</td>
                                  <td className="py-3 px-3 font-extrabold text-[#302a69]">{fmtINR(c.amount)}</td>
                                  <td className="py-3 px-3">
                                    <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${getBadgeClass("purple")}`}>
                                      {c.cost_type}
                                    </span>
                                  </td>
                                  <td className="py-3 px-3 text-[#675f80]">{c.note || "—"}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="p-6 text-center rounded-xl bg-[#faf9fe] border border-[#e9e7f1] text-xs text-[#675f80]">
                          No itemized costs added yet. Click <strong>+ Add cost item</strong> to define transparent case fees.
                        </div>
                      )}
                    </div>

                    {/* Milestone Payment Schedule */}
                    <div style={cardStyle} className="p-5 sm:p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-base font-extrabold text-[#302a69]">Milestone Payment Schedule</h3>
                          <p className="text-xs text-[#675f80]">Stagewise triggers &amp; payment acknowledgement.</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowAddPayment(true)}
                          className="px-3.5 py-2 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          style={{ background: "linear-gradient(120deg, #5146a5, #7668d0)" }}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add payment item</span>
                        </button>
                      </div>

                      {payments.length > 0 ? (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="border-b border-[#e9e7f1] text-[#675f80] uppercase text-[10.5px]">
                                <th className="py-2.5 px-3">Milestone</th>
                                <th className="py-2.5 px-3">Trigger condition</th>
                                <th className="py-2.5 px-3">Amount</th>
                                <th className="py-2.5 px-3">Due date</th>
                                <th className="py-2.5 px-3">Status</th>
                                <th className="py-2.5 px-3 text-right">Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#f1eff7]">
                              {payments.map((p) => {
                                const isPaid = p.status === "Paid";
                                return (
                                  <tr key={p.id} className="hover:bg-[#faf9fe]">
                                    <td className="py-3 px-3 font-bold text-[#302a69]">{p.name}</td>
                                    <td className="py-3 px-3 text-[#675f80]">{p.trigger_condition || "Upon completion"}</td>
                                    <td className="py-3 px-3 font-extrabold text-[#302a69]">{fmtINR(p.amount)}</td>
                                    <td className="py-3 px-3 text-[#675f80]">{p.due_date || "TBD"}</td>
                                    <td className="py-3 px-3">
                                      <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${getBadgeClass(isPaid ? "green" : "amber")}`}>
                                        {p.status}
                                      </span>
                                    </td>
                                    <td className="py-3 px-3 text-right">
                                      <button
                                        type="button"
                                        disabled={actionBusy}
                                        onClick={() => handleTogglePayment(p)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                                          isPaid
                                            ? "bg-[#fff4e6] text-[#995b0c] border-[#f5dfbd]"
                                            : "bg-[#e6f8f0] text-[#117451] border-[#c8eddd]"
                                        }`}
                                      >
                                        {isPaid ? "Undo" : "Mark paid"}
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="p-6 text-center rounded-xl bg-[#faf9fe] border border-[#e9e7f1] text-xs text-[#675f80]">
                          No scheduled payment milestones yet. Click <strong>+ Add payment item</strong> to create stage triggers.
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 3. DOCUMENTS VAULT */}
                {activeNav === "documents" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                      <div style={cardStyle} className="p-4">
                        <div className="text-[11px] font-bold text-[#675f80] uppercase tracking-wider">Requested</div>
                        <div className="text-xl font-extrabold text-[#302a69] mt-1">{docStats.requested}</div>
                      </div>
                      <div style={cardStyle} className="p-4">
                        <div className="text-[11px] font-bold text-[#675f80] uppercase tracking-wider">Uploaded / Received</div>
                        <div className="text-xl font-extrabold text-[#5146a5] mt-1">{docStats.uploaded}</div>
                      </div>
                      <div style={cardStyle} className="p-4">
                        <div className="text-[11px] font-bold text-[#675f80] uppercase tracking-wider">Pending from User</div>
                        <div className="text-xl font-extrabold text-[#a45d0c] mt-1">{docStats.pendingUser}</div>
                      </div>
                      <div style={cardStyle} className="p-4">
                        <div className="text-[11px] font-bold text-[#675f80] uppercase tracking-wider">Provider Verified</div>
                        <div className="text-xl font-extrabold text-[#117451] mt-1">{docStats.verified}</div>
                      </div>
                    </div>

                    <div style={cardStyle} className="p-5 sm:p-6 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          {(["All", "Requested", "Uploaded", "Verified"] as const).map((tab) => (
                            <button
                              key={tab}
                              type="button"
                              onClick={() => setDocFilter(tab)}
                              className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                                docFilter === tab
                                  ? "bg-[#5146a5] text-white"
                                  : "bg-[#eeebff] text-[#5146a5] hover:bg-[#e1dcff]"
                              }`}
                            >
                              {tab}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => setShowRequestDoc(true)}
                          className="px-4 py-2 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                          style={{ background: "linear-gradient(120deg, #5146a5, #7668d0)" }}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Request document</span>
                        </button>
                      </div>

                      {filteredDocuments.length > 0 ? (
                        <div className="space-y-3">
                          {filteredDocuments.map((doc) => {
                            const draft = docDrafts[doc.id] || {
                              availability: doc.availability || "Not available",
                              user_comment: doc.user_comment || "",
                              provider_comment: doc.provider_comment || "",
                              file_name: doc.file_name || "",
                              decision_comment: doc.decision_comment || "",
                              decisionError: "",
                            };
                            const badgeType =
                              doc.status === "Verified"
                                ? "green"
                                : doc.status === "Rejected"
                                ? "red"
                                : doc.status === "Uploaded"
                                ? "purple"
                                : "amber";
                            return (
                              <div
                                key={doc.id}
                                className="rounded-[13px] border border-[#e9e7f1] p-4 bg-[#fcfbfe] space-y-3"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div>
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <h4 className="text-sm font-extrabold text-[#302a69]">{doc.name}</h4>
                                      <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${getBadgeClass(badgeType)}`}>
                                        {doc.status}
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-[#675f80] mt-0.5">
                                      Target date: <strong>{doc.requested_by_date || "ASAP"}</strong>
                                      {draft.file_name && (
                                        <>
                                          {" "}· Vault file: <strong className="text-[#5146a5]">{draft.file_name}</strong>
                                        </>
                                      )}
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <input
                                      ref={(el) => { fileInputsRef.current[doc.id] = el; }}
                                      type="file"
                                      className="hidden"
                                      onChange={(e) => {
                                        const f = e.target.files?.[0];
                                        if (f) {
                                          updateDocDraft(doc.id, { file_name: f.name });
                                          handleSaveDocMeta(doc, f.name);
                                        }
                                      }}
                                    />
                                    <button
                                      type="button"
                                      onClick={() => fileInputsRef.current[doc.id]?.click()}
                                      className="px-3 py-1.5 rounded-lg border border-[#e9e7f1] bg-white text-xs font-bold text-[#302a69] hover:border-[#5146a5] inline-flex items-center gap-1.5 cursor-pointer"
                                    >
                                      <FileUp className="w-3.5 h-3.5 text-[#5146a5]" />
                                      <span>Attach file</span>
                                    </button>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                                  <div>
                                    <label className="text-[10.5px] font-bold text-[#675f80] block mb-1">Availability</label>
                                    <select
                                      value={draft.availability}
                                      onChange={(e) => updateDocDraft(doc.id, { availability: e.target.value })}
                                      className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1] bg-white font-semibold text-[#302a69] outline-none focus:border-[#5146a5]"
                                    >
                                      <option value="Available">Available</option>
                                      <option value="Partially available">Partially available</option>
                                      <option value="Not available">Not available</option>
                                    </select>
                                  </div>

                                  <div>
                                    <label className="text-[10.5px] font-bold text-[#675f80] block mb-1">User comment</label>
                                    <input
                                      type="text"
                                      value={draft.user_comment}
                                      onChange={(e) => updateDocDraft(doc.id, { user_comment: e.target.value })}
                                      placeholder="Applicant note..."
                                      className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1] bg-white text-[#302a69] outline-none focus:border-[#5146a5]"
                                    />
                                  </div>

                                  <div>
                                    <label className="text-[10.5px] font-bold text-[#675f80] block mb-1">
                                      Provider comment / decision reason *
                                    </label>
                                    <input
                                      type="text"
                                      value={draft.decision_comment || draft.provider_comment}
                                      onChange={(e) =>
                                        updateDocDraft(doc.id, {
                                          provider_comment: e.target.value,
                                          decision_comment: e.target.value,
                                          decisionError: "",
                                        })
                                      }
                                      placeholder="Required before Approve / Review / Refuse..."
                                      className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1] bg-white text-[#302a69] outline-none focus:border-[#5146a5]"
                                    />
                                  </div>
                                </div>

                                {draft.decisionError && (
                                  <p className="text-[11px] font-bold text-[#b63849]">{draft.decisionError}</p>
                                )}

                                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#e9e7f1]">
                                  <button
                                    type="button"
                                    disabled={actionBusy}
                                    onClick={() => handleSaveDocMeta(doc)}
                                    className="px-3.5 py-1.5 rounded-lg bg-[#eeebff] text-[#5146a5] hover:bg-[#e1dcff] text-xs font-bold cursor-pointer"
                                  >
                                    Save details
                                  </button>

                                  <div className="flex flex-wrap items-center gap-2">
                                    <button
                                      type="button"
                                      disabled={actionBusy}
                                      onClick={() => handleDocDecision(doc, "Approved")}
                                      className="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer bg-[#e6f8f0] text-[#117451] border border-[#c8eddd]"
                                    >
                                      Approve
                                    </button>
                                    <button
                                      type="button"
                                      disabled={actionBusy}
                                      onClick={() => handleDocDecision(doc, "Review required")}
                                      className="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer bg-[#fff4e6] text-[#995b0c] border border-[#f5dfbd]"
                                    >
                                      Review
                                    </button>
                                    <button
                                      type="button"
                                      disabled={actionBusy}
                                      onClick={() => handleDocDecision(doc, "Refused")}
                                      className="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer bg-[#fff0f1] text-[#b63849] border border-[#f5d1d5]"
                                    >
                                      Refuse
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="p-8 text-center rounded-xl bg-[#faf9fe] border border-[#e9e7f1] text-xs text-[#675f80]">
                          No documents match this filter. Click <strong>+ Request document</strong> to ask the applicant for required records.
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 4. TERMS & CONSENT */}
                {activeNav === "terms" && (
                  <div className="space-y-4">
                    {/* Mutual Status Banner */}
                    <div
                      style={cardStyle}
                      className={`p-4 flex flex-wrap items-center justify-between gap-2 ${
                        mutualAccepted ? "border-[#c8eddd] bg-[#f4fcf8]" : ""
                      }`}
                    >
                      <div>
                        <div className="text-xs font-extrabold text-[#302a69]">
                          Mutual Agreement Status
                        </div>
                        <p className="text-xs text-[#675f80] mt-0.5">
                          {mutualAccepted
                            ? "Both Visa Seeker and Service Provider have accepted Visa Assistance Terms v1.0."
                            : "Waiting for both parties to record mutual consent on Visa Assistance Service Terms."}
                        </p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${getBadgeClass(mutualAccepted ? "green" : "amber")}`}>
                        {mutualAccepted ? "Mutually Executed" : "Consent Pending"}
                      </span>
                    </div>

                    {/* 12-Point Service Terms */}
                    <div style={cardStyle} className="p-5 sm:p-6 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-extrabold text-[#302a69]">
                          12-Point Visa Assistance Service Terms
                        </h3>
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${getBadgeClass("purple")}`}>
                          Version {consent?.agreement_version || "1.0"}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs text-[#4b4268] leading-relaxed">
                        {VISA_SERVICE_TERMS_12.map((clause, idx) => (
                          <div key={idx} className="p-3 rounded-xl bg-[#faf9fe] border border-[#e9e7f1]">
                            {clause}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Two Consent Boxes */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Visa Seeker Consent */}
                      <div style={cardStyle} className="p-5 space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-extrabold text-[#302a69]">Visa Seeker Consent</h4>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${getBadgeClass(consent?.applicant_accepted ? "green" : "amber")}`}>
                            {consent?.applicant_accepted ? "Accepted" : "Pending"}
                          </span>
                        </div>
                        <label className="flex items-start gap-2.5 text-xs text-[#675f80] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={applicantCheckDraft}
                            onChange={(e) => setApplicantCheckDraft(e.target.checked)}
                            className="mt-0.5 accent-[#5146a5] w-4 h-4 cursor-pointer"
                          />
                          <span>Applicant confirms reading and accepting all 12-point service terms &amp; milestone schedule.</span>
                        </label>
                        {consent?.applicant_accepted_at && (
                          <p className="text-[11px] font-bold text-[#117451]">
                            Recorded: {fmtTimestamp(consent.applicant_accepted_at)}
                          </p>
                        )}
                        <button
                          type="button"
                          disabled={actionBusy || !applicantCheckDraft}
                          onClick={() => handleRecordConsent("applicant", true)}
                          className="px-4 py-2 rounded-xl text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                          style={{ background: "linear-gradient(120deg, #5146a5, #7668d0)" }}
                        >
                          Record consent
                        </button>
                      </div>

                      {/* Service Provider Consent */}
                      <div style={cardStyle} className="p-5 space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-extrabold text-[#302a69]">Service Provider Consent</h4>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${getBadgeClass(consent?.provider_accepted ? "green" : "amber")}`}>
                            {consent?.provider_accepted ? "Accepted" : "Pending"}
                          </span>
                        </div>
                        <label className="flex items-start gap-2.5 text-xs text-[#675f80] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={providerCheckDraft}
                            onChange={(e) => setProviderCheckDraft(e.target.checked)}
                            className="mt-0.5 accent-[#5146a5] w-4 h-4 cursor-pointer"
                          />
                          <span>Service provider agrees to execute listed deliverables, document reviews &amp; AbroadZen commission structure.</span>
                        </label>
                        {consent?.provider_accepted_at && (
                          <p className="text-[11px] font-bold text-[#117451]">
                            Recorded: {fmtTimestamp(consent.provider_accepted_at)}
                          </p>
                        )}
                        <button
                          type="button"
                          disabled={actionBusy || !providerCheckDraft}
                          onClick={() => handleRecordConsent("provider", true)}
                          className="px-4 py-2 rounded-xl text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                          style={{ background: "linear-gradient(120deg, #5146a5, #7668d0)" }}
                        >
                          Record consent
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* 5. DISPUTES */}
                {activeNav === "disputes" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                      <div style={cardStyle} className="p-4">
                        <div className="text-[11px] font-bold text-[#675f80] uppercase tracking-wider">Total Disputes</div>
                        <div className="text-xl font-extrabold text-[#302a69] mt-1">{disputeStats.total}</div>
                      </div>
                      <div style={cardStyle} className="p-4">
                        <div className="text-[11px] font-bold text-[#675f80] uppercase tracking-wider">Open</div>
                        <div className="text-xl font-extrabold text-[#b63849] mt-1">{disputeStats.open}</div>
                      </div>
                      <div style={cardStyle} className="p-4">
                        <div className="text-[11px] font-bold text-[#675f80] uppercase tracking-wider">Resolved</div>
                        <div className="text-xl font-extrabold text-[#117451] mt-1">{disputeStats.resolved}</div>
                      </div>
                      <div style={cardStyle} className="p-4">
                        <div className="text-[11px] font-bold text-[#675f80] uppercase tracking-wider">Response Target</div>
                        <div className="text-sm font-extrabold text-[#302a69] mt-2">2 business days</div>
                      </div>
                    </div>

                    <div style={cardStyle} className="p-5 sm:p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-base font-extrabold text-[#302a69]">Case Disputes &amp; Resolution</h3>
                          <p className="text-xs text-[#675f80]">Log formal issues, exchange evidence comments, and mark resolution status.</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowRaiseDispute(true)}
                          className="px-4 py-2 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          style={{ background: "linear-gradient(120deg, #5146a5, #7668d0)" }}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Raise a dispute</span>
                        </button>
                      </div>

                      {disputes.length > 0 ? (
                        <div className="space-y-3">
                          {disputes.map((d) => {
                            const isResolved = d.status === "Resolved";
                            return (
                              <div key={d.id} className="rounded-[13px] border border-[#e9e7f1] p-4 bg-[#fcfbfe] space-y-3">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <div>
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold ${getBadgeClass("purple")}`}>
                                        {d.dispute_code}
                                      </span>
                                      <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${getBadgeClass(isResolved ? "green" : "red")}`}>
                                        {d.status}
                                      </span>
                                      <span className="text-[11px] font-semibold text-[#675f80]">{d.category}</span>
                                    </div>
                                    <h4 className="text-sm font-extrabold text-[#302a69] mt-1">{d.subject}</h4>
                                    <p className="text-xs text-[#4b4268] mt-1">{d.detail}</p>
                                    <p className="text-[10.5px] text-[#675f80] mt-1">
                                      Raised by <strong>{d.raised_by}</strong> · {fmtTimestamp(d.raised_at)}
                                    </p>
                                  </div>

                                  <button
                                    type="button"
                                    disabled={actionBusy}
                                    onClick={() => handleToggleDisputeStatus(d)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                                      isResolved
                                        ? "bg-[#fff4e6] text-[#995b0c] border-[#f5dfbd]"
                                        : "bg-[#e6f8f0] text-[#117451] border-[#c8eddd]"
                                    }`}
                                  >
                                    {isResolved ? "Reopen" : "Mark resolved"}
                                  </button>
                                </div>

                                {/* Comment Thread */}
                                {Array.isArray(d.comments) && d.comments.length > 0 && (
                                  <div className="space-y-1.5 pl-3 border-l-2 border-[#e9e7f1]">
                                    {d.comments.map((cm: any) => (
                                      <div key={cm.id} className="bg-white border border-[#e9e7f1] rounded-lg px-3 py-2 text-xs">
                                        <span className="font-bold text-[#5146a5]">{cm.author_role}:</span>{" "}
                                        <span className="text-[#302a69]">{cm.comment_text}</span>
                                        <span className="block text-[10px] text-[#675f80] mt-0.5">{fmtTimestamp(cm.created_at)}</span>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                <div className="flex gap-2">
                                  <input
                                    type="text"
                                    value={commentDrafts[d.id] || ""}
                                    onChange={(e) => setCommentDrafts((prev) => ({ ...prev, [d.id]: e.target.value }))}
                                    placeholder="Write response or resolution note..."
                                    className="flex-1 px-3 py-2 rounded-lg border border-[#e9e7f1] bg-white text-xs text-[#302a69] outline-none focus:border-[#5146a5]"
                                  />
                                  <button
                                    type="button"
                                    disabled={actionBusy || !(commentDrafts[d.id] || "").trim()}
                                    onClick={() => handleAddDisputeComment(d)}
                                    className="px-3.5 py-2 rounded-lg bg-[#eeebff] text-[#5146a5] hover:bg-[#e1dcff] text-xs font-bold cursor-pointer disabled:opacity-50"
                                  >
                                    Add comment
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="p-8 text-center rounded-xl bg-[#faf9fe] border border-[#e9e7f1] text-xs text-[#675f80]">
                          Zero active disputes on this booking case.
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 6. ACTIVITY LOG */}
                {activeNav === "activity" && (
                  <div style={cardStyle} className="p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-base font-extrabold text-[#302a69]">Case Activity Log</h3>
                        <p className="text-xs text-[#675f80]">Immutable Neon DB audit trail of workflow, cost, document, consent &amp; dispute actions.</p>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${getBadgeClass("purple")}`}>
                        {activity.length} events
                      </span>
                    </div>

                    {activity.length > 0 ? (
                      <div className="space-y-2.5">
                        {activity.map((ev) => (
                          <div key={ev.id} className="flex items-start justify-between gap-3 p-3 rounded-xl bg-[#faf9fe] border border-[#e9e7f1] text-xs">
                            <div className="space-y-0.5">
                              <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${getBadgeClass("purple")}`}>
                                {ev.actor_role}
                              </span>
                              <p className="font-semibold text-[#302a69] mt-1">{ev.action_text}</p>
                            </div>
                            <span className="text-[11px] text-[#675f80] whitespace-nowrap">{fmtTimestamp(ev.created_at)}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#675f80] text-center py-6">No activity recorded yet.</p>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* ── MODALS ──────────────────────────────────────────────────────────── */}
      {showCreateCaseModal && (
        <div className="fixed inset-0 z-50 bg-[#24204f]/60 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setShowCreateCaseModal(false)}>
          <div style={cardStyle} className="w-full max-w-md p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#302a69]">Open New Visa Case</h3>
              <button type="button" onClick={() => setShowCreateCaseModal(false)} className="text-[#675f80] cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleCreateCase} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-[#302a69] block mb-1">Applicant Full Name *</label>
                <input required value={newCaseApplicant} onChange={(e) => setNewCaseApplicant(e.target.value)} placeholder="e.g. Rohan Sharma" className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]" />
              </div>
              <div>
                <label className="font-bold text-[#302a69] block mb-1">Applicant Email (for notifications)</label>
                <input type="email" value={newCaseEmail} onChange={(e) => setNewCaseEmail(e.target.value)} placeholder="applicant@example.com" className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-[#302a69] block mb-1">Phone</label>
                  <input value={newCasePhone} onChange={(e) => setNewCasePhone(e.target.value)} placeholder="+91..." className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]" />
                </div>
                <div>
                  <label className="font-bold text-[#302a69] block mb-1">Visa Route *</label>
                  <input required value={newCaseCategory} onChange={(e) => setNewCaseCategory(e.target.value)} placeholder="Study / Work / PR" className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowCreateCaseModal(false)} className="px-4 py-2 rounded-lg border border-[#e9e7f1] font-bold text-[#675f80] cursor-pointer">Cancel</button>
                <button type="submit" disabled={actionBusy} className="px-4 py-2 rounded-lg text-white font-bold cursor-pointer" style={{ background: "linear-gradient(120deg, #5146a5, #7668d0)" }}>Create Case</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddMilestone && (
        <div className="fixed inset-0 z-50 bg-[#24204f]/60 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setShowAddMilestone(false)}>
          <div style={cardStyle} className="w-full max-w-md p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#302a69]">Add Custom Milestone</h3>
              <button type="button" onClick={() => setShowAddMilestone(false)} className="text-[#675f80] cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleAddMilestone} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-[#302a69] block mb-1">Milestone Title *</label>
                <input required value={newMilestoneName} onChange={(e) => setNewMilestoneName(e.target.value)} placeholder="e.g. LMIA Employer Verification" className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]" />
              </div>
              <div>
                <label className="font-bold text-[#302a69] block mb-1">Description</label>
                <textarea rows={2} value={newMilestoneDesc} onChange={(e) => setNewMilestoneDesc(e.target.value)} placeholder="Stage details..." className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]" />
              </div>
              <div>
                <label className="font-bold text-[#302a69] block mb-1">Owner</label>
                <select value={newMilestoneOwner} onChange={(e) => setNewMilestoneOwner(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]">
                  <option value="Provider">Provider</option>
                  <option value="Applicant">Applicant</option>
                  <option value="Applicant & Provider">Applicant &amp; Provider</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddMilestone(false)} className="px-4 py-2 rounded-lg border border-[#e9e7f1] font-bold text-[#675f80] cursor-pointer">Cancel</button>
                <button type="submit" disabled={actionBusy} className="px-4 py-2 rounded-lg text-white font-bold cursor-pointer" style={{ background: "linear-gradient(120deg, #5146a5, #7668d0)" }}>Save Milestone</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddCost && (
        <div className="fixed inset-0 z-50 bg-[#24204f]/60 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setShowAddCost(false)}>
          <div style={cardStyle} className="w-full max-w-md p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#302a69]">Add Cost Item</h3>
              <button type="button" onClick={() => setShowAddCost(false)} className="text-[#675f80] cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleAddCost} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-[#302a69] block mb-1">Description *</label>
                <input required value={newCostName} onChange={(e) => setNewCostName(e.target.value)} placeholder="e.g. Embassy Visa Filing Fee" className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-[#302a69] block mb-1">Payee</label>
                  <input value={newCostPayee} onChange={(e) => setNewCostPayee(e.target.value)} placeholder="Provider / Embassy" className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]" />
                </div>
                <div>
                  <label className="font-bold text-[#302a69] block mb-1">Amount (INR) *</label>
                  <input required type="number" min="0" step="0.01" value={newCostAmount} onChange={(e) => setNewCostAmount(e.target.value)} placeholder="15000" className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]" />
                </div>
              </div>
              <div>
                <label className="font-bold text-[#302a69] block mb-1">Cost Type</label>
                <select value={newCostType} onChange={(e) => setNewCostType(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]">
                  <option value="Provider fee">Provider fee</option>
                  <option value="Government fee">Government fee</option>
                  <option value="Third-party">Third-party</option>
                  <option value="Tax">Tax</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-[#302a69] block mb-1">Notes</label>
                <input value={newCostNote} onChange={(e) => setNewCostNote(e.target.value)} placeholder="Optional payment note" className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddCost(false)} className="px-4 py-2 rounded-lg border border-[#e9e7f1] font-bold text-[#675f80] cursor-pointer">Cancel</button>
                <button type="submit" disabled={actionBusy} className="px-4 py-2 rounded-lg text-white font-bold cursor-pointer" style={{ background: "linear-gradient(120deg, #5146a5, #7668d0)" }}>Add Cost</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddPayment && (
        <div className="fixed inset-0 z-50 bg-[#24204f]/60 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setShowAddPayment(false)}>
          <div style={cardStyle} className="w-full max-w-md p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#302a69]">Add Payment Item</h3>
              <button type="button" onClick={() => setShowAddPayment(false)} className="text-[#675f80] cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleAddPayment} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-[#302a69] block mb-1">Milestone Description *</label>
                <input required value={newPayName} onChange={(e) => setNewPayName(e.target.value)} placeholder="e.g. Tranche 2 — Application Dossier Ready" className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]" />
              </div>
              <div>
                <label className="font-bold text-[#302a69] block mb-1">Trigger Condition</label>
                <input value={newPayTrigger} onChange={(e) => setNewPayTrigger(e.target.value)} placeholder="e.g. Document Quality Review Approved" className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-[#302a69] block mb-1">Amount (INR) *</label>
                  <input required type="number" min="0" step="0.01" value={newPayAmount} onChange={(e) => setNewPayAmount(e.target.value)} placeholder="12000" className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]" />
                </div>
                <div>
                  <label className="font-bold text-[#302a69] block mb-1">Due Date</label>
                  <input value={newPayDueDate} onChange={(e) => setNewPayDueDate(e.target.value)} placeholder="e.g. 25 Dec 2026" className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddPayment(false)} className="px-4 py-2 rounded-lg border border-[#e9e7f1] font-bold text-[#675f80] cursor-pointer">Cancel</button>
                <button type="submit" disabled={actionBusy} className="px-4 py-2 rounded-lg text-white font-bold cursor-pointer" style={{ background: "linear-gradient(120deg, #5146a5, #7668d0)" }}>Save Payment</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showRequestDoc && (
        <div className="fixed inset-0 z-50 bg-[#24204f]/60 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setShowRequestDoc(false)}>
          <div style={cardStyle} className="w-full max-w-md p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#302a69]">Request Document</h3>
              <button type="button" onClick={() => setShowRequestDoc(false)} className="text-[#675f80] cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleRequestDocument} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-[#302a69] block mb-1">Document Name *</label>
                <input required value={newDocName} onChange={(e) => setNewDocName(e.target.value)} placeholder="e.g. 6-Month Bank Statement (Signed)" className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]" />
              </div>
              <div>
                <label className="font-bold text-[#302a69] block mb-1">Requested By Date</label>
                <input value={newDocDueDate} onChange={(e) => setNewDocDueDate(e.target.value)} placeholder="e.g. 24 Dec 2026" className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]" />
              </div>
              <div>
                <label className="font-bold text-[#302a69] block mb-1">Provider Instructions</label>
                <textarea rows={2} value={newDocProviderComment} onChange={(e) => setNewDocProviderComment(e.target.value)} placeholder="Clear PDF scan required with bank stamp..." className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowRequestDoc(false)} className="px-4 py-2 rounded-lg border border-[#e9e7f1] font-bold text-[#675f80] cursor-pointer">Cancel</button>
                <button type="submit" disabled={actionBusy} className="px-4 py-2 rounded-lg text-white font-bold cursor-pointer" style={{ background: "linear-gradient(120deg, #5146a5, #7668d0)" }}>Send Request</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showRaiseDispute && (
        <div className="fixed inset-0 z-50 bg-[#24204f]/60 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setShowRaiseDispute(false)}>
          <div style={cardStyle} className="w-full max-w-md p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#302a69]">Raise a Case Dispute</h3>
              <button type="button" onClick={() => setShowRaiseDispute(false)} className="text-[#675f80] cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleRaiseDispute} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-[#302a69] block mb-1">Category</label>
                  <select value={newDisputeCat} onChange={(e) => setNewDisputeCat(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]">
                    <option value="Milestone Delivery">Milestone Delivery</option>
                    <option value="Fee & Billing">Fee &amp; Billing</option>
                    <option value="Document Quality">Document Quality</option>
                    <option value="Timeline Delay">Timeline Delay</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-[#302a69] block mb-1">Raised By</label>
                  <select value={newDisputeRole} onChange={(e) => setNewDisputeRole(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]">
                    <option value="Service Provider">Service Provider</option>
                    <option value="Applicant">Applicant</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-bold text-[#302a69] block mb-1">Subject *</label>
                <input required value={newDisputeSub} onChange={(e) => setNewDisputeSub(e.target.value)} placeholder="Short issue summary..." className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]" />
              </div>
              <div>
                <label className="font-bold text-[#302a69] block mb-1">Details *</label>
                <textarea required rows={3} value={newDisputeDetail} onChange={(e) => setNewDisputeDetail(e.target.value)} placeholder="Describe the issue and requested resolution..." className="w-full px-3 py-2 rounded-lg border border-[#e9e7f1]" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowRaiseDispute(false)} className="px-4 py-2 rounded-lg border border-[#e9e7f1] font-bold text-[#675f80] cursor-pointer">Cancel</button>
                <button type="submit" disabled={actionBusy} className="px-4 py-2 rounded-lg text-white font-bold cursor-pointer" style={{ background: "linear-gradient(120deg, #5146a5, #7668d0)" }}>Submit Dispute</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
