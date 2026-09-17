import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Select from 'react-select';
import {
  AlertCircle,
  CheckSquare,
  Clock,
  FileText,
  FolderKanban,
  User,
  Calendar,
  AlertTriangle,
  Pencil,
  ArrowLeft,
  Loader2,
  Info,
  MessageSquare,
  History,
} from 'lucide-react';
import {
  getAllActiveUsresApi,
  getAllClientApi,
  getclientsProject,
  updateCaseAssignApi,
  updateCaseAssignstatusApi,
  updateCaseDetailsByCaseIdApi,
} from '../../../Api/kaizen';
import { toast } from 'react-toastify';
import { formatDate } from '../../utils/dateUtils';
import CaseDetailsDiscussion from './CaseDetailsDiscussion';
import CaseDetailsHistory from './CaseDetailsHistory';
import Modal from '../../components/Modal';
import CreateCase from './CreateCase';
import CaseDetailsDocument from './CaseDetailsDocument';

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

// Convert an ISO/date value to the `yyyy-MM-dd` format used by <input type="date" />
const toDateInputValue = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 10);
};

// Convert a `yyyy-MM-dd` value to an ISO string (or null)
const toIsoOrNull = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

// Custom styles for react-select to match the clean UI
const customSelectStyles = {
  control: (base, state) => ({
    ...base,
    backgroundColor: '#ffffff',
    borderColor: state.isFocused ? '#294cc4' : '#d1d5db',
    boxShadow: state.isFocused ? '0 0 0 2px rgba(41, 76, 196, 0.2)' : 'none',
    borderRadius: '0.375rem',
    minHeight: '38px',
    fontSize: '14px',
    '&:hover': {
      borderColor: '#9ca3af',
    },
  }),
  menu: (base) => ({
    ...base,
    zIndex: 60,
    fontSize: '14px',
  }),
  menuPortal: (base) => ({ ...base, zIndex: 60 }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected ? '#294cc4' : state.isFocused ? '#f3f4f6' : 'white',
    color: state.isSelected ? 'white' : '#1f2937',
    '&:active': {
      backgroundColor: '#1e3a8a',
    },
  }),
  placeholder: (base) => ({
    ...base,
    color: '#9ca3af',
  }),
};

const inputClass =
  'w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-800 ' +
  'focus:border-[#294cc4] focus:outline-none focus:ring-2 focus:ring-[#294cc4]/20';

/* ------------------------------------------------------------------ */
/* Small presentational components                                     */
/* ------------------------------------------------------------------ */

const InfoField = ({ icon: Icon, label, children }) => (
  <div className="flex flex-col gap-2">
    <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
      <span className="rounded-full bg-gray-100 p-1.5 text-[#294cc4]">
        <Icon size={16} />
      </span>
      {label}
    </div>
    <div className="min-w-45 pl-1 text-sm font-semibold text-gray-800">{children}</div>
  </div>
);

const ModalField = ({ label, icon: Icon, children, className = '' }) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-600">
      {Icon && (
        <span className="rounded-full bg-gray-100 p-1 text-[#294cc4]">
          <Icon size={14} />
        </span>
      )}
      <span>{label}</span>
    </label>
    {children}
  </div>
);

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

