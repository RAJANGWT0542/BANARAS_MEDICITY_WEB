// CreateCase.jsx
import React, { useEffect, useState } from 'react';
import { Upload, FileText, Calendar, Paperclip, Trash2, ArrowLeft, Download } from 'lucide-react';
import Select from 'react-select';
import {
  craeteCaseApi,
  getAllActiveUsresApi,
  getAllClientApi,
  getclientsProject,
  getDocumentsTypeApi,
  updateCaseDetailsByCaseIdApi,
  uploadCaseDocumentApi,
  uploadimageOnServerApi,
} from '../../../Api/kaizen';
import { useKAuth } from '../../../hook/KAuthContext';
import { toast } from 'react-toastify';

const toDateInputValue = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

// Custom styles for react-select to match the clean UI
const selectStyles = {
  control: (provided, state) => ({
    ...provided,
    minHeight: '42px',
    borderRadius: '0.5rem',
    borderColor: state.isFocused ? '#042E41' : '#d1d5db',
    boxShadow: state.isFocused ? '0 0 0 2px rgba(4, 46, 65, 0.1)' : 'none',
    fontSize: '0.875rem',
    '&:hover': {
      borderColor: state.isFocused ? '#042E41' : '#9ca3af',
    },
  }),
  option: (provided, state) => ({
    ...provided,
    fontSize: '0.875rem',
    backgroundColor: state.isSelected ? '#042E41' : state.isFocused ? '#f3f4f6' : 'white',
    color: state.isSelected ? 'white' : '#1f2937',
    '&:active': {
      backgroundColor: '#042E41',
    },
  }),
  placeholder: (provided) => ({
    ...provided,
    color: '#9ca3af',
    fontSize: '0.875rem',
  }),
  singleValue: (provided) => ({
    ...provided,
    color: '#1f2937',
    fontSize: '0.875rem',
  }),
  menu: (provided) => ({
    ...provided,
    borderRadius: '0.5rem',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    zIndex: 50,
  }),
};

