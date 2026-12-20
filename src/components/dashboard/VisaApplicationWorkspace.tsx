import React, { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileText,
  FileUp,
  IndianRupee,
  Lock,
  MessageSquare,
  Plus,
  RefreshCw,
  Scale,
  Send,
  ShieldCheck,
  Trash2,
  Unlock,
  X,
} from "lucide-react";

type TabKey = "requirements" | "workflow" | "costs" | "documents" | "terms" | "disputes" | "activity";

export interface BookingSummary {
  id: number;
  seeker_id?: number | null;
  seeker_name?: string;
  seeker_email?: string;
  seeker_phone?: string;
  visa_category?: string;
  status?: string;
  case_status?: string;
  payment_status?: string;
  escrow_status?: string;
  requirement_status?: string | null;
  requirement_title?: string | null;
  details?: string;
  created_at?: string;
}

interface RequirementRecord {
  id: number;
  booking_id: number;
  provider_id: number;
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
  status: "pending" | "progress" | "done" | string;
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
  status: "Pending" | "Paid" | string;
}

interface DocumentItem {
  id: number;
  name: string;
  requested_by_date: string;
  availability: string;
  user_comment?: string | null;
  provider_comment?: string | null;
  status: "Requested" | "Uploaded" | "Verified" | "Rejected" | string;
  file_name?: string | null;
  file_url?: string | null;
  file_size?: number | null;
  mime_type?: string | null;
  decision_comment?: string | null;
  updated_at?: string;
}

interface ConsentRecord {
  id: number;
  booking_id: number;
  applicant_accepted: boolean;
  applicant_accepted_at?: string | null;
  provider_accepted: boolean;
  provider_accepted_at?: string | null;
  agreement_version: string;
}