function CaseDetails() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const caseData = state?.caseData;
  const [activeTab, setActiveTab] = useState('info');
  console.log('case details data:', caseData);
  // Local copy so the UI updates after an edit without refetching
  const [caseDetails, setCaseDetails] = useState(caseData || null);
  const caseId = caseDetails?.id ?? caseDetails?.caseId;

  // Dropdown state
  const [assignToId, setAssignToId] = useState(
    caseData?.assignToId ?? caseData?.assignToUserId ?? null
  );
  const [assignToOptions, setAssignToOptions] = useState([]);
  const [loadingAssignees, setLoadingAssignees] = useState(false);
  const [clientOptions, setClientOptions] = useState([]);
  const [projectOptions, setProjectOptions] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [statusValue, setStatusValue] = useState(caseData?.status || null);

  // Edit modal state
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({});

  /* ---------------- sync with route state ---------------- */
  useEffect(() => {
    setCaseDetails(caseData || null);
    setAssignToId(caseData?.assignToId ?? caseData?.assignToUserId ?? null);
    setStatusValue(caseData?.status ?? null);
  }, [caseData]);

  useEffect(() => {
    const loadClients = async () => {
      try {
        const response = await getAllClientApi();
        const clients = Array.isArray(response) ? response : response?.data || [];
        setClientOptions(
          clients.map((client) => ({
            value: client.id ?? client.accountId,
            label: client.name ?? client.accountName ?? client.clientName,
            ...client,
          }))
        );
      } catch (error) {
        console.error('Failed to load clients:', error);
        setClientOptions([]);
      }
    };

    loadClients();
  }, []);

  useEffect(() => {
    const accountId = editForm.accountId;
    if (!isEditOpen || !accountId) {
      setProjectOptions([]);
      return;
    }

    const loadProjects = async () => {
      setLoadingProjects(true);
      try {
        const response = await getclientsProject(accountId);
        const projects = Array.isArray(response) ? response : response?.data || [];
        setProjectOptions(
          projects.map((project) => ({
            value: project.id ?? project.projectId,
            label: project.projectName ?? project.name,
            ...project,
          }))
        );
      } catch (error) {
        console.error('Failed to load projects:', error);
        setProjectOptions([]);
      } finally {
        setLoadingProjects(false);
      }
    };

    loadProjects();
  }, [editForm.accountId, isEditOpen]);

  /* ---------------- load assignee / owner / mentor options ---------------- */
  useEffect(() => {
    let cancelled = false;

    const loadAssignees = async () => {
      setLoadingAssignees(true);
      try {
        const response = await getAllActiveUsresApi();
        const users = Array.isArray(response) ? response : response?.data || [];

        const options = users.map((user) => ({
          value: user.id ?? user.userId,
          label:
            `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.name || user.userName,
          ...user,
        }));

        if (!cancelled) setAssignToOptions(options);
      } catch (error) {
        console.error('Failed to load assignees:', error);
        if (!cancelled) setAssignToOptions([]);
      } finally {
        if (!cancelled) setLoadingAssignees(false);
      }
    };

    if (caseData) loadAssignees();

    return () => {
      cancelled = true;
    };
  }, [caseData]);

  /* ---------------- resolve assignee by name (legacy data) ---------------- */
  useEffect(() => {
    if (assignToId != null || !caseDetails?.assignTo) return;
    if (assignToOptions.length === 0) return;

    const assignedUser = assignToOptions.find(
      (option) => String(option.label).toLowerCase() === String(caseDetails.assignTo).toLowerCase()
    );

    if (assignedUser) setAssignToId(assignedUser.value);
  }, [assignToOptions, caseDetails, assignToId]);

  /* ---------------- static option lists ---------------- */
  const typeOptions = [
    { value: 'Change Request', label: 'Change Request' },
    { value: 'Training', label: 'Training' },
    { value: 'Feedback', label: 'Feedback' },
    { value: 'Backup', label: 'Backup' },
    { value: 'Merge from other code', label: 'Merge from other code' },
    { value: 'Bug', label: 'Bug' },
    { value: 'Testing', label: 'Testing' },
  ];

  const statusOptions = [
    { value: 'Open', label: 'Open' },
    { value: 'In Process', label: 'In Process' },
    { value: 'Assigned to Dev', label: 'Assigned to Dev' },
    { value: 'Pending', label: 'Pending' },
    { value: 'QA Testing', label: 'QA Testing' },
    { value: 'Closed', label: 'Closed' },
  ];

  const priorityOptions = [
    { value: 'P0', label: 'P0' },
    { value: 'P1', label: 'P1' },
    { value: 'P2', label: 'P2' },
    { value: 'P3', label: 'P3' },
    { value: 'P4', label: 'P4' },
  ];

  const severityOptions = [
    { value: 'Critical', label: 'Critical' },
    { value: 'High', label: 'High' },
    { value: 'Medium', label: 'Medium' },
    { value: 'Low', label: 'Low' },
  ];

  /* ---------------- inline updates (Info card) ---------------- */
  const handleUpdateCaseAssignTo = async (selectedOption) => {
    const newId = selectedOption ? selectedOption.value : null;
    setAssignToId(newId);

    try {
      await updateCaseAssignApi(caseId, newId);
      setCaseDetails((prev) =>
        prev
          ? {
              ...prev,
              assignToId: newId,
              assignTo: selectedOption?.label ?? null,
            }
          : prev
      );
      toast.success('New case assigned');
    } catch (error) {
      console.error('assign to response error:', error);
      toast.error('Failed to update assignee');
    }
  };

  const handleUpdateCaseStatus = async (newStatus) => {
    try {
      await updateCaseAssignstatusApi(caseId, newStatus);
      setCaseDetails((prev) => (prev ? { ...prev, status: newStatus } : prev));
      toast.success('Case status updated');
    } catch (error) {
      console.error('assign to response error:', error);
      toast.error('Failed to update case status');
    }
  };

  const handleStatusChange = (selectedOption) => {
    const newStatus = selectedOption?.value || null;
    setStatusValue(newStatus);
    if (newStatus) handleUpdateCaseStatus(newStatus);
  };

  /* ---------------- edit modal ---------------- */
  const openEditModal = () => {
    const caseAccountId = caseDetails?.accountId ?? caseDetails?.accountID ?? '';
    const matchingClient = clientOptions.find(
      (option) =>
        String(option.value) === String(caseAccountId) ||
        String(option.label).toLowerCase() === String(caseDetails?.clientName ?? '').toLowerCase()
    );

    setEditForm({
      clientName: matchingClient?.label ?? caseDetails?.clientName ?? '',
      subject: caseDetails?.subject ?? '',
      type: caseDetails?.type ?? '',
      details: caseDetails?.details ?? '',
      status: caseDetails?.status ?? '',
      priority: caseDetails?.priority ?? '',
      severity: caseDetails?.severity ?? '',
      assignToId: caseDetails?.assignToId ?? null,
      caseOwnerId: caseDetails?.caseOwnerId ?? null,
      seniorMentorId: caseDetails?.seniorMentorId ?? null,
      projectId: caseDetails?.projectId ?? '',
      projectName: caseDetails?.projectName ?? '',
      accountId: matchingClient?.value ?? caseAccountId,
      estimatedClosedDate: toDateInputValue(caseDetails?.estimatedClosedDate),
      actualClosedDate: toDateInputValue(caseDetails?.actualClosedDate),
    });
    setIsEditOpen(true);
  };

  const closeEditModal = () => {
    if (saving) return;
    setIsEditOpen(false);
  };

  const handleFormChange = (field, value) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleEditClientChange = (selectedOption) => {
    setEditForm((prev) => ({
      ...prev,
      accountId: selectedOption?.value ?? '',
      clientName: selectedOption?.label ?? '',
      projectId: '',
      projectName: '',
    }));
    setProjectOptions([]);
  };

  const handleEditProjectChange = (selectedOption) => {
    setEditForm((prev) => ({
      ...prev,
      projectId: selectedOption?.value ?? '',
      projectName: selectedOption?.label ?? '',
    }));
  };

  const tabs = [
    { id: 'info', label: 'Info', icon: Info },
    { id: 'document', label: 'Document', icon: FileText },
    { id: 'discussion', label: 'Discussion', icon: MessageSquare },
    { id: 'history', label: 'Case History', icon: History },
  ];

  const buildPayload = () => ({
    projectId: Number(editForm.projectId) || 0,
    accountId: Number(editForm.accountId) || 0,
    clientName: editForm.clientName || '',
    projectName: editForm.projectName || '',
    type: editForm.type || '',
    subject: editForm.subject || '',
    details: editForm.details || '',
    caseOwnerId: Number(editForm.caseOwnerId) || 0,
    status: editForm.status || '',
    assignToId: Number(editForm.assignToId) || 0,
    estimatedClosedDate: toIsoOrNull(editForm.estimatedClosedDate),
    actualClosedDate: toIsoOrNull(editForm.actualClosedDate),
    priority: editForm.priority || '',
    severity: editForm.severity || '',
    seniorMentorId: Number(editForm.seniorMentorId) || 0,
  });
  const handleBack = () => {
    if (window.history.length > 2) {
      navigate(-1);
    } else {
      navigate('/kaizen/my-active-casses', { replace: true });
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      // Backspace (but ignore when typing in input/textarea)
      const tag = e.target.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || e.target.isContentEditable;

      if (e.key === 'Backspace' && !isTyping) {
        e.preventDefault();
        handleBack();
      }

      // Alt + ArrowLeft
      if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        handleBack();
      }

      // Escape (optional)
      if (e.key === 'Escape') {
        handleBack();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBack]);

  const handleUpdateCaseDetails = async () => {
    const payload = buildPayload();

    if (!payload.subject.trim()) {
      toast.error('Subject is required');
      return;
    }

    setSaving(true);
    try {
      const response = await updateCaseDetailsByCaseIdApi(caseId, payload);
      console.log('update case details response:', response);

      const findLabel = (id) =>
        assignToOptions.find((option) => String(option.value) === String(id))?.label ?? null;

      setCaseDetails((prev) =>
        prev
          ? {
              ...prev,
              ...payload,
              assignTo: findLabel(payload.assignToId) ?? prev.assignTo,
              caseOwner: findLabel(payload.caseOwnerId) ?? prev.caseOwner,
              seniorMentor: findLabel(payload.seniorMentorId) ?? prev.seniorMentor,
              updatedAt: new Date().toISOString(),
            }
          : prev
      );

      setAssignToId(payload.assignToId || null);
      setStatusValue(payload.status || null);

      toast.success('Case details updated');
      setIsEditOpen(false);
    } catch (error) {
      console.error('update case details error:', error);
      toast.error('Failed to update case details');
    } finally {
      setSaving(false);
    }
  };

  /* ---------------- empty state ---------------- */
  if (!caseDetails) {
    return (
      <div className="rounded-lg bg-white p-8 text-center shadow-sm">
        <p className="text-gray-600">Case details are unavailable.</p>
        <button
          type="button"
          onClick={() => navigate('/kaizen/my-active-casses')}
          className="mt-4 rounded-md bg-[#042E41] px-4 py-2 text-sm text-white"
        >
          Back to My Cases
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* Header & Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 overflow-x-auto scrollbar-hide sm:gap-6">
        {/* Back button */}
        <button
          type="button"
          onClick={handleBack}
          aria-label="Back"
          className="shrink-0 rounded-full border border-[#042E41] p-1 pointer bgColor text-[#042E41] transition hover:bg-gray-100"
        >
          <ArrowLeft size={20} className="text-white" />
        </button>

        {/* Tabs */}
        <div className="flex min-w-0 flex-1 items-center gap-1 text-sm font-medium text-gray-500 sm:gap-4 md:gap-8">
          {tabs.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-2 py-4 transition ${
                  isActive ? 'border-b-2 border-[#042E41] text-[#042E41]' : 'hover:text-[#042E41]'
                }`}
              >
                <Icon size={16} className="text-[#042E41]" />
                <span className="hidden md:inline">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'document' && <CaseDetailsDocument caseData={caseDetails} />}
      {activeTab === 'discussion' && <CaseDetailsDiscussion caseData={caseDetails} />}
      {activeTab === 'history' && <CaseDetailsHistory caseData={caseDetails} />}

      {/* Main Content Card */}
      {activeTab === 'info' && (
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          {/* Case ID + Edit button */}
          <div className="mb-6 flex items-center justify-between gap-4">
            <h1 className="text-lg font-bold text-gray-800">
              Case ID: {caseDetails.id ?? caseDetails.caseId ?? '-'}
            </h1>
            <button
              type="button"
              onClick={openEditModal}
              className="inline-flex items-center gap-1.5 addButton px-3 py-2"
            >
              <Pencil size={14} />
              Edit
            </button>
          </div>

          {/* Info Grid */}
          <div className="mb-8 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {/* Row 1 */}
            <InfoField icon={User} label="Client">
              {caseDetails.clientName || '-'}
            </InfoField>

            <InfoField icon={User} label="Case Assign To">
              <Select
                value={
                  assignToOptions.find((opt) => String(opt.value) === String(assignToId)) || null
                }
                onChange={handleUpdateCaseAssignTo}
                options={assignToOptions}
                styles={customSelectStyles}
                placeholder="Select Assignee"
                isClearable
                isLoading={loadingAssignees}
                menuPortalTarget={document.body}
              />
            </InfoField>

            <InfoField icon={User} label="Case Owner">
              {caseDetails.caseOwner || '-'}
            </InfoField>

            <InfoField icon={FolderKanban} label="Project Name">
              {caseDetails.projectName || '-'}
            </InfoField>

            {/* Row 2 */}
            <InfoField icon={User} label="Senior Mentor">
              {caseDetails.seniorMentor || '-'}
            </InfoField>

            <InfoField icon={CheckSquare} label="Type">
              {caseDetails.type || '-'}
            </InfoField>

            <InfoField icon={Clock} label="Status">
              <Select
                value={statusOptions.find((opt) => opt.value === statusValue) || null}
                onChange={handleStatusChange}
                options={statusOptions}
                styles={customSelectStyles}
                placeholder="Select Status"
                menuPortalTarget={document.body}
              />
            </InfoField>

            <InfoField icon={FileText} label="Subject">
              {caseDetails.subject || '-'}
            </InfoField>

            {/* Row 3 */}
            <InfoField icon={Calendar} label="Estimated Closed Date">
              {formatDate(caseDetails.estimatedClosedDate)}
            </InfoField>

            <InfoField icon={Calendar} label="Actual Closed Date">
              {formatDate(caseDetails.actualClosedDate)}
            </InfoField>

            <InfoField icon={AlertCircle} label="Priority">
              {caseDetails.priority || '-'}
            </InfoField>

            <InfoField icon={AlertTriangle} label="Severity">
              {caseDetails.severity || '-'}
            </InfoField>
          </div>

          {/* Details Section */}
          <div className="rounded-r-md border-l-4 border-[#247bd8] bg-gray-50 p-5">
            <div className="mb-3 flex items-center gap-2 font-semibold text-gray-800">
              <FileText size={18} className="text-[#294cc4]" /> Details
            </div>
            <p className="whitespace-pre-wrap text-sm leading-6 text-gray-700">
              {caseDetails.details || '-'}
            </p>
          </div>

          {/* Metadata Footer */}
          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-gray-200 pt-4 text-sm sm:grid-cols-4">
            <div>
              <span className="font-semibold text-gray-600">Created By</span>
              <p className="mt-1 text-gray-800">{caseDetails.createdBy || '-'}</p>
            </div>
            <div>
              <span className="font-semibold text-gray-600">Created On</span>
              <p className="mt-1 text-gray-800">{formatDate(caseDetails.createdAt)}</p>
            </div>
            <div>
              <span className="font-semibold text-gray-600">Update By</span>
              <p className="mt-1 text-gray-800">{caseDetails.updatedBy || '-'}</p>
            </div>
            <div>
              <span className="font-semibold text-gray-600">Update At</span>
              <p className="mt-1 text-gray-800">{formatDate(caseDetails.updatedAt)}</p>
            </div>
          </div>
        </div>
      )}

      <Modal isOpen={isEditOpen} onClose={closeEditModal} maxWidth='w-7-xl' title={`Edit Case — ${caseId ?? ''}`}>
        <CreateCase
          editCase={caseDetails}
          onClose={closeEditModal}
          onUpdated={(payload) => {
            setCaseDetails((prev) => ({
              ...prev,
              ...payload,
              updatedAt: new Date().toISOString(),
            }));
            setAssignToId(payload.assignToId || null);
            setStatusValue(payload.status || null);
          }}
        />
      </Modal>
    </div>
  );
}

export default CaseDetails;
