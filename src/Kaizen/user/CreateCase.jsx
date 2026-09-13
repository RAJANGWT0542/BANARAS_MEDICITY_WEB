// CreateCase.jsx
import React, { useEffect, useState } from 'react';
import { Upload, FileText, Calendar, Paperclip, Trash2 } from 'lucide-react';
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

  // Fetch projects when selectedClient changes (project field hidden from UI,
  // but projectId/projectName still sent in payload)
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
      console.log('client list:', response);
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

  // Fetch all active users and format for react-select
  const getAllactiveUsers = async () => {
    setLoadingUsers(true);
    try {
      const response = await getAllActiveUsresApi();
      console.log('all active users list:', response);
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
      console.log('client project list:', response);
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

  // Static options for other dropdowns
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

  // ---------- Custom format for user options (shows image + name) ----------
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

  // ---------- Handlers ----------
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

  // Handle file upload – Document Type is optional
  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    for (const file of files) {
      try {
        const formData = new FormData();
        formData.append('file', file);
        const response = await uploadCaseDocumentApi(formData);
        console.log('upload 1 response:', response);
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
        console.log('upload 2 attachment payload:', payload);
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

    // projectId/projectName are still sent in payload even though the field is hidden from UI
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
    };

    try {
      const response = isEditMode
        ? await updateCaseDetailsByCaseIdApi(editCase.id ?? editCase.caseId, payload)
        : await craeteCaseApi(payload);

      console.log(isEditMode ? 'Case updated:' : 'Case created:', response);

      if (response?.isSuccess) {
        const caseId = isEditMode ? Number(editCase.id ?? editCase.caseId) : Number(response?.data);

        console.log('CASE ID:', caseId);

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
    <div className="min-h-screen ">
      <form onSubmit={handleSubmit} className="mx-auto ">
        <div className=" space-y-6">
          {/* ===== CASE INFORMATION ===== */}
          <div>
            <h2 className="text-lg font-semibold text-[#042E41] border-b border-gray-200 pb-2 mb-5">
              Case Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
              {/* Client Name */}
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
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
                  className="react-select"
                  classNamePrefix="react-select"
                />
              </div>

              {/* Project Name field intentionally hidden from UI.
                                projectId/projectName are still computed and sent in payload. */}

              {/* Type */}
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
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
                  className="react-select"
                  classNamePrefix="react-select"
                />
              </div>

              {/* Status */}
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
                  Status <span className="text-red-500">*</span>
                </label>
                <Select
                  options={statusOptions}
                  name="status"
                  value={getSelectedOption(statusOptions, formData.status)}
                  onChange={handleSelectChange}
                  placeholder="Select status"
                  isClearable
                  required
                  className="react-select"
                  classNamePrefix="react-select"
                />
              </div>

              {/* Priority */}
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
                  Priority <span className="text-red-500">*</span>
                </label>
                <Select
                  options={priorityOptions}
                  name="priority"
                  value={getSelectedOption(priorityOptions, formData.priority)}
                  onChange={handlePriorityChange}
                  placeholder="Select priority"
                  isClearable
                  required
                  className="react-select"
                  classNamePrefix="react-select"
                />
              </div>

              {/* Severity */}
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
                  Severity <span className="text-red-500">*</span>
                </label>
                <Select
                  options={severityOptions}
                  name="severity"
                  value={getSelectedOption(severityOptions, formData.severity)}
                  onChange={handleSelectChange}
                  placeholder="Select severity"
                  isClearable
                  required
                  className="react-select"
                  classNamePrefix="react-select"
                />
              </div>

              {/* Case Owner (read-only, from loginUserData) */}
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
                  Case Owner <span className="text-red-500">*</span>
                </label>
                <input value={loginUserData?.firstName || ''} readOnly className="px-4 inputBox" />
              </div>

              {/* Assign To - dynamic from API */}
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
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
                  className="react-select"
                  classNamePrefix="react-select"
                />
              </div>

              {/* Senior Mentor - dynamic from API */}
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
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
                  className="react-select"
                  classNamePrefix="react-select"
                />
              </div>

              {/* Est. Closed Date + "Same Date" checkbox */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">
                    Est. Closed Date{' '}
                    <span className="text-gray-400 text-xs font-normal">(Optional)</span>
                  </label>
                  <label className="flex items-center gap-1 text-xs text-gray-600 cursor-pointer select-none">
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
                    className="w-full px-3 py-2.5 pr-10 inputBox"
                  />
                  <Calendar
                    size={16}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                </div>
              </div>

              {/* Actual Closed Date – only shown when "Same Date" is unchecked.
                                Payload behaviour remains unchanged. */}
              {!isSameDate && (
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">
                    Actual Closed Date{' '}
                    <span className="text-gray-400 text-xs font-normal">(Optional)</span>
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
                      className="w-full px-3 py-2.5 pr-10 inputBox"
                    />
                    <Calendar
                      size={16}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                    />
                  </div>
                </div>
              )}

              {/* Subject */}
              <div className="md:col-span-2 flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
                  Subject <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Enter case subject"
                  className="w-full px-3 py-2.5 inputBox"
                  required
                />
              </div>

              {/* Details */}
              <div className="md:col-span-2 flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
                  Details <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="details"
                  value={formData.details}
                  onChange={handleChange}
                  placeholder="Describe the case in detail..."
                  rows={5}
                  className="w-full px-3 py-2.5 inputBox resize-y"
                  required
                />
              </div>
            </div>
          </div>

          {/* ===== ATTACHMENTS ===== */}
          <div>
            <h2 className="text-lg font-semibold text-[#042E41] border-b border-gray-200 pb-2 mb-5 flex items-center">
              <Paperclip size={18} className="mr-2" />
              Attachments <span className="text-gray-400 text-sm font-normal ml-2">(Optional)</span>
            </h2>

            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-gray-200">
                <label className="text-sm font-medium text-gray-700">Document Type</label>
                <Select
                  options={documentTypeOptions}
                  value={selectedDocumentType}
                  onChange={(selected) => {
                    setSelectedDocumentType(selected);
                  }}
                  placeholder="Select document type (optional)"
                  isClearable
                  className="react-select mt-1"
                  classNamePrefix="react-select"
                />
              </div>
              <div className="p-4">
                <div className="border-2 border-dashed rounded-lg p-8 text-center relative transition-colors border-gray-300 hover:border-[#042E41]">
                  <Upload size={32} className="text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">
                    {selectedDocumentType
                      ? 'Drop files here or click to browse'
                      : 'Select a document type to choose a file'}
                  </p>
                  <input
                    type="file"
                    multiple
                    onChange={handleFileUpload}
                    accept="image/*"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
              </div>

              {attachments.length > 0 && (
                <div className="border-t border-gray-200 p-4 space-y-2">
                  {attachments.map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center gap-3 p-2.5 bg-gray-50 rounded-lg border border-gray-200 hover:border-[#042E41]/30 transition-colors"
                    >
                      <div className="w-8 h-8 rounded bg-[#042E41]/10 flex items-center justify-center shrink-0">
                        <FileText size={16} className="text-[#042E41]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-700 truncate">{att.name}</p>
                        <p className="text-xs text-gray-400">
                          {att.documentType ? `${att.documentType} · ` : ''}
                          {(att.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                      {att.previewUrl && (
                        <img
                          src={att.previewUrl}
                          alt={att.name}
                          className="w-12 h-12 object-cover rounded border border-gray-200"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => removeAttachment(att.id)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ===== FORM ACTIONS ===== */}
          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={handleReset}
              className="w-full sm:w-auto px-6 py-2.5 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors font-medium"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-8 py-2.5 bg-linear-to-r from-[#042E41] to-[#063a4f] text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-[#042E41]/25 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <div>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {isEditMode ? 'Updating...' : 'Creating...'}
                </div>
              ) : isEditMode ? (
                'Update Case'
              ) : (
                'Create Case'
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default CreateCase;