interface DisputeComment {
  id: number;
  dispute_id: number;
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

interface WorkspaceBundle {
  booking: BookingSummary;
  case_status: string;
  requirements: RequirementRecord | null;
  workflow: WorkflowMilestone[];
  costs: CostItem[];
  payments: PaymentItem[];
  documents: DocumentItem[];
  consent: ConsentRecord | null;
  disputes: DisputeItem[];
  activity: ActivityLogItem[];
  bookingPaymentMilestones?: Array<{
    id: number;
    step_order: number;
    title: string;
    percentage: number;
    amount: number;
    status: string;
    released_at?: string | null;
  }>;
}

interface Props {
  initialBookingId?: number | null;
  onCaseCountChange?: (count: number) => void;
}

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

const AZ_CARD = "bg-white/95 backdrop-blur-md border border-[#dccaf7]/70 rounded-[24px] shadow-[0_8px_28px_-10px_rgba(67,15,122,0.08)]";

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

function statusBadgeMeta(caseStatus?: string) {
  switch (caseStatus) {
    case "in_progress":
      return {
        label: "Active & Unlocked",
        cls: "bg-[#e2f7ee] text-[#008f5a] border-[#00b070]/30",
        Icon: Unlock,
      };
    case "awaiting_user_approval":
      return {
        label: "Waiting for User Approval (Locked)",
        cls: "bg-[#f3ebfd] text-[#581db5] border-[#dccaf7]",
        Icon: Lock,
      };
    case "changes_requested":
      return {
        label: "Changes Requested by Applicant (Locked)",
        cls: "bg-rose-50 text-rose-700 border-rose-200",
        Icon: AlertTriangle,
      };
    default:
      return {
        label: "Requirements Pending",
        cls: "bg-amber-50 text-amber-800 border-amber-200",
        Icon: Lock,
      };
  }
}

export const VisaApplicationWorkspace: React.FC<Props> = ({
  initialBookingId,
  onCaseCountChange,
}) => {
  const [cases, setCases] = useState<BookingSummary[]>([]);
  const [selectedBookingId, setSelectedBookingId] = useState<number | null>(initialBookingId || null);
  const [bundle, setBundle] = useState<WorkspaceBundle | null>(null);
  const [loadingCases, setLoadingCases] = useState(true);
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("requirements");
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  // Create New Case modal
  const [showNewCaseModal, setShowNewCaseModal] = useState(false);
  const [newCaseForm, setNewCaseForm] = useState({
    seeker_name: "",
    seeker_email: "",
    seeker_phone: "",
    visa_category: "Work Permit",
    details: "",
  });

  // Step 1: Requirements submission form
  const [reqTitle, setReqTitle] = useState("");
  const [reqInstructions, setReqInstructions] = useState("");
  const [reqTimeline, setReqTimeline] = useState("");
  const [reqItems, setReqItems] = useState<string[]>([""]);

  // Step 2: Workflow add/note state
  const [showAddMilestone, setShowAddMilestone] = useState(false);
  const [newMilestone, setNewMilestone] = useState({ name: "", description: "", owner: "Provider" });
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [editingNoteVal, setEditingNoteVal] = useState("");

  // Step 3: Cost & Payment modals
  const [showAddCost, setShowAddCost] = useState(false);
  const [newCost, setNewCost] = useState({
    name: "",
    payee: "Consultant Firm",
    amount: "",
    cost_type: "Provider fee",
    note: "",
  });
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [newPayment, setNewPayment] = useState({
    name: "",
    trigger_condition: "",
    amount: "",
    due_date: "",
  });

  // Step 4: Documents Vault
  const [docFilter, setDocFilter] = useState<string>("All");
  const [showRequestDoc, setShowRequestDoc] = useState(false);
  const [newDoc, setNewDoc] = useState({
    name: "",
    requested_by_date: "",
    provider_comment: "",
  });
  const [docDrafts, setDocDrafts] = useState<
    Record<number, { provider_comment: string; decision_comment: string; file_name: string }>
  >({});

  // Step 5: Consent checkbox
  const [providerConsentChecked, setProviderConsentChecked] = useState(false);

  // Step 6: Disputes
  const [showRaiseDispute, setShowRaiseDispute] = useState(false);
  const [newDispute, setNewDispute] = useState({
    category: "Milestone Delivery",
    subject: "",
    detail: "",
  });
  const [disputeCommentDrafts, setDisputeCommentDrafts] = useState<Record<number, string>>({});

  const notifyToast = useCallback((type: "ok" | "err", msg: string) => {
    setToast({ type, msg });
    window.setTimeout(() => setToast(null), 4200);
  }, []);

  const syncReqFormFromBundle = useCallback((req: RequirementRecord | null) => {
    if (req) {
      setReqTitle(req.title || "");
      setReqInstructions(req.instructions || "");
      setReqTimeline(req.estimated_timeline || "");
      setReqItems(
        Array.isArray(req.required_items) && req.required_items.length > 0
          ? req.required_items
          : [""]
      );
    } else {
      setReqTitle("");
      setReqInstructions("");
      setReqTimeline("");
      setReqItems([""]);
    }
  }, []);

  const fetchCases = useCallback(async (): Promise<BookingSummary[]> => {
    setLoadingCases(true);
    try {
      const res = await fetch("/api/provider/cases", { credentials: "include" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to load cases");
      }
      const list: BookingSummary[] = data.cases || [];
      setCases(list);
      if (onCaseCountChange) onCaseCountChange(list.length);
      return list;
    } catch (err: any) {
      notifyToast("err", err?.message || "Could not load bookings.");
      return [];
    } finally {
      setLoadingCases(false);
    }
  }, [notifyToast, onCaseCountChange]);

  const fetchWorkspace = useCallback(
    async (bookingId: number) => {
      setLoadingWorkspace(true);
      try {
        const res = await fetch(`/api/provider/cases/${bookingId}/workspace`, {
          credentials: "include",
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to load case workspace");
        }
        setBundle(data);
        syncReqFormFromBundle(data.requirements || null);
        setProviderConsentChecked(Boolean(data.consent?.provider_accepted));

        const initialDocDrafts: Record<
          number,
          { provider_comment: string; decision_comment: string; file_name: string }
        > = {};
        for (const d of data.documents || []) {
          initialDocDrafts[d.id] = {
            provider_comment: d.provider_comment || "",
            decision_comment: d.decision_comment || "",
            file_name: d.file_name || "",
          };
        }
        setDocDrafts(initialDocDrafts);
      } catch (err: any) {
        notifyToast("err", err?.message || "Could not load case workspace.");
      } finally {
        setLoadingWorkspace(false);
      }
    },
    [notifyToast, syncReqFormFromBundle]
  );

  useEffect(() => {
    (async () => {
      const list = await fetchCases();
      const targetId =
        initialBookingId && list.some((c) => c.id === initialBookingId)
          ? initialBookingId
          : list[0]?.id || null;
      if (targetId) {
        setSelectedBookingId(targetId);
        const targetItem = list.find((c) => c.id === targetId);
        if (targetItem && targetItem.case_status === "in_progress") {
          setActiveTab("workflow");
        } else {
          setActiveTab("requirements");
        }
        await fetchWorkspace(targetId);
      }
    })();
  }, []);

  useEffect(() => {
    if (!initialBookingId || initialBookingId <= 0 || initialBookingId === selectedBookingId) return;
    fetchCases().then((list) => {
      const match = list.find((c) => c.id === initialBookingId);
      if (match) {
        setSelectedBookingId(initialBookingId);
        setActiveTab(match.case_status === "in_progress" ? "workflow" : "requirements");
        fetchWorkspace(initialBookingId);
      }
    });
  }, [initialBookingId]);

  const handleSelectBooking = async (id: number) => {
    setSelectedBookingId(id);
    await fetchWorkspace(id);
  };

  const caseStatus = bundle?.case_status || "provider_requirements_pending";
  const isUnlocked = caseStatus === "in_progress";
  const statusMeta = statusBadgeMeta(caseStatus);

  // Derived cost/payment stats
  const costStats = useMemo(() => {
    const costs = bundle?.costs || [];
    const payments = bundle?.payments || [];
    const totalEstimated = costs.reduce((acc, c) => acc + (Number(c.amount) || 0), 0);
    const totalPaid = payments
      .filter((p) => p.status === "Paid")
      .reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
    const totalScheduled = payments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
    const baseTotal = totalScheduled > 0 ? Math.max(totalEstimated, totalScheduled) : totalEstimated;
    const balanceDue = Math.max(0, baseTotal - totalPaid);
    const nextPending = payments.find((p) => p.status !== "Paid");
    return {
      totalEstimated: baseTotal,
      totalPaid,
      balanceDue,
      nextTrigger: nextPending ? `${nextPending.name} (${fmtINR(nextPending.amount)})` : "None pending",
    };
  }, [bundle?.costs, bundle?.payments]);

  // Derived doc stats
  const docStats = useMemo(() => {
    const docs = bundle?.documents || [];
    return {
      total: docs.length,
      uploaded: docs.filter((d) => d.status === "Uploaded").length,
      pendingUser: docs.filter((d) => d.status === "Requested" || d.status === "Rejected").length,
      verified: docs.filter((d) => d.status === "Verified").length,
    };
  }, [bundle?.documents]);

  const filteredDocs = useMemo(() => {
    const docs = bundle?.documents || [];
    if (docFilter === "All") return docs;
    return docs.filter((d) => d.status === docFilter);
  }, [bundle?.documents, docFilter]);

  const workflowProgress = useMemo(() => {
    const wf = bundle?.workflow || [];
    const doneCount = wf.filter((m) => m.status === "done").length;
    const pct = wf.length > 0 ? Math.round((doneCount / wf.length) * 100) : 0;
    return { doneCount, total: wf.length, pct };
  }, [bundle?.workflow]);

  // Handlers
  const handleCreateNewCase = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyKey("create-case");
    try {
      const res = await fetch("/api/provider/cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(newCaseForm),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to create case");
      setShowNewCaseModal(false);
      setNewCaseForm({
        seeker_name: "",
        seeker_email: "",
        seeker_phone: "",
        visa_category: "Work Permit",
        details: "",
      });
      await fetchCases();
      setSelectedBookingId(data.case.id);
      await fetchWorkspace(data.case.id);
      notifyToast("ok", "New case created. Submit requirements to initiate applicant approval.");
    } catch (err: any) {
      notifyToast("err", err?.message || "Failed to create case.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleSubmitRequirements = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingId) return;
    const cleanedItems = reqItems.map((i) => i.trim()).filter(Boolean);
    if (!reqTitle.trim() || !reqInstructions.trim() || cleanedItems.length === 0) {
      notifyToast("err", "Requirement title, instructions, and at least 1 required item are required.");
      return;
    }

    setBusyKey("submit-req");
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/requirements`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title: reqTitle.trim(),
          instructions: reqInstructions.trim(),
          required_items: cleanedItems,
          estimated_timeline: reqTimeline.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to submit requirements");
      await fetchCases();
      await fetchWorkspace(selectedBookingId);
      notifyToast("ok", "Requirements submitted! Applicant notified for approval.");
    } catch (err: any) {
      notifyToast("err", err?.message || "Could not submit requirements.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleToggleMilestone = async (m: WorkflowMilestone) => {
    if (!selectedBookingId || !isUnlocked) return;
    setBusyKey(`wf-${m.id}`);
    try {
      const nextStatus = m.status === "done" ? "pending" : "done";
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/workflow/${m.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to update milestone");
      await fetchWorkspace(selectedBookingId);
      notifyToast("ok", nextStatus === "done" ? `Completed "${m.name}".` : `Reopened "${m.name}".`);
    } catch (err: any) {
      notifyToast("err", err?.message || "Update failed.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleSaveMilestoneNote = async (id: number) => {
    if (!selectedBookingId || !isUnlocked) return;
    setBusyKey(`wf-note-${id}`);
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/workflow/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ note: editingNoteVal }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to save note");
      setEditingNoteId(null);
      await fetchWorkspace(selectedBookingId);
      notifyToast("ok", "Milestone note saved.");
    } catch (err: any) {
      notifyToast("err", err?.message || "Failed to save note.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingId || !isUnlocked) return;
    setBusyKey("add-wf");
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/workflow`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(newMilestone),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to add milestone");
      setShowAddMilestone(false);
      setNewMilestone({ name: "", description: "", owner: "Provider" });
      await fetchWorkspace(selectedBookingId);
      notifyToast("ok", "Workflow milestone added.");
    } catch (err: any) {
      notifyToast("err", err?.message || "Failed to add milestone.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleAddCost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingId) return;
    setBusyKey("add-cost");
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/costs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ...newCost, amount: Number(newCost.amount) }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to add cost");
      setShowAddCost(false);
      setNewCost({ name: "", payee: "Consultant Firm", amount: "", cost_type: "Provider fee", note: "" });
      await fetchWorkspace(selectedBookingId);
      notifyToast("ok", "Cost component saved.");
    } catch (err: any) {
      notifyToast("err", err?.message || "Failed to add cost.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingId) return;
    setBusyKey("add-pay");
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/payments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ...newPayment, amount: Number(newPayment.amount) }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to add payment milestone");
      setShowAddPayment(false);
      setNewPayment({ name: "", trigger_condition: "", amount: "", due_date: "" });
      await fetchWorkspace(selectedBookingId);
      notifyToast("ok", "Payment milestone scheduled.");
    } catch (err: any) {
      notifyToast("err", err?.message || "Failed to schedule payment.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleTogglePaymentStatus = async (p: PaymentItem) => {
    if (!selectedBookingId) return;
    setBusyKey(`pay-${p.id}`);
    try {
      const nextStatus = p.status === "Paid" ? "Pending" : "Paid";
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/payments/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to update payment");
      await fetchWorkspace(selectedBookingId);
      notifyToast("ok", `Marked "${p.name}" as ${nextStatus}.`);
    } catch (err: any) {
      notifyToast("err", err?.message || "Failed to update payment.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleRequestDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingId || !isUnlocked) return;
    setBusyKey("req-doc");
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/documents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(newDoc),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to request document");
      setShowRequestDoc(false);
      setNewDoc({ name: "", requested_by_date: "", provider_comment: "" });
      await fetchWorkspace(selectedBookingId);
      notifyToast("ok", "Document request sent to applicant.");
    } catch (err: any) {
      notifyToast("err", err?.message || "Failed to request document.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleUploadDocumentFile = async (docId: number, file: File) => {
    if (!selectedBookingId || !isUnlocked) return;
    setBusyKey(`upload-${docId}`);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`/api/cases/${selectedBookingId}/documents/${docId}/upload`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "File upload failed");
      await fetchWorkspace(selectedBookingId);
      notifyToast("ok", `Uploaded "${file.name}" successfully.`);
    } catch (err: any) {
      notifyToast("err", err?.message || "File upload failed.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleDocumentUpdate = async (docId: number, decision?: "Approved" | "Review required" | "Refused") => {
    if (!selectedBookingId || !isUnlocked) return;
    const draft = docDrafts[docId] || { provider_comment: "", decision_comment: "", file_name: "" };
    if (decision && !draft.decision_comment.trim()) {
      notifyToast("err", "Please enter a written decision reason before saving Approve / Review / Refuse.");
      return;
    }

    setBusyKey(`doc-${docId}`);
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/documents/${docId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          provider_comment: draft.provider_comment,
          file_name: draft.file_name,
          ...(decision ? { decision, decision_comment: draft.decision_comment } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to update document");
      await fetchWorkspace(selectedBookingId);
      notifyToast("ok", decision ? `Decision recorded: ${decision}` : "Document details updated.");
    } catch (err: any) {
      notifyToast("err", err?.message || "Document update failed.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleRecordProviderConsent = async () => {
    if (!selectedBookingId) return;
    setBusyKey("consent");
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/consent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ accepted: providerConsentChecked, agreement_version: "1.0" }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to record consent");
      await fetchWorkspace(selectedBookingId);
      notifyToast("ok", providerConsentChecked ? "Service Provider consent recorded." : "Provider consent withdrawn.");
    } catch (err: any) {
      notifyToast("err", err?.message || "Could not record consent.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleRaiseDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingId) return;
    setBusyKey("raise-dsp");
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/disputes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(newDispute),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to raise dispute");
      setShowRaiseDispute(false);
      setNewDispute({ category: "Milestone Delivery", subject: "", detail: "" });
      await fetchWorkspace(selectedBookingId);
      notifyToast("ok", `Dispute ${data.dispute?.dispute_code || ""} raised.`);
    } catch (err: any) {
      notifyToast("err", err?.message || "Failed to raise dispute.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleToggleDisputeStatus = async (dsp: DisputeItem) => {
    if (!selectedBookingId) return;
    setBusyKey(`dsp-${dsp.id}`);
    try {
      const nextStatus = dsp.status === "Resolved" ? "Open" : "Resolved";
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/disputes/${dsp.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to update dispute");
      await fetchWorkspace(selectedBookingId);
      notifyToast("ok", `Dispute ${dsp.dispute_code} marked ${nextStatus}.`);
    } catch (err: any) {
      notifyToast("err", err?.message || "Dispute update failed.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleAddDisputeComment = async (dspId: number) => {
    if (!selectedBookingId) return;
    const text = (disputeCommentDrafts[dspId] || "").trim();
    if (!text) return;
    setBusyKey(`dsp-c-${dspId}`);
    try {
      const res = await fetch(`/api/provider/cases/${selectedBookingId}/disputes/${dspId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ comment_text: text, author_role: "Service Provider" }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to post comment");
      setDisputeCommentDrafts((prev) => ({ ...prev, [dspId]: "" }));
      await fetchWorkspace(selectedBookingId);
      notifyToast("ok", "Comment added.");
    } catch (err: any) {
      notifyToast("err", err?.message || "Comment failed.");
    } finally {
      setBusyKey(null);
    }
  };

  const workspaceModules: Array<{
    id: TabKey;
    symbol: string;
    label: string;
    locked?: boolean;
    badge?: string | number;
  }> = [
    {
      id: "workflow",
      symbol: "↗",
      label: "Provider workflow",
      locked: !isUnlocked,
      badge: isUnlocked && workflowProgress.total > 0 ? `${workflowProgress.doneCount}/${workflowProgress.total}` : undefined,
    },
    {
      id: "costs",
      symbol: "₹",
      label: "Cost & milestones",
      badge: (bundle?.costs?.length || 0) + (bundle?.payments?.length || 0) || undefined,
    },
    {
      id: "documents",
      symbol: "▤",
      label: "Documents vault",
      locked: !isUnlocked,
      badge: docStats.total || undefined,
    },
    {
      id: "terms",
      symbol: "§",
      label: "Terms & consent",
    },
    {
      id: "disputes",
      symbol: "⚑",
      label: "Disputes",
      badge: (bundle?.disputes?.length || 0) || undefined,
    },
  ];

  const renderPortal = (node: React.ReactNode) =>
    typeof document !== "undefined" ? createPortal(node, document.body) : null;

  return (
    <div className="space-y-5 animate-fade-up" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {/* Portal Toast Notification */}
      {toast &&
        renderPortal(
          <div
            className={`fixed bottom-5 right-5 z-[10000] flex items-center gap-2.5 px-4 py-3 rounded-2xl border shadow-xl text-xs font-bold ${
              toast.type === "ok"
                ? "bg-white border-[#00b070]/40 text-[#008f5a]"
                : "bg-white border-rose-200 text-rose-700"
            }`}
          >
            {toast.type === "ok" ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{toast.msg}</span>
          </div>
        )}

      {/* Case Selector Header Card */}
      <div className={`${AZ_CARD} p-5`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-base sm:text-lg font-extrabold text-[#1b1233]">
                Visa Case Workspace
              </h2>
              {bundle && (
                <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full border ${statusMeta.cls}`}>
                  <statusMeta.Icon className="w-3.5 h-3.5" />
                  {statusMeta.label}
                </span>
              )}
            </div>
            <p className="text-xs text-[#675f80]">
              Submit case requirements first. Once the applicant approves, workflow milestones & document execution unlock.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {cases.length > 0 && (
              <select
                value={selectedBookingId || ""}
                onChange={(e) => handleSelectBooking(Number(e.target.value))}
                className="px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] text-xs font-bold text-[#1b1233] outline-none focus:border-[#581db5] cursor-pointer max-w-[260px]"
              >
                {cases.map((c) => (
                  <option key={c.id} value={c.id}>
                    #{c.id} — {c.seeker_name || c.seeker_email || "Applicant"} ({c.visa_category || "Visa"})
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={() => selectedBookingId && fetchWorkspace(selectedBookingId)}
              disabled={!selectedBookingId || loadingWorkspace}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-white hover:bg-[#f7f2fe] text-xs font-bold text-[#430f7a] transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingWorkspace ? "animate-spin" : ""}`} />
              Refresh
            </button>

            {bundle && (
              <button
                type="button"
                onClick={() => setActiveTab("requirements")}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  caseStatus === "provider_requirements_pending" || caseStatus === "changes_requested"
                    ? "bg-[#ff9877] text-[#1b1233] shadow-sm hover:opacity-95"
                    : activeTab === "requirements"
                    ? "bg-[#430f7a] text-white"
                    : "border border-[#dccaf7] bg-[#faf8fd] hover:bg-[#f7f2fe] text-[#430f7a]"
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                {caseStatus === "provider_requirements_pending" || caseStatus === "changes_requested"
                  ? "Submit Requirements"
                  : "Requirements"}
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowNewCaseModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white text-xs font-bold shadow-sm hover:opacity-95 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> New Case
            </button>
          </div>
        </div>

        {/* Selected Applicant Quick Summary */}
        {bundle?.booking && (
          <div className="mt-4 pt-4 border-t border-[#f3ebfd] grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#faf8fd] rounded-xl px-3.5 py-2.5 border border-[#e7ddf8]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#675f80]">Applicant</p>
              <p className="text-xs font-extrabold text-[#1b1233] truncate mt-0.5">
                {bundle.booking.seeker_name || "Unnamed Applicant"}
              </p>
            </div>
            <div className="bg-[#faf8fd] rounded-xl px-3.5 py-2.5 border border-[#e7ddf8]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#675f80]">Email</p>
              <p className="text-xs font-bold text-[#430f7a] truncate mt-0.5">
                {bundle.booking.seeker_email || "Not provided"}
              </p>
            </div>
            <div className="bg-[#faf8fd] rounded-xl px-3.5 py-2.5 border border-[#e7ddf8]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#675f80]">Visa Category</p>
              <p className="text-xs font-extrabold text-[#1b1233] truncate mt-0.5">
                {bundle.booking.visa_category || "General Consultation"}
              </p>
            </div>
            <div className="bg-[#faf8fd] rounded-xl px-3.5 py-2.5 border border-[#e7ddf8]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#675f80]">Timeline</p>
              <p className="text-xs font-extrabold text-[#1b1233] truncate mt-0.5">
                {bundle.requirements?.estimated_timeline || "Not submitted yet"}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Main Workspace: Always-Visible 5-Option Sidebar + Case Content / Empty State */}
      <div className="flex flex-col md:flex-row gap-5 items-start">
        {/* Dark-Purple Gradient Workspace Sidebar (Exact 5 Modules + Activity Log; top horizontal scroll <768px) */}
        <aside
          className="w-full md:w-[238px] shrink-0 rounded-[20px] p-2.5 text-white shadow-[0_18px_40px_-18px_rgba(36,32,79,0.55)] border border-[#5146a5]/40"
          style={{ background: "linear-gradient(165deg, #24204f 0%, #31286c 55%, #40378a 100%)" }}
        >
          <div className="hidden md:flex items-center justify-between px-3 py-2 mb-1 border-b border-white/10">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-white/60">
              Case Modules
            </span>
            <span className="text-[10px] font-bold text-[#ff9877]">
              {selectedBookingId ? `#${selectedBookingId}` : "No case"}
            </span>
          </div>

          <nav className="flex md:flex-col gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {workspaceModules.map((mod) => {
              const active = activeTab === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setActiveTab(mod.id)}
                  style={
                    active
                      ? {
                          background: "linear-gradient(90deg, rgba(255,255,255,0.16), rgba(255,255,255,0.05))",
                          boxShadow: "inset 3px 0 #ff9877",
                        }
                      : undefined
                  }
                  className={`group flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-150 cursor-pointer shrink-0 ${
                    active
                      ? "text-white"
                      : "text-white/75 hover:text-white hover:bg-white/10 md:hover:translate-x-1"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-md bg-white/10 flex items-center justify-center text-[13px] font-extrabold shrink-0">
                      {mod.symbol}
                    </span>
                    <span>{mod.label}</span>
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    {selectedBookingId && mod.locked && <Lock className="w-3 h-3 text-[#ff9877]" />}
                    {mod.badge !== undefined && (
                      <span className="px-1.5 py-0.5 rounded-full bg-white/15 text-[10px] font-extrabold text-white">
                        {mod.badge}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}

            <div className="hidden md:block my-1 border-t border-white/10" />

            <button
              type="button"
              onClick={() => setActiveTab("activity")}
              style={
                activeTab === "activity"
                  ? {
                      background: "linear-gradient(90deg, rgba(255,255,255,0.16), rgba(255,255,255,0.05))",
                      boxShadow: "inset 3px 0 #ff9877",
                    }
                  : undefined
              }
              className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-150 cursor-pointer shrink-0 ${
                activeTab === "activity"
                  ? "text-white"
                  : "text-white/75 hover:text-white hover:bg-white/10 md:hover:translate-x-1"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-md bg-white/10 flex items-center justify-center text-[13px] font-extrabold shrink-0">
                  ◷
                </span>
                <span>Activity log</span>
              </span>
              {(bundle?.activity?.length || 0) > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-white/15 text-[10px] font-extrabold text-white">
                  {bundle?.activity?.length}
                </span>
              )}
            </button>
          </nav>
        </aside>

        <div className="flex-1 min-w-0 w-full space-y-5">
          {!loadingCases && cases.length === 0 ? (
            <div className={`${AZ_CARD} p-10 text-center space-y-3`}>
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#f7f2fe] text-[#581db5] flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-base font-extrabold text-[#1b1233]">No Client Cases Yet</h3>
              <p className="text-xs text-[#675f80] max-w-md mx-auto">
                Once an applicant books a consultation or you create a client case, you can manage{" "}
                <span className="font-bold text-[#430f7a]">
                  {workspaceModules.find((m) => m.id === activeTab)?.label || "Activity log"}
                </span>{" "}
                and all case modules here.
              </p>
              <button
                type="button"
                onClick={() => setShowNewCaseModal(true)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white text-xs font-bold shadow-md cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Create First Case
              </button>
            </div>
          ) : selectedBookingId && (loadingCases || loadingWorkspace) && !bundle ? (
            <div className={`${AZ_CARD} p-10 text-center text-xs font-bold text-[#675f80]`}>
              Loading real case workspace from database...
            </div>
          ) : selectedBookingId && bundle ? (
            <>

          {/* MODULE 0: SUBMIT REQUIREMENTS & APPROVAL GATE */}
          {activeTab === "requirements" && (
            <div className={`${AZ_CARD} p-6 space-y-5`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-[#1b1233]">
                    Case Requirements Proposal
                  </h3>
                  <p className="text-xs text-[#675f80]">
                    Define exact case requirements, instructions, and estimated timeline for applicant sign-off before execution begins.
                  </p>
                </div>
                {bundle.requirements && (
                  <span className="text-[11px] font-bold text-[#675f80] bg-[#faf8fd] px-3 py-1 rounded-full border border-[#dccaf7]">
                    Last submitted: {fmtTimestamp(bundle.requirements.submitted_at)}
                  </span>
                )}
              </div>

              {bundle.requirements?.status === "changes_requested" && (
                <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-xs font-extrabold text-rose-800">
                      Applicant Requested Changes ({fmtTimestamp(bundle.requirements.user_responded_at)})
                    </p>
                    <p className="text-xs text-rose-700 leading-relaxed">
                      "{bundle.requirements.user_note}"
                    </p>
                    <p className="text-[11px] font-semibold text-rose-600">
                      Update the requirements below and resubmit to notify the applicant.
                    </p>
                  </div>
                </div>
              )}

              {caseStatus === "awaiting_user_approval" && (
                <div className="rounded-2xl bg-[#f7f2fe] border border-[#dccaf7] p-4 flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#581db5] shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-xs font-extrabold text-[#430f7a]">
                      Waiting for Applicant Approval
                    </p>
                    <p className="text-xs text-[#675f80]">
                      The applicant has been notified. Workflow milestones and document verification controls remain locked until they approve.
                    </p>
                  </div>
                </div>
              )}

              {isUnlocked && (
                <div className="rounded-2xl bg-[#e2f7ee] border border-[#00b070]/30 p-4 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#008f5a] shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-xs font-extrabold text-[#008f5a]">
                      Requirements Approved on {fmtTimestamp(bundle.requirements?.user_responded_at)}
                    </p>
                    <p className="text-xs text-[#007a4d]">
                      This case is unlocked. You can manage milestones under Provider Workflow and request documents under Documents Vault.
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmitRequirements} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#1b1233] mb-1.5">
                      Requirement Title *
                    </label>
                    <input
                      type="text"
                      value={reqTitle}
                      onChange={(e) => setReqTitle(e.target.value)}
                      placeholder="e.g., Work Permit Eligibility & Initial Checklist"
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] text-xs font-semibold text-[#1b1233] outline-none focus:border-[#581db5]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1b1233] mb-1.5">
                      Estimated Timeline
                    </label>
                    <input
                      type="text"
                      value={reqTimeline}
                      onChange={(e) => setReqTimeline(e.target.value)}
                      placeholder="e.g., 4 - 6 Weeks"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] text-xs font-semibold text-[#1b1233] outline-none focus:border-[#581db5]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1b1233] mb-1.5">
                    Instructions & Scope Notes *
                  </label>
                  <textarea
                    rows={3}
                    value={reqInstructions}
                    onChange={(e) => setReqInstructions(e.target.value)}
                    placeholder="Clearly explain the case steps, deliverables, and what the applicant needs to prepare..."
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] text-xs font-medium text-[#1b1233] outline-none focus:border-[#581db5]"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#1b1233]">
                      Required Items Checklist *
                    </label>
                    <button
                      type="button"
                      onClick={() => setReqItems((prev) => [...prev, ""])}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#581db5] hover:underline cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Item
                    </button>
                  </div>
                  <div className="space-y-2">
                    {reqItems.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-[#f3ebfd] text-[#581db5] text-[11px] font-extrabold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => {
                            const val = e.target.value;
                            setReqItems((prev) => prev.map((it, i) => (i === idx ? val : it)));
                          }}
                          placeholder={`Required item #${idx + 1} (e.g., Valid Passport Copy)`}
                          className="flex-1 px-3.5 py-2 rounded-xl border border-[#dccaf7] bg-[#faf8fd] text-xs font-medium text-[#1b1233] outline-none focus:border-[#581db5]"
                        />
                        {reqItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setReqItems((prev) => prev.filter((_, i) => i !== idx))}
                            className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 cursor-pointer"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={busyKey === "submit-req"}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white text-xs font-bold shadow-md hover:opacity-95 disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {busyKey === "submit-req"
                      ? "Submitting..."
                      : bundle.requirements
                      ? "Resubmit Requirements to Applicant"
                      : "Submit Requirements to Applicant"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* MODULE 1: PROVIDER WORKFLOW */}
          {activeTab === "workflow" && (
            <div className={`${AZ_CARD} p-6 space-y-5`}>
              {!isUnlocked ? (
                <div className="rounded-2xl bg-[#faf8fd] border border-[#dccaf7] p-8 text-center space-y-3">
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-[#f3ebfd] text-[#581db5] flex items-center justify-center">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-extrabold text-[#1b1233]">
                    Waiting for User Approval
                  </h3>
                  <p className="text-xs text-[#675f80] max-w-md mx-auto">
                    Provider Workflow execution is locked until you submit case requirements and the applicant approves them.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("requirements")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white text-xs font-bold cursor-pointer"
                  >
                    Go to Submit Requirements
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h3 className="text-base font-extrabold text-[#1b1233]">Provider Workflow</h3>
                        <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#e2f7ee] text-[#008f5a] border border-[#00b070]/25">
                          {workflowProgress.doneCount} / {workflowProgress.total} complete
                        </span>
                      </div>
                      <p className="text-xs text-[#675f80] mt-0.5">
                        Track visa stages, add custom milestones, and log progress notes.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAddMilestone(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white text-xs font-bold shadow-sm cursor-pointer self-start sm:self-auto"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Milestone
                    </button>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-2 rounded-full bg-[#f3ebfd] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#581db5] to-[#00b070] transition-all duration-300"
                      style={{ width: `${workflowProgress.pct}%` }}
                    />
                  </div>

                  {bundle.workflow.length === 0 ? (
                    <div className="text-center py-8 text-xs text-[#675f80] border border-dashed border-[#dccaf7] rounded-2xl">
                      No milestones added yet. Click "+ Add Milestone" to create one.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {bundle.workflow.map((m) => (
                        <div
                          key={m.id}
                          className="rounded-2xl border border-[#e7ddf8] bg-[#faf8fd] p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                        >
                          <div className="flex items-start gap-3">
                            <span
                              className={`w-7 h-7 rounded-xl text-xs font-extrabold flex items-center justify-center shrink-0 ${
                                m.status === "done"
                                  ? "bg-[#e2f7ee] text-[#008f5a]"
                                  : "bg-[#f3ebfd] text-[#581db5]"
                              }`}
                            >
                              {m.step_order}
                            </span>
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-extrabold text-[#1b1233]">{m.name}</span>
                                <span
                                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                                    m.status === "done"
                                      ? "bg-[#e2f7ee] text-[#008f5a]"
                                      : "bg-amber-50 text-amber-700 border border-amber-200"
                                  }`}
                                >
                                  {m.status === "done" ? "Done" : "Pending"}
                                </span>
                                <span className="text-[11px] font-semibold text-[#675f80]">
                                  Owner: {m.owner}
                                </span>
                                {m.completed_date && (
                                  <span className="text-[11px] font-semibold text-[#008f5a]">
                                    Completed: {m.completed_date}
                                  </span>
                                )}
                              </div>
                              {m.description && (
                                <p className="text-xs text-[#675f80]">{m.description}</p>
                              )}
                              {m.note && editingNoteId !== m.id && (
                                <p className="text-xs text-[#430f7a] bg-white px-3 py-1.5 rounded-xl border border-[#dccaf7]/70 mt-1">
                                  Note: {m.note}
                                </p>
                              )}
                              {editingNoteId === m.id && (
                                <div className="mt-2 flex items-center gap-2">
                                  <input
                                    type="text"
                                    value={editingNoteVal}
                                    onChange={(e) => setEditingNoteVal(e.target.value)}
                                    placeholder="Add internal/client note..."
                                    className="flex-1 px-3 py-1.5 rounded-xl border border-[#dccaf7] bg-white text-xs text-[#1b1233] outline-none"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleSaveMilestoneNote(m.id)}
                                    className="px-3 py-1.5 rounded-xl bg-[#430f7a] text-white text-xs font-bold cursor-pointer"
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingNoteId(null)}
                                    className="px-2.5 py-1.5 rounded-xl border border-[#dccaf7] text-xs font-bold text-[#675f80] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-start">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingNoteId(m.id);
                                setEditingNoteVal(m.note || "");
                              }}
                              className="px-3 py-1.5 rounded-xl border border-[#dccaf7] bg-white hover:bg-[#f7f2fe] text-xs font-bold text-[#430f7a] cursor-pointer"
                            >
                              Note
                            </button>
                            <button
                              type="button"
                              disabled={busyKey === `wf-${m.id}`}
                              onClick={() => handleToggleMilestone(m)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                                m.status === "done"
                                  ? "bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
                                  : "bg-[#e2f7ee] text-[#008f5a] border border-[#00b070]/30 hover:bg-[#cef2e4]"
                              }`}
                            >
                              {m.status === "done" ? "Reopen" : "Mark Complete"}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* MODULE 2: COST & MILESTONES */}
          {activeTab === "costs" && (
            <div className="space-y-5">
              {/* 4 Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className={`${AZ_CARD} p-4`}>
                  <p className="text-[11px] font-bold text-[#675f80] uppercase">Total Estimated Cost</p>
                  <p className="text-xl font-extrabold text-[#1b1233] mt-1">{fmtINR(costStats.totalEstimated)}</p>
                </div>
                <div className={`${AZ_CARD} p-4`}>
                  <p className="text-[11px] font-bold text-[#675f80] uppercase">Paid / Settled</p>
                  <p className="text-xl font-extrabold text-[#008f5a] mt-1">{fmtINR(costStats.totalPaid)}</p>
                </div>
                <div className={`${AZ_CARD} p-4`}>
                  <p className="text-[11px] font-bold text-[#675f80] uppercase">Balance Due</p>
                  <p className="text-xl font-extrabold text-[#581db5] mt-1">{fmtINR(costStats.balanceDue)}</p>
                </div>
                <div className={`${AZ_CARD} p-4`}>
                  <p className="text-[11px] font-bold text-[#675f80] uppercase">Next Payment Trigger</p>
                  <p className="text-xs font-extrabold text-[#1b1233] mt-2 truncate">{costStats.nextTrigger}</p>
                </div>
              </div>

              {/* Internal Booking Payment Milestones Reference (separate from custom case_costs/case_payments totals) */}
              {Array.isArray(bundle.bookingPaymentMilestones) && bundle.bookingPaymentMilestones.length > 0 && (
                <div className="rounded-2xl bg-[#faf8fd] border border-[#dccaf7]/80 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-extrabold text-[#430f7a]">
                        Initial Booking Payment Milestones (Internal Record)
                      </p>
                      <p className="text-[11px] text-[#675f80]">
                        Tracked separately from your custom Case Cost Breakdown &amp; Payment Schedule below (no duplicate totals).
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#dccaf7] text-[10px] font-extrabold text-[#581db5] uppercase">
                      {String(bundle.booking?.escrow_status || bundle.booking?.payment_status || "recorded").replace(/_/g, " ")}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {bundle.bookingPaymentMilestones.map((m) => (
                      <div key={m.id} className="bg-white rounded-xl border border-[#e7ddf8] px-3 py-2 flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <p className="font-bold text-[#1b1233] truncate">{m.step_order}. {m.title}</p>
                          <p className="text-[10px] text-[#675f80]">{m.percentage}% · {m.status}</p>
                        </div>
                        <span className="font-extrabold text-[#430f7a] shrink-0">{fmtINR(m.amount)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Itemized Cost Breakdown */}
              <div className={`${AZ_CARD} p-6 space-y-4`}>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-extrabold text-[#1b1233]">Itemized Cost Breakdown</h3>
                    <p className="text-xs text-[#675f80]">Transparent breakdown of provider fees, government charges, and taxes.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddCost(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Cost Item
                  </button>
                </div>

                {bundle.costs.length === 0 ? (
                  <div className="text-center py-8 text-xs text-[#675f80] border border-dashed border-[#dccaf7] rounded-2xl">
                    No cost items added yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[#dccaf7] text-[#675f80] uppercase text-[10px]">
                          <th className="py-2.5 px-3">Cost Component</th>
                          <th className="py-2.5 px-3">Payee</th>
                          <th className="py-2.5 px-3">Type</th>
                          <th className="py-2.5 px-3">Amount</th>
                          <th className="py-2.5 px-3">Notes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f3ebfd]">
                        {bundle.costs.map((c) => (
                          <tr key={c.id}>
                            <td className="py-3 px-3 font-bold text-[#1b1233]">{c.name}</td>
                            <td className="py-3 px-3 text-[#675f80]">{c.payee}</td>
                            <td className="py-3 px-3">
                              <span className="px-2.5 py-0.5 rounded-full bg-[#f3ebfd] text-[#581db5] font-bold text-[10px]">
                                {c.cost_type}
                              </span>
                            </td>
                            <td className="py-3 px-3 font-extrabold text-[#1b1233]">{fmtINR(c.amount)}</td>
                            <td className="py-3 px-3 text-[#675f80]">{c.note || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Milestone Payment Schedule */}
              <div className={`${AZ_CARD} p-6 space-y-4`}>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-extrabold text-[#1b1233]">Milestone Payment Schedule</h3>
                    <p className="text-xs text-[#675f80]">Define installment milestones and record settlements.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddPayment(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#dccaf7] bg-white hover:bg-[#f7f2fe] text-[#430f7a] text-xs font-bold cursor-pointer"
                  >
                    <IndianRupee className="w-3.5 h-3.5" /> Add Payment Item
                  </button>
                </div>

                {bundle.payments.length === 0 ? (
                  <div className="text-center py-8 text-xs text-[#675f80] border border-dashed border-[#dccaf7] rounded-2xl">
                    No payment milestones added yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[#dccaf7] text-[#675f80] uppercase text-[10px]">
                          <th className="py-2.5 px-3">Milestone</th>
                          <th className="py-2.5 px-3">Trigger</th>
                          <th className="py-2.5 px-3">Due</th>
                          <th className="py-2.5 px-3">Amount</th>
                          <th className="py-2.5 px-3">Status</th>
                          <th className="py-2.5 px-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f3ebfd]">
                        {bundle.payments.map((p) => (
                          <tr key={p.id}>
                            <td className="py-3 px-3 font-bold text-[#1b1233]">{p.name}</td>
                            <td className="py-3 px-3 text-[#675f80]">{p.trigger_condition}</td>
                            <td className="py-3 px-3 text-[#675f80]">{p.due_date}</td>
                            <td className="py-3 px-3 font-extrabold text-[#1b1233]">{fmtINR(p.amount)}</td>
                            <td className="py-3 px-3">
                              <span
                                className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                                  p.status === "Paid"
                                    ? "bg-[#e2f7ee] text-[#008f5a]"
                                    : "bg-amber-50 text-amber-800 border border-amber-200"
                                }`}
                              >
                                {p.status}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right">
                              <button
                                type="button"
                                disabled={busyKey === `pay-${p.id}`}
                                onClick={() => handleTogglePaymentStatus(p)}
                                className="px-3 py-1 rounded-xl border border-[#dccaf7] bg-white hover:bg-[#f7f2fe] text-[#430f7a] font-bold text-[11px] cursor-pointer"
                              >
                                {p.status === "Paid" ? "Undo" : "Mark Paid"}
                              </button>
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

          {/* MODULE 3: DOCUMENTS VAULT */}
          {activeTab === "documents" && (
            <div className="space-y-5">
              {!isUnlocked ? (
                <div className={`${AZ_CARD} p-8 text-center space-y-3`}>
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-[#f3ebfd] text-[#581db5] flex items-center justify-center">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-extrabold text-[#1b1233]">
                    Documents Execution Locked — Waiting for User Approval
                  </h3>
                  <p className="text-xs text-[#675f80] max-w-md mx-auto">
                    Document requests and verification decisions unlock as soon as the applicant approves your submitted requirements.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("requirements")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white text-xs font-bold cursor-pointer"
                  >
                    Review Requirements Tab
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className={`${AZ_CARD} p-4`}>
                      <p className="text-[11px] font-bold text-[#675f80] uppercase">Requested</p>
                      <p className="text-xl font-extrabold text-[#1b1233] mt-1">{docStats.total}</p>
                    </div>
                    <div className={`${AZ_CARD} p-4`}>
                      <p className="text-[11px] font-bold text-[#675f80] uppercase">Uploaded</p>
                      <p className="text-xl font-extrabold text-[#581db5] mt-1">{docStats.uploaded}</p>
                    </div>
                    <div className={`${AZ_CARD} p-4`}>
                      <p className="text-[11px] font-bold text-[#675f80] uppercase">Pending User</p>
                      <p className="text-xl font-extrabold text-amber-700 mt-1">{docStats.pendingUser}</p>
                    </div>
                    <div className={`${AZ_CARD} p-4`}>
                      <p className="text-[11px] font-bold text-[#675f80] uppercase">Verified</p>
                      <p className="text-xl font-extrabold text-[#008f5a] mt-1">{docStats.verified}</p>
                    </div>
                  </div>

                  <div className={`${AZ_CARD} p-6 space-y-4`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {["All", "Requested", "Uploaded", "Verified", "Rejected"].map((f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => setDocFilter(f)}
                            className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                              docFilter === f
                                ? "bg-[#430f7a] text-white"
                                : "bg-[#faf8fd] border border-[#dccaf7] text-[#675f80]"
                            }`}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowRequestDoc(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white text-xs font-bold cursor-pointer self-start sm:self-auto"
                      >
                        <FileUp className="w-3.5 h-3.5" /> Request Document
                      </button>
                    </div>

                    {filteredDocs.length === 0 ? (
                      <div className="text-center py-8 text-xs text-[#675f80] border border-dashed border-[#dccaf7] rounded-2xl">
                        No documents in this view yet.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {filteredDocs.map((d) => {
                          const draft = docDrafts[d.id] || {
                            provider_comment: d.provider_comment || "",
                            decision_comment: d.decision_comment || "",
                            file_name: d.file_name || "",
                          };
                          return (
                            <div key={d.id} className="rounded-2xl border border-[#e7ddf8] bg-[#faf8fd] p-4 space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <FileCheck2 className="w-4 h-4 text-[#581db5]" />
                                  <span className="text-sm font-extrabold text-[#1b1233]">{d.name}</span>
                                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-white border border-[#dccaf7] text-[#581db5]">
                                    {d.status}
                                  </span>
                                </div>
                                <div className="text-[11px] font-semibold text-[#675f80]">
                                  Due: {d.requested_by_date || "Flexible"} · Availability: {d.availability}
                                </div>
                              </div>

                              {d.user_comment && (
                                <p className="text-xs text-[#1b1233] bg-white px-3 py-2 rounded-xl border border-[#dccaf7]/60">
                                  <span className="font-bold text-[#581db5]">Applicant note:</span> {d.user_comment}
                                </p>
                              )}

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                <input
                                  type="text"
                                  value={draft.file_name}
                                  onChange={(e) =>
                                    setDocDrafts((prev) => ({
                                      ...prev,
                                      [d.id]: { ...draft, file_name: e.target.value },
                                    }))
                                  }
                                  placeholder="Vault filename / reference"
                                  className="px-3 py-2 rounded-xl border border-[#dccaf7] bg-white text-xs text-[#1b1233] outline-none"
                                />
                                <input
                                  type="text"
                                  value={draft.provider_comment}
                                  onChange={(e) =>
                                    setDocDrafts((prev) => ({
                                      ...prev,
                                      [d.id]: { ...draft, provider_comment: e.target.value },
                                    }))
                                  }
                                  placeholder="Provider instruction / note"
                                  className="px-3 py-2 rounded-xl border border-[#dccaf7] bg-white text-xs text-[#1b1233] outline-none"
                                />
                                <input
                                  type="text"
                                  value={draft.decision_comment}
                                  onChange={(e) =>
                                    setDocDrafts((prev) => ({
                                      ...prev,
                                      [d.id]: { ...draft, decision_comment: e.target.value },
                                    }))
                                  }
                                  placeholder="Decision reason (required for Approve/Review/Refuse)"
                                  className="px-3 py-2 rounded-xl border border-[#dccaf7] bg-white text-xs text-[#1b1233] outline-none"
                                />
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#dccaf7] bg-[#f7f2fe] hover:bg-[#eee3fc] text-xs font-bold text-[#430f7a] cursor-pointer">
                                    <FileUp className="w-3.5 h-3.5" />
                                    {busyKey === `upload-${d.id}` ? "Uploading..." : "Upload File"}
                                    <input
                                      type="file"
                                      accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx"
                                      className="hidden"
                                      disabled={busyKey === `upload-${d.id}`}
                                      onChange={(e) => {
                                        const f = e.target.files?.[0];
                                        if (f) handleUploadDocumentFile(d.id, f);
                                        e.currentTarget.value = "";
                                      }}
                                    />
                                  </label>
                                  {d.file_url && (
                                    <a
                                      href={`/api/cases/${selectedBookingId}/documents/${d.id}/file`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#00b070]/40 text-[#008f5a] text-xs font-bold hover:bg-[#e2f7ee]"
                                    >
                                      Open {d.file_name || "File"}
                                    </a>
                                  )}
                                </div>
                                <div className="flex flex-wrap items-center justify-end gap-2">
                                <button
                                  type="button"
                                  disabled={busyKey === `doc-${d.id}`}
                                  onClick={() => handleDocumentUpdate(d.id)}
                                  className="px-3 py-1.5 rounded-xl border border-[#dccaf7] bg-white text-xs font-bold text-[#430f7a] cursor-pointer"
                                >
                                  Save Details
                                </button>
                                <button
                                  type="button"
                                  disabled={busyKey === `doc-${d.id}`}
                                  onClick={() => handleDocumentUpdate(d.id, "Approved")}
                                  className="px-3 py-1.5 rounded-xl bg-[#e2f7ee] text-[#008f5a] border border-[#00b070]/30 text-xs font-bold cursor-pointer"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  disabled={busyKey === `doc-${d.id}`}
                                  onClick={() => handleDocumentUpdate(d.id, "Review required")}
                                  className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold cursor-pointer"
                                >
                                  Review Required
                                </button>
                                <button
                                  type="button"
                                  disabled={busyKey === `doc-${d.id}`}
                                  onClick={() => handleDocumentUpdate(d.id, "Refused")}
                                  className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer"
                                >
                                  Refuse
                                </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* MODULE 4: TERMS & CONSENT */}
          {activeTab === "terms" && (
            <div className={`${AZ_CARD} p-6 space-y-5`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-extrabold text-[#1b1233]">Visa Assistance Service Terms (v1.0)</h3>
                  <p className="text-xs text-[#675f80]">Mutual agreement status between Visa Seeker and Service Provider.</p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${
                    bundle.consent?.applicant_accepted && bundle.consent?.provider_accepted
                      ? "bg-[#e2f7ee] text-[#008f5a] border border-[#00b070]/30"
                      : "bg-[#f3ebfd] text-[#581db5]"
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {bundle.consent?.applicant_accepted && bundle.consent?.provider_accepted
                    ? "Mutually Confirmed"
                    : "Pending Mutual Confirmation"}
                </span>
              </div>

              <div className="rounded-2xl bg-[#faf8fd] border border-[#e7ddf8] p-4 space-y-2 max-h-72 overflow-y-auto text-xs text-[#433a5e] leading-relaxed">
                {VISA_SERVICE_TERMS_12.map((clause, i) => (
                  <p key={i}>{clause}</p>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Applicant Box (Read-only on Provider view) */}
                <div className="rounded-2xl border border-[#dccaf7] bg-[#faf8fd] p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#1b1233]">Visa Seeker Consent</span>
                    <span
                      className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                        bundle.consent?.applicant_accepted
                          ? "bg-[#e2f7ee] text-[#008f5a]"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {bundle.consent?.applicant_accepted ? "Accepted" : "Pending"}
                    </span>
                  </div>
                  <p className="text-xs text-[#675f80]">
                    {bundle.consent?.applicant_accepted
                      ? `Accepted by applicant on ${fmtTimestamp(bundle.consent.applicant_accepted_at)}`
                      : "Applicant accepts these terms directly from their dashboard."}
                  </p>
                </div>

                {/* Provider Consent Action Box */}
                <div className="rounded-2xl border border-[#dccaf7] bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#1b1233]">Service Provider Consent</span>
                    {bundle.consent?.provider_accepted && (
                      <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#e2f7ee] text-[#008f5a]">
                        Accepted {fmtTimestamp(bundle.consent.provider_accepted_at)}
                      </span>
                    )}
                  </div>
                  <label className="flex items-start gap-2.5 text-xs text-[#433a5e] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={providerConsentChecked}
                      onChange={(e) => setProviderConsentChecked(e.target.checked)}
                      className="mt-0.5 accent-[#581db5]"
                    />
                    <span>
                      I confirm agreement to the 12-point Visa Assistance Service Terms and AbroadZen platform settlement & verification rules.
                    </span>
                  </label>
                  <button
                    type="button"
                    disabled={busyKey === "consent"}
                    onClick={handleRecordProviderConsent}
                    className="px-4 py-2 rounded-full bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white text-xs font-bold cursor-pointer"
                  >
                    {busyKey === "consent" ? "Saving..." : "Record Provider Consent"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* MODULE 5: DISPUTES & ACTIVITY LOG */}
          {activeTab === "disputes" && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className={`${AZ_CARD} p-4`}>
                  <p className="text-[11px] font-bold text-[#675f80] uppercase">Total Disputes</p>
                  <p className="text-xl font-extrabold text-[#1b1233] mt-1">{bundle.disputes.length}</p>
                </div>
                <div className={`${AZ_CARD} p-4`}>
                  <p className="text-[11px] font-bold text-[#675f80] uppercase">Open</p>
                  <p className="text-xl font-extrabold text-amber-700 mt-1">
                    {bundle.disputes.filter((d) => d.status !== "Resolved").length}
                  </p>
                </div>
                <div className={`${AZ_CARD} p-4`}>
                  <p className="text-[11px] font-bold text-[#675f80] uppercase">Resolved</p>
                  <p className="text-xl font-extrabold text-[#008f5a] mt-1">
                    {bundle.disputes.filter((d) => d.status === "Resolved").length}
                  </p>
                </div>
                <div className={`${AZ_CARD} p-4`}>
                  <p className="text-[11px] font-bold text-[#675f80] uppercase">Response Target</p>
                  <p className="text-sm font-extrabold text-[#581db5] mt-2">2 Business Days</p>
                </div>
              </div>

              <div className={`${AZ_CARD} p-6 space-y-4`}>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Scale className="w-4 h-4 text-[#581db5]" />
                    <h3 className="text-base font-extrabold text-[#1b1233]">Case Disputes</h3>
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
                  <div className="text-center py-8 text-xs text-[#675f80] border border-dashed border-[#dccaf7] rounded-2xl">
                    No disputes raised for this case.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {bundle.disputes.map((dsp) => (
                      <div key={dsp.id} className="rounded-2xl border border-[#e7ddf8] bg-[#faf8fd] p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#f3ebfd] text-[#581db5] text-[10px] font-extrabold">
                              {dsp.dispute_code}
                            </span>
                            <span className="text-sm font-extrabold text-[#1b1233]">{dsp.subject}</span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                                dsp.status === "Resolved"
                                  ? "bg-[#e2f7ee] text-[#008f5a]"
                                  : "bg-amber-50 text-amber-800 border border-amber-200"
                              }`}
                            >
                              {dsp.status}
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={busyKey === `dsp-${dsp.id}`}
                            onClick={() => handleToggleDisputeStatus(dsp)}
                            className="px-3 py-1 rounded-xl border border-[#dccaf7] bg-white text-xs font-bold text-[#430f7a] cursor-pointer"
                          >
                            {dsp.status === "Resolved" ? "Reopen" : "Mark Resolved"}
                          </button>
                        </div>

                        <p className="text-xs text-[#433a5e]">{dsp.detail}</p>
                        <p className="text-[11px] text-[#675f80]">
                          Category: {dsp.category} · Raised by {dsp.raised_by} ({fmtTimestamp(dsp.raised_at)})
                        </p>

                        {dsp.comments?.length > 0 && (
                          <div className="space-y-1.5 pl-3 border-l-2 border-[#dccaf7]">
                            {dsp.comments.map((c) => (
                              <div key={c.id} className="text-xs text-[#1b1233]">
                                <span className="font-bold text-[#581db5]">{c.author_role}:</span> {c.comment_text}{" "}
                                <span className="text-[10px] text-[#675f80]">({fmtTimestamp(c.created_at)})</span>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="text"
                            value={disputeCommentDrafts[dsp.id] || ""}
                            onChange={(e) =>
                              setDisputeCommentDrafts((prev) => ({ ...prev, [dsp.id]: e.target.value }))
                            }
                            placeholder="Write a response comment..."
                            className="flex-1 px-3 py-2 rounded-xl border border-[#dccaf7] bg-white text-xs text-[#1b1233] outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddDisputeComment(dsp.id)}
                            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#430f7a] text-white text-xs font-bold cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5" /> Comment
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Audit Activity Log */}
              <div className={`${AZ_CARD} p-6 space-y-3`}>
                <h3 className="text-base font-extrabold text-[#1b1233]">Case Activity Audit Log</h3>
                {bundle.activity.length === 0 ? (
                  <p className="text-xs text-[#675f80]">No activity recorded yet.</p>
                ) : (
                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {bundle.activity.map((act) => (
                      <div
                        key={act.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-3.5 py-2.5 rounded-xl bg-[#faf8fd] border border-[#e7ddf8] text-xs"
                      >
                        <div>
                          <span className="font-extrabold text-[#581db5]">{act.actor_role}: </span>
                          <span className="text-[#1b1233]">{act.action_text}</span>
                        </div>
                        <span className="text-[11px] font-semibold text-[#675f80] shrink-0">
                          {fmtTimestamp(act.created_at)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODULE 6: DEDICATED ACTIVITY LOG VIEW */}
          {activeTab === "activity" && (
            <div className={`${AZ_CARD} p-6 space-y-4`}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-[#1b1233]">Case Activity Audit Log</h3>
                  <p className="text-xs text-[#675f80] mt-0.5">
                    Chronological trail of bookings, requirements, workflow milestones, documents, consent, and disputes.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#f7f2fe] border border-[#dccaf7] text-xs font-extrabold text-[#430f7a]">
                  {bundle.activity.length} Events
                </span>
              </div>
              {bundle.activity.length === 0 ? (
                <div className="text-center py-8 text-xs text-[#675f80] border border-dashed border-[#dccaf7] rounded-2xl">
                  No activity recorded yet for this case.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                  {bundle.activity.map((act) => (
                    <div
                      key={act.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 px-4 py-3 rounded-xl bg-[#faf8fd] border border-[#e7ddf8] text-xs"
                    >
                      <div>
                        <span className="font-extrabold text-[#581db5]">{act.actor_role}: </span>
                        <span className="text-[#1b1233] font-medium">{act.action_text}</span>
                      </div>
                      <span className="text-[11px] font-semibold text-[#675f80] shrink-0">
                        {fmtTimestamp(act.created_at)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
            </>
          ) : null}
        </div>
      </div>

      {/* MODAL: CREATE NEW CASE */}
      {showNewCaseModal &&
        renderPortal(
          <div
            className="fixed inset-0 z-[9999] bg-[#1b1233]/55 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setShowNewCaseModal(false)}
          >
            <div
              className="bg-white rounded-[24px] border border-[#dccaf7] max-w-md w-full p-6 shadow-[0_28px_70px_-15px_rgba(27,18,51,0.45)] space-y-4 max-h-[90vh] overflow-y-auto my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#f3ebfd]">
                <div>
                  <h3 className="text-base font-extrabold text-[#1b1233]">Create New Client Case</h3>
                  <p className="text-[11px] text-[#675f80] mt-0.5">Open a real DB-backed visa workspace for an applicant.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewCaseModal(false)}
                  className="w-8 h-8 rounded-full bg-[#faf8fd] hover:bg-[#f3ebfd] text-[#430f7a] flex items-center justify-center cursor-pointer"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleCreateNewCase} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#1b1233] mb-1">Applicant Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Rohan Verma"
                    value={newCaseForm.seeker_name}
                    onChange={(e) => setNewCaseForm({ ...newCaseForm, seeker_name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs font-semibold text-[#1b1233] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#1b1233] mb-1">Applicant Registered Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="applicant@example.com"
                    value={newCaseForm.seeker_email}
                    onChange={(e) => setNewCaseForm({ ...newCaseForm, seeker_email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs font-semibold text-[#1b1233] outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#1b1233] mb-1">Phone / WhatsApp</label>
                    <input
                      type="text"
                      placeholder="+91 98765 43210"
                      value={newCaseForm.seeker_phone}
                      onChange={(e) => setNewCaseForm({ ...newCaseForm, seeker_phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs font-semibold text-[#1b1233] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#1b1233] mb-1">Visa Category</label>
                    <input
                      type="text"
                      placeholder="Work Permit / Study Visa"
                      value={newCaseForm.visa_category}
                      onChange={(e) => setNewCaseForm({ ...newCaseForm, visa_category: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs font-semibold text-[#1b1233] outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#1b1233] mb-1">Case Notes / Initial Summary</label>
                  <textarea
                    rows={3}
                    placeholder="Initial case notes or target country details..."
                    value={newCaseForm.details}
                    onChange={(e) => setNewCaseForm({ ...newCaseForm, details: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs font-medium text-[#1b1233] outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2.5 pt-2 border-t border-[#f3ebfd]">
                  <button
                    type="button"
                    onClick={() => setShowNewCaseModal(false)}
                    className="px-4 py-2 rounded-full border border-[#dccaf7] bg-white hover:bg-[#faf8fd] text-xs font-bold text-[#675f80] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busyKey === "create-case"}
                    className="px-5 py-2 rounded-full bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white text-xs font-bold shadow-sm hover:opacity-95 cursor-pointer disabled:opacity-50"
                  >
                    {busyKey === "create-case" ? "Creating..." : "Create Case"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      {/* MODAL: ADD MILESTONE */}
      {showAddMilestone &&
        renderPortal(
          <div
            className="fixed inset-0 z-[9999] bg-[#1b1233]/55 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setShowAddMilestone(false)}
          >
            <div
              className="bg-white rounded-[24px] border border-[#dccaf7] max-w-md w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#f3ebfd]">
                <h3 className="text-base font-extrabold text-[#1b1233]">Add Workflow Milestone</h3>
                <button type="button" onClick={() => setShowAddMilestone(false)} className="w-8 h-8 rounded-full bg-[#faf8fd] text-[#430f7a] flex items-center justify-center cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleAddMilestone} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Milestone Title *"
                  value={newMilestone.name}
                  onChange={(e) => setNewMilestone({ ...newMilestone, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs font-semibold outline-none"
                />
                <input
                  type="text"
                  placeholder="Owner (Provider / Applicant)"
                  value={newMilestone.owner}
                  onChange={(e) => setNewMilestone({ ...newMilestone, owner: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs font-semibold outline-none"
                />
                <textarea
                  rows={2}
                  placeholder="Description"
                  value={newMilestone.description}
                  onChange={(e) => setNewMilestone({ ...newMilestone, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs outline-none"
                />
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddMilestone(false)}
                    className="px-4 py-2 rounded-full border border-[#dccaf7] text-xs font-bold text-[#675f80] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busyKey === "add-wf"}
                    className="px-5 py-2 rounded-full bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white text-xs font-bold cursor-pointer"
                  >
                    Add Milestone
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      {/* MODAL: ADD COST */}
      {showAddCost &&
        renderPortal(
          <div
            className="fixed inset-0 z-[9999] bg-[#1b1233]/55 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setShowAddCost(false)}
          >
            <div
              className="bg-white rounded-[24px] border border-[#dccaf7] max-w-md w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#f3ebfd]">
                <h3 className="text-base font-extrabold text-[#1b1233]">Add Itemized Cost</h3>
                <button type="button" onClick={() => setShowAddCost(false)} className="w-8 h-8 rounded-full bg-[#faf8fd] text-[#430f7a] flex items-center justify-center cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleAddCost} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Cost Description *"
                  value={newCost.name}
                  onChange={(e) => setNewCost({ ...newCost, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs font-semibold outline-none"
                />
                <input
                  type="text"
                  placeholder="Payee (e.g., Consultant Firm, Embassy)"
                  value={newCost.payee}
                  onChange={(e) => setNewCost({ ...newCost, payee: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs font-semibold outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    required
                    min={0}
                    step="0.01"
                    placeholder="Amount (₹) *"
                    value={newCost.amount}
                    onChange={(e) => setNewCost({ ...newCost, amount: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs font-semibold outline-none"
                  />
                  <select
                    value={newCost.cost_type}
                    onChange={(e) => setNewCost({ ...newCost, cost_type: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs font-semibold outline-none"
                  >
                    <option value="Provider fee">Provider fee</option>
                    <option value="Government fee">Government fee</option>
                    <option value="Third-party">Third-party</option>
                    <option value="Tax">Tax</option>
                  </select>
                </div>
                <input
                  type="text"
                  placeholder="Notes (optional)"
                  value={newCost.note}
                  onChange={(e) => setNewCost({ ...newCost, note: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs outline-none"
                />
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddCost(false)}
                    className="px-4 py-2 rounded-full border border-[#dccaf7] text-xs font-bold text-[#675f80] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busyKey === "add-cost"}
                    className="px-5 py-2 rounded-full bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white text-xs font-bold cursor-pointer"
                  >
                    Save Cost
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      {/* MODAL: ADD PAYMENT MILESTONE */}
      {showAddPayment &&
        renderPortal(
          <div
            className="fixed inset-0 z-[9999] bg-[#1b1233]/55 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setShowAddPayment(false)}
          >
            <div
              className="bg-white rounded-[24px] border border-[#dccaf7] max-w-md w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#f3ebfd]">
                <h3 className="text-base font-extrabold text-[#1b1233]">Schedule Payment Milestone</h3>
                <button type="button" onClick={() => setShowAddPayment(false)} className="w-8 h-8 rounded-full bg-[#faf8fd] text-[#430f7a] flex items-center justify-center cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleAddPayment} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Milestone Payment Name *"
                  value={newPayment.name}
                  onChange={(e) => setNewPayment({ ...newPayment, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs font-semibold outline-none"
                />
                <input
                  type="text"
                  placeholder="Trigger Condition (e.g., After Offer Verification)"
                  value={newPayment.trigger_condition}
                  onChange={(e) => setNewPayment({ ...newPayment, trigger_condition: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs font-semibold outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    required
                    min={0}
                    step="0.01"
                    placeholder="Amount (₹) *"
                    value={newPayment.amount}
                    onChange={(e) => setNewPayment({ ...newPayment, amount: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs font-semibold outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Due Date / Stage"
                    value={newPayment.due_date}
                    onChange={(e) => setNewPayment({ ...newPayment, due_date: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs font-semibold outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddPayment(false)}
                    className="px-4 py-2 rounded-full border border-[#dccaf7] text-xs font-bold text-[#675f80] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busyKey === "add-pay"}
                    className="px-5 py-2 rounded-full bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white text-xs font-bold cursor-pointer"
                  >
                    Schedule Payment
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      {/* MODAL: REQUEST DOCUMENT */}
      {showRequestDoc &&
        renderPortal(
          <div
            className="fixed inset-0 z-[9999] bg-[#1b1233]/55 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setShowRequestDoc(false)}
          >
            <div
              className="bg-white rounded-[24px] border border-[#dccaf7] max-w-md w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#f3ebfd]">
                <h3 className="text-base font-extrabold text-[#1b1233]">Request Applicant Document</h3>
                <button type="button" onClick={() => setShowRequestDoc(false)} className="w-8 h-8 rounded-full bg-[#faf8fd] text-[#430f7a] flex items-center justify-center cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleRequestDocument} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Document Name (e.g., Passport Bio Page) *"
                  value={newDoc.name}
                  onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs font-semibold outline-none"
                />
                <input
                  type="text"
                  placeholder="Requested By Date (e.g., 25 Dec 2026)"
                  value={newDoc.requested_by_date}
                  onChange={(e) => setNewDoc({ ...newDoc, requested_by_date: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs font-semibold outline-none"
                />
                <textarea
                  rows={2}
                  placeholder="Provider Instructions"
                  value={newDoc.provider_comment}
                  onChange={(e) => setNewDoc({ ...newDoc, provider_comment: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs outline-none"
                />
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowRequestDoc(false)}
                    className="px-4 py-2 rounded-full border border-[#dccaf7] text-xs font-bold text-[#675f80] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busyKey === "req-doc"}
                    className="px-5 py-2 rounded-full bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white text-xs font-bold cursor-pointer"
                  >
                    Send Request
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      {/* MODAL: RAISE DISPUTE */}
      {showRaiseDispute &&
        renderPortal(
          <div
            className="fixed inset-0 z-[9999] bg-[#1b1233]/55 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setShowRaiseDispute(false)}
          >
            <div
              className="bg-white rounded-[24px] border border-[#dccaf7] max-w-md w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#f3ebfd]">
                <h3 className="text-base font-extrabold text-[#1b1233]">Raise Case Dispute</h3>
                <button type="button" onClick={() => setShowRaiseDispute(false)} className="w-8 h-8 rounded-full bg-[#faf8fd] text-[#430f7a] flex items-center justify-center cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleRaiseDispute} className="space-y-3">
                <select
                  value={newDispute.category}
                  onChange={(e) => setNewDispute({ ...newDispute, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs font-semibold outline-none"
                >
                  <option value="Milestone Delivery">Milestone Delivery</option>
                  <option value="Cost & Billing">Cost & Billing</option>
                  <option value="Document Quality">Document Quality</option>
                  <option value="Communication">Communication</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Dispute Subject *"
                  value={newDispute.subject}
                  onChange={(e) => setNewDispute({ ...newDispute, subject: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs font-semibold outline-none"
                />
                <textarea
                  rows={3}
                  required
                  placeholder="Describe issue in detail *"
                  value={newDispute.detail}
                  onChange={(e) => setNewDispute({ ...newDispute, detail: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dccaf7] bg-[#faf8fd] focus:bg-white focus:border-[#581db5] text-xs outline-none"
                />
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowRaiseDispute(false)}
                    className="px-4 py-2 rounded-full border border-[#dccaf7] text-xs font-bold text-[#675f80] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busyKey === "raise-dsp"}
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
};