function CreateCase({ onClose, onUpdated, editCase = null }) {
  const { loginUserData, refreshApp } = useKAuth();
  const isEditMode = Boolean(editCase);
  const [loading, setLoading] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [clientOptions, setClientOptions] = useState([]);
  const [selectedClient, setSelectedClient] = useState(() =>
    editCase
      ? {
          value: editCase.accountId ?? editCase.accountID ?? 0,
          label: editCase.clientName ?? '',
        }
      : null
  );
  const [documentsType, setDocumentsType] = useState([]);
  const [selectedDocumentType, setSelectedDocumentType] = useState(null);

  // "Same Date" checkbox controls visibility of Actual Closed Date
  const [isSameDate, setIsSameDate] = useState(() => {
    if (editCase) {
      const est = toDateInputValue(editCase.estimatedClosedDate);
      const act = toDateInputValue(editCase.actualClosedDate);
      return est === act;
    }
    return true;
  });

  // Active users state (from API)
  const [activeUserOptions, setActiveUserOptions] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Project options state
  const [projectOptions, setProjectOptions] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);

  const [formData, setFormData] = useState(() => ({
    projectId: editCase?.projectId ?? 0,
    accountId: editCase?.accountId ?? editCase?.accountID ?? 0,
    clientName: editCase?.clientName ?? '',
    type: editCase?.type ?? '',
    subject: editCase?.subject ?? '',
    details: editCase?.details ?? '',
    caseOwnerId: editCase?.caseOwnerId ?? loginUserData?.id ?? 0,
    status: editCase?.status ?? 'Pending',
    projectName: editCase?.projectName ?? '',
    assignToId: editCase?.assignToId ?? 0,
    estimatedClosedDate: toDateInputValue(editCase?.estimatedClosedDate),
    actualClosedDate: toDateInputValue(editCase?.actualClosedDate),
    priority: editCase?.priority ?? '',
    severity: editCase?.severity ?? '',
    reportedBy: editCase?.reportedBy ?? '',
    reporterEmail: editCase?.reporterEmail ?? '',
    reporterPhone: editCase?.reporterPhone ?? '',
    seniorMentorId: editCase?.seniorMentorId ?? 0,
    pageLink: editCase?.pageLink ?? editCase?.pageUrl ?? '',
    pageUrl: editCase?.pageLink ?? editCase?.pageUrl ?? '',
  }));

  // Sync form state whenever editCase prop changes
  useEffect(() => {
    if (editCase) {
      const accId = editCase.accountId ?? editCase.accountID ?? 0;
      const clientNm = editCase.clientName ?? '';
      if (accId || clientNm) {
        setSelectedClient({ value: accId, label: clientNm });
      }

      const est = toDateInputValue(editCase.estimatedClosedDate);
      const act = toDateInputValue(editCase.actualClosedDate);
      setIsSameDate(est === act && Boolean(est));

      setFormData({
        projectId: editCase.projectId ?? 0,
        accountId: accId,
        clientName: clientNm,
        type: editCase.type ?? '',
        subject: editCase.subject ?? '',
        details: editCase.details ?? '',
        caseOwnerId: editCase.caseOwnerId ?? editCase.caseOwnerUserId ?? loginUserData?.id ?? 0,
        status: editCase.status ?? 'Pending',
        projectName: editCase.projectName ?? '',
        assignToId: editCase.assignToId ?? editCase.assignToUserId ?? 0,
        estimatedClosedDate: est,
        actualClosedDate: act,
        priority: editCase.priority ?? '',
        severity: editCase.severity ?? '',
        reportedBy: editCase.reportedBy ?? '',
        reporterEmail: editCase.reporterEmail ?? '',
        reporterPhone: editCase.reporterPhone ?? '',
        seniorMentorId: editCase.seniorMentorId ?? editCase.seniorMentorUserId ?? 0,
        pageLink: editCase.pageLink ?? editCase.pageUrl ?? '',
        pageUrl: editCase.pageLink ?? editCase.pageUrl ?? '',
      });
    }
  }, [editCase]);

  // Fetch clients and users on mount
  useEffect(() => {
    getAllClient();
    getAllactiveUsers();
    getDcumentsType();
  }, []);

  const getDcumentsType = async () => {
    const relatedTo = 'case';
    try {
      const response = await getDocumentsTypeApi(relatedTo);
      setDocumentsType(Array.isArray(response?.data) ? response.data : []);
    } catch (error) {
      console.log('error documets:', error);
    }
  };

  useEffect(() => {
    if (selectedClient) {
      getclientProjects(selectedClient.value);
    } else {
      setProjectOptions([]);
      setFormData((prev) => ({ ...prev, projectId: 0, projectName: '' }));
    }
  }, [selectedClient]);

  const getAllClient = async () => {
    try {
      const response = await getAllClientApi();
      const clients = Array.isArray(response) ? response : response?.data || [];
      const options = clients.map((client) => ({
        value: client.id ?? client.accountId,
        label: client.name ?? client.accountName ?? client.clientName,
        ...client,
      }));
      setClientOptions(options);
      if (isEditMode) {
        const selected = options.find(
          (option) =>
            String(option.value) === String(formData.accountId) ||
            String(option.label).toLowerCase() === String(formData.clientName).toLowerCase()
        );
        if (selected) setSelectedClient(selected);
      }
    } catch (error) {
      console.log('client list error:', error);
    }
  };

  const getAllactiveUsers = async () => {
    setLoadingUsers(true);
    try {
      const response = await getAllActiveUsresApi();
      const users = Array.isArray(response) ? response : response?.data || [];
      const options = users.map((user) => ({
        value: user.id ?? user.userId,
        label:
          `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.name || user.userName,
        image: user.profileUrl,
        ...user,
      }));
      setActiveUserOptions(options);

      if (isEditMode && editCase) {
        const findUserId = (idVal, nameVal) => {
          if (idVal) {
            const found = options.find((u) => String(u.value) === String(idVal));
            if (found) return Number(found.value);
          }
          if (nameVal) {
            const found = options.find(
              (u) => String(u.label).toLowerCase() === String(nameVal).toLowerCase()
            );
            if (found) return Number(found.value);
          }
          return Number(idVal) || 0;
        };

        setFormData((prev) => ({
          ...prev,
          assignToId: findUserId(editCase.assignToId ?? editCase.assignToUserId, editCase.assignTo),
          seniorMentorId: findUserId(
            editCase.seniorMentorId ?? editCase.seniorMentorUserId,
            editCase.seniorMentor
          ),
          caseOwnerId:
            findUserId(editCase.caseOwnerId ?? editCase.caseOwnerUserId, editCase.caseOwner) ||
            prev.caseOwnerId,
        }));
      }
    } catch (error) {
      console.log('all active users error list:', error);
      setActiveUserOptions([]);
    } finally {
      setLoadingUsers(false);
    }
  };

  const getclientProjects = async (clientId) => {
    setLoadingProjects(true);
    try {
      const response = await getclientsProject(clientId);
      const projects = Array.isArray(response) ? response : response?.data || [];
      const options = projects.map((project) => ({
        value: project.id ?? project.projectId,
        label: project.projectName ?? project.name,
        ...project,
      }));
      setProjectOptions(options);

      if (options.length > 0) {
        const existingOption = isEditMode
          ? options.find((opt) => String(opt.value) === String(formData.projectId))
          : null;
        const targetOption = existingOption || options[0];
        setFormData((prev) => ({
          ...prev,
          projectId: Number(targetOption.value) || 0,
          projectName: targetOption.label,
        }));
      } else {
        setFormData((prev) => ({
          ...prev,
          projectId: 0,
          projectName: '',
        }));
      }
    } catch (error) {
      console.log('client project list error:', error);
      setProjectOptions([]);
      setFormData((prev) => ({
        ...prev,
        projectId: 0,
        projectName: '',
      }));
    } finally {
      setLoadingProjects(false);
    }
  };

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
    { value: 'Pending', label: 'Pending' },
    { value: 'Assign to dev', label: 'Assign to dev' },
    { value: 'In Process', label: 'In Process' },
    { value: 'QA Testing', label: 'QA Testing' },
    { value: 'Reopen', label: 'Reopen' },
    { value: 'Closed', label: 'Closed' },
    { value: 'Hold', label: 'Hold' },
  ];

  const priorityOptions = [
    { value: 'P0', label: 'P0' },
    { value: 'P1', label: 'P1' },
    { value: 'P2', label: 'P2' },
    { value: 'P3', label: 'P3' },
  ];

  const severityOptions = [
    { value: 'Show Stopper', label: 'Show Stopper' },
    { value: 'Critical', label: 'Critical' },
    { value: 'Medium', label: 'Medium' },
    { value: 'Low', label: 'Low' },
  ];

  const documentTypeOptions = documentsType.map((documentType) => ({
    value: documentType.id,
    label: documentType.documentName,
  }));

  const formatUserOption = ({ label, image }) => (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      <img
        src={image}
        alt={label}
        style={{
          width: 28,
          height: 28,
          borderRadius: '50%',
          marginRight: 10,
          objectFit: 'cover',
          background: '#f0f0f0',
        }}
        onError={(e) => {
          e.target.style.display = 'none';
        }}
      />
      {label}
    </div>
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (selected, actionMeta) => {
    const { name } = actionMeta;
    setFormData((prev) => ({
      ...prev,
      [name]: selected ? selected.value : '',
    }));
  };

  const prioritySeverityMap = {
    P0: 'Show Stopper',
    P1: 'Critical',
    P2: 'Medium',
    P3: 'Low',
  };

  const handlePriorityChange = (selected) => {
    const priorityVal = selected ? selected.value : '';
    const autoSeverity = prioritySeverityMap[priorityVal] || '';
    setFormData((prev) => ({
      ...prev,
      priority: priorityVal,
      ...(autoSeverity ? { severity: autoSeverity } : {}),
    }));
  };

  const handleSelectChangeNumber = (selected, actionMeta) => {
    const { name } = actionMeta;
    setFormData((prev) => ({
      ...prev,
      [name]: selected ? selected.value : 0,
    }));
  };

  const handleClientChange = (selected) => {
    const accountId = selected
      ? Number(selected.value ?? selected.id ?? selected.accountId) || 0
      : 0;

    setSelectedClient(selected || null);
    setFormData((prev) => ({
      ...prev,
      accountId,
      clientName: selected ? selected.label : '',
    }));
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    for (const file of files) {
      try {
        const formData = new FormData();
        formData.append('file', file);
        const response = await uploadCaseDocumentApi(formData);
        const returnedPath =
          response?.data?.filePath ??
          (typeof response?.data === 'string' ? response.data : null) ??
          response?.filePath ??
          (typeof response === 'string' ? response : '');

        if (returnedPath) {
          const newAttachment = {
            id: Date.now() + Math.random(),
            name: file.name,
            size: file.size,
            type: file.type,
            file: file,
            documentType: selectedDocumentType?.label ?? '',
            documentTypeId: selectedDocumentType?.value ?? null,
            uploadedFilePath: returnedPath,
            previewUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : '',
          };
          setAttachments((prev) => [...prev, newAttachment]);
        }
      } catch (error) {
        console.error('Attachment upload error:', error);
      }
    }
    e.target.value = '';
  };

  const removeAttachment = (id) => {
    setAttachments((prev) => {
      const attachment = prev.find((att) => att.id === id);
      if (attachment?.previewUrl) URL.revokeObjectURL(attachment.previewUrl);
      return prev.filter((att) => att.id !== id);
    });
  };

  const clearAttachments = () => {
    attachments.forEach((attachment) => {
      if (attachment.previewUrl) URL.revokeObjectURL(attachment.previewUrl);
    });
    setAttachments([]);
  };

  const uploadAttachments = async (caseId) => {
    if (!caseId || attachments.length === 0) return;

    await Promise.all(
      attachments.map((attachment) => {
        if (!attachment.uploadedFilePath) return Promise.resolve();
        const payload = {
          filePath: attachment.uploadedFilePath,
          relatedToId: attachment.documentTypeId ?? 0,
          relatedToRecordId: caseId,
        };
        return uploadimageOnServerApi(payload);
      })
    );
  };

  const handleReset = () => {
    if (isEditMode) {
      setFormData({
        projectId: editCase?.projectId ?? 0,
        accountId: editCase?.accountId ?? editCase?.accountID ?? 0,
        clientName: editCase?.clientName ?? '',
        type: editCase?.type ?? '',
        subject: editCase?.subject ?? '',
        details: editCase?.details ?? '',
        caseOwnerId: editCase?.caseOwnerId ?? loginUserData?.id ?? 0,
        status: editCase?.status ?? 'Pending',
        projectName: editCase?.projectName ?? '',
        assignToId: editCase?.assignToId ?? 0,
        estimatedClosedDate: toDateInputValue(editCase?.estimatedClosedDate),
        actualClosedDate: toDateInputValue(editCase?.actualClosedDate),
        priority: editCase?.priority ?? '',
        severity: editCase?.severity ?? '',
        reportedBy: editCase?.reportedBy ?? '',
        reporterEmail: editCase?.reporterEmail ?? '',
        reporterPhone: editCase?.reporterPhone ?? '',
        seniorMentorId: editCase?.seniorMentorId ?? 0,
        pageLink: editCase?.pageLink ?? editCase?.pageUrl ?? '',
        pageUrl: editCase?.pageLink ?? editCase?.pageUrl ?? '',
      });
      setSelectedClient({
        value: editCase?.accountId ?? editCase?.accountID ?? 0,
        label: editCase?.clientName ?? '',
      });
      return;
    }

    setFormData({
      projectId: 0,
      accountId: 0,
      clientName: '',
      type: '',
      subject: '',
      details: '',
      caseOwnerId: loginUserData?.id || 0,
      status: 'Pending',
      projectName: '',
      assignToId: 0,
      estimatedClosedDate: '',
      actualClosedDate: '',
      priority: '',
      severity: '',
      reportedBy: '',
      reporterEmail: '',
      reporterPhone: '',
      seniorMentorId: 0,
      pageLink: '',
      pageUrl: '',
    });
    setIsSameDate(true);
    clearAttachments();
    setSelectedDocumentType(null);
    setSelectedClient(null);
    setProjectOptions([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      projectId: Number(formData.projectId) || 0,
      accountId: Number(formData.accountId) || 0,
      clientName: formData.clientName,
      type: formData.type,
      subject: formData.subject,
      details: formData.details,
      caseOwnerId: Number(formData.caseOwnerId || loginUserData?.id) || 0,
      status: formData.status,
      projectName: formData.projectName,
      assignToId: Number(formData.assignToId) || 0,
      estimatedClosedDate: formData.estimatedClosedDate || null,
      actualClosedDate: formData.actualClosedDate || null,
      priority: formData.priority,
      severity: formData.severity,
      reportedBy: formData.reportedBy || formData.clientName || '',
      reporterEmail: formData.reporterEmail || '',
      reporterPhone: formData.reporterPhone || '',
      seniorMentorId: Number(formData.seniorMentorId) || 0,
      pageLink: formData.pageLink || formData.pageUrl || '',
      pageUrl: formData.pageLink || formData.pageUrl || '',
    };

    try {
      const response = isEditMode
        ? await updateCaseDetailsByCaseIdApi(editCase.id ?? editCase.caseId, payload)
        : await craeteCaseApi(payload);

      if (response?.isSuccess) {
        const caseId = isEditMode ? Number(editCase.id ?? editCase.caseId) : Number(response?.data);

        if (attachments.length > 0 && !caseId) {
          throw new Error('The case id was not returned, so attachments could not be uploaded.');
        }

        if (!isEditMode && attachments.length > 0) {
          await uploadAttachments(caseId);
        }

        toast.success(
          attachments.length > 0
            ? isEditMode
              ? 'Case updated and document uploaded'
              : 'Case created and document uploaded'
            : isEditMode
              ? 'Case Updated'
              : 'Case Created'
        );

        if (!isEditMode) {
          refreshApp();
        }

        if (isEditMode) {
          onUpdated?.(payload);
        }

        onClose();
      } else {
        toast.error(
          response?.message || (isEditMode ? 'Failed to update case.' : 'Failed to create case.')
        );
      }
    } catch (error) {
      console.error(isEditMode ? 'Error updating case:' : 'Error creating case:', error);
      toast.error(isEditMode ? 'Failed to update case.' : 'Failed to create case.');
    } finally {
      setLoading(false);
    }
  };

  const getSelectedOption = (options, value) => {
    return options.find((opt) => String(opt.value) === String(value)) || null;
  };

  return (
    <div className="min-h-screen  ">
      <form onSubmit={handleSubmit} className="">
        {/* ===== HEADER ===== */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-2 gap-4">
          <div className="flex items-center gap-4">
            <h1 className="text-md md:text-md font-bold text-gray-900">
              {isEditMode ? 'Edit Case' : 'Create Case'}
            </h1>
            {/* <button
              type="button"
              onClick={onClose}
              className="text-sm font-medium textColor hover:text-blue-800 flex items-center gap-1 transition-colors"
             >
              <ArrowLeft size={16} />
              Back to Case List
            </button> */}
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 sm:flex-none px-3 py-2.5 addButton"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Case'
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-3 py-2.5 cancelButton text-white"
            >
              Cancel
            </button>
          </div>
        </div>

        {/* ===== TOP GRID (3 Columns) ===== */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-2">
          {/* Card 1: Case Details */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col gap-5">
            <h2 className="text-sm textColor font-semibold">
              Case Details
            </h2>
            
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Client Name <span className="text-red-500">*</span>
              </label>
              <Select
                options={clientOptions}
                name="clientName"
                value={selectedClient}
                onChange={handleClientChange}
                placeholder="Select client"
                isClearable
                required
                styles={selectStyles}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Subject <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Enter case subject"
                className="w-full px-3 py-2.5 inputBox text-sm"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Type <span className="text-red-500">*</span>
              </label>
              <Select
                options={typeOptions}
                name="type"
                value={getSelectedOption(typeOptions, formData.type)}
                onChange={handleSelectChange}
                placeholder="Select type"
                isClearable
                required
                styles={selectStyles}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Priority <span className="text-red-500">*</span>
                </label>
                <Select
                  options={priorityOptions}
                  name="priority"
                  value={getSelectedOption(priorityOptions, formData.priority)}
                  onChange={handlePriorityChange}
                  placeholder="Select"
                  isClearable
                  required
                  styles={selectStyles}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Severity <span className="text-red-500">*</span>
                </label>
                <Select
                  options={severityOptions}
                  name="severity"
                  value={getSelectedOption(severityOptions, formData.severity)}
                  onChange={handleSelectChange}
                  placeholder="Select"
                  isClearable
                  required
                  styles={selectStyles}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 flex-1">
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                name="details"
                value={formData.details}
                onChange={handleChange}
                placeholder="Describe the case in detail..."
                className="w-full px-3 py-2.5 inputBox text-sm resize-y flex-1"
                required
              />
            </div>
          </div>

          {/* Card 2: Assignment & Timeline */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col gap-5">
            <h2 className="text-sm textColor font-semibold">
              Assignment & Timeline
            </h2>

            {/* <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Case Owner
              </label>
              <input 
                value={loginUserData?.firstName || ''} 
                readOnly 
                className="w-full px-3 py-2.5 inputBox text-sm bg-gray-50 text-gray-500 cursor-not-allowed" 
              />
            </div> */}

            <div className='flex flex-col  justify-between items-center gap-2'>
              <div className="flex flex-col gap-1.5 w-full">
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Assign To <span className="text-red-500">*</span>
              </label>
              <Select
                options={activeUserOptions}
                name="assignToId"
                value={getSelectedOption(activeUserOptions, formData.assignToId)}
                onChange={handleSelectChangeNumber}
                placeholder="Select assignee"
                isClearable
                required
                isLoading={loadingUsers}
                styles={selectStyles}
              />
            </div>

            <div className="flex flex-col gap-1.5 w-full">
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Senior Mentor <span className="text-red-500">*</span>
              </label>
              <Select
                options={activeUserOptions}
                name="seniorMentorId"
                value={getSelectedOption(activeUserOptions, formData.seniorMentorId)}
                onChange={handleSelectChangeNumber}
                placeholder="Select senior mentor"
                isClearable
                required
                isLoading={loadingUsers}
                formatOptionLabel={formatUserOption}
                styles={selectStyles}
              />
            </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Est. Closed Date <span className="text-gray-400 text-[10px] font-normal lowercase">(Optional)</span>
                </label>
                <label className="flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isSameDate}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setIsSameDate(checked);
                      if (checked) {
                        setFormData((prev) => ({
                          ...prev,
                          actualClosedDate: prev.estimatedClosedDate,
                        }));
                      }
                    }}
                    className="rounded border-gray-300 text-[#042E41] focus:ring-[#042E41]"
                  />
                  Same Date
                </label>
              </div>
              <div className="relative">
                <input
                  type="date"
                  name="estimatedClosedDate"
                  value={formData.estimatedClosedDate}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFormData((prev) => ({
                      ...prev,
                      estimatedClosedDate: val,
                      ...(isSameDate ? { actualClosedDate: val } : {}),
                    }));
                  }}
                  className="w-full px-3 py-2.5 pr-10 inputBox text-sm"
                />
                <Calendar size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {!isSameDate && (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Actual Closed Date <span className="text-gray-400 text-[10px] font-normal lowercase">(Optional)</span>
                </label>
                <div className="relative">
                  <input
                    type="date"
                    name="actualClosedDate"
                    value={formData.actualClosedDate}
                    onChange={(e) => {
                      setFormData((prev) => ({
                        ...prev,
                        actualClosedDate: e.target.value,
                      }));
                    }}
                    className="w-full px-3 py-2.5 pr-10 inputBox text-sm"
                  />
                  <Calendar size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
              </div>
            )}
            <div className="flex flex-col gap-1.5 w-full">
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Page Url 
              </label>
              <input
                type="text"
                name="pageLink"
                value={formData.pageLink || formData.pageUrl || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  setFormData((prev) => ({
                    ...prev,
                    pageLink: val,
                    pageUrl: val,
                  }));
                }}
                placeholder="Enter Page URL"
                className="w-full px-3 py-2.5 inputBox text-sm"
              />
            </div>
          </div>

          {/* Card 3: Status & Tracking */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col gap-5">
            <h2 className="text-sm textColor font-semibold">
              Status & Tracking
            </h2>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Current Status <span className="text-red-500">*</span>
              </label>
              <Select
                options={statusOptions}
                name="status"
                value={getSelectedOption(statusOptions, formData.status)}
                onChange={handleSelectChange}
                placeholder="Select status"
                isClearable
                required
                styles={selectStyles}
              />
            </div>

            {/* Static placeholders to visually match the layout without breaking flow */}
            <div className="grid grid-cols-2 gap-4 mt-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">% Completed</label>
                <div className="w-full bg-gray-200 rounded-full h-2.5 mt-3">
                  <div className="bg-[#042E41] h-2.5 rounded-full" style={{ width: '40%' }}></div>
                </div>
                <span className="text-xs text-gray-500 text-right">40%</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Source</label>
                <input type="text" placeholder="Internal" className="w-full px-3 py-2 inputBox text-sm bg-gray-50" disabled />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Reported By</label>
                <input type="text" value={formData.reportedBy || formData.clientName} readOnly className="w-full px-3 py-2 inputBox text-sm bg-gray-50" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Reported On</label>
                <input type="text" value={new Date().toLocaleDateString()} readOnly className="w-full px-3 py-2 inputBox text-sm bg-gray-50" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Last Updated By</label>
                <input type="text" value={loginUserData?.firstName || ''} readOnly className="w-full px-3 py-2 inputBox text-sm bg-gray-50" />
              </div>
            </div>
          </div>
        </div>

        {/* ===== BOTTOM GRID (2 Columns) ===== */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 4: Documents */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col gap-4">
            <h2 className="text-sm textColor font-semibold">
              Documents
            </h2>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Document Type</label>
              <Select
                options={documentTypeOptions}
                value={selectedDocumentType}
                onChange={(selected) => setSelectedDocumentType(selected)}
                placeholder="Select document type (optional)"
                isClearable
                styles={selectStyles}
              />
            </div>

            <div className="border-2 border-dashed rounded-lg p-6 text-center relative transition-colors border-gray-300 hover:border-blue-500 bg-gray-50/50">
              <Upload size={28} className="text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500 font-medium">
                {selectedDocumentType ? 'Drop files here or click to browse' : 'Select a document type to choose a file'}
              </p>
              <p className="text-xs text-gray-400 mt-1">Max 10MB per file</p>
              <input
                type="file"
                multiple
                onChange={handleFileUpload}
                accept="image/*"
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </div>

            {attachments.length > 0 && (
              <div className="space-y-2 mt-2">
                {attachments.map((att) => (
                  <div key={att.id} className="flex items-center gap-3 p-2.5 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors">
                    <div className="w-8 h-8 rounded bg-blue-100 flex items-center justify-center shrink-0">
                      <FileText size={16} className="text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-700 truncate">{att.name}</p>
                      <p className="text-xs text-gray-400">
                        {att.documentType ? `${att.documentType} · ` : ''}
                        {(att.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                    {att.previewUrl && (
                      <img src={att.previewUrl} alt={att.name} className="w-10 h-10 object-cover rounded border border-gray-200" />
                    )}
                    <button type="button" onClick={() => removeAttachment(att.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Card 5: Reassignment / Escalation (Placeholder to match layout) */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col gap-4">
            <h2 className="text-sm textColor font-semibold">
              Reassignment / Escalation
            </h2>
            
            <div className="flex flex-col gap-1.5 flex-1">
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Reason / Remarks</label>
              <textarea
                placeholder="Enter reason for reassignment or escalation..."
                className="w-full px-3 py-2.5 inputBox text-sm resize-y flex-1 bg-gray-50"
                disabled
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Reassign To</label>
                <input type="text" placeholder="Select user" className="w-full px-3 py-2 inputBox text-sm bg-gray-50" disabled />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Reassign Date</label>
                <input type="text" placeholder="Select date" className="w-full px-3 py-2 inputBox text-sm bg-gray-50" disabled />
              </div>
            </div>
          </div>
        </div>

        {/* ===== FORM ACTIONS (Mobile Only) ===== */}
        <div className="flex sm:hidden items-center justify-end gap-3 pt-6 mt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={handleReset}
            className="flex-1 px-6 py-2.5 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors font-medium text-sm"
          >
            Reset
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-8 py-2.5 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {isEditMode ? 'Updating...' : 'Creating...'}
              </>
            ) : isEditMode ? (
              'Update Case'
            ) : (
              'Create Case'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateCase;