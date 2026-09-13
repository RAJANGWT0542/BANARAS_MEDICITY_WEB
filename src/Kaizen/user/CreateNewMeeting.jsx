import React, { useEffect, useState } from 'react';
import Select from 'react-select';

// Assuming you have these API functions in your Api/kaizen file
import {
  createNewMeetingsApi,
  updateMeetingApi,
  getActiveUserByRoleNameApi,
  getAllClientApi,
} from '../../../Api/kaizen';
import { toast } from 'react-toastify';
import { useKAuth } from '../../../hook/KAuthContext';

// Static options for react-select
const meetingTypeOptions = [
  'In-person',
  'Virtual',
  'Hybrid',
  'On Client side',
  'Team',
  'Departmental',
  'Client Meeting',
].map((type) => ({ value: type, label: type }));

const priorityOptions = ['Low', 'Normal', 'Medium', 'High'].map((priority) => ({
  value: priority,
  label: priority,
}));

const occurrenceOptions = ['First Time', 'Follow-ups', 'Daily', 'Weekly', 'Monthly'].map((occ) => ({
  value: occ,
  label: occ,
}));

const toDateInputValue = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 10);
};

const toTimeInputValue = (value) => {
  if (!value) return '';
  if (typeof value === 'string') {
    const parts = value.trim().split(':');
    if (parts.length >= 2) {
      const h = parts[0].padStart(2, '0');
      const m = parts[1].padStart(2, '0');
      return `${h}:${m}`;
    }
  }
  return value;
};

function CreateNewMeeting({ onClose, editMeeting = null, initialData = null }) {
  const { refreshApp } = useKAuth();
  const activeEditMeeting = editMeeting || initialData;
  const isEditMode = Boolean(activeEditMeeting);

  const [formData, setFormData] = useState(() => ({
    title: activeEditMeeting?.title ?? '',
    type: activeEditMeeting?.type ?? 'In-person',
    priority: activeEditMeeting?.priority ?? 'Normal',
    occuring: activeEditMeeting?.occuring ?? 'First Time',
    date: toDateInputValue(activeEditMeeting?.date),
    startTime: toTimeInputValue(activeEditMeeting?.startTime),
    endTime: toTimeInputValue(activeEditMeeting?.endTime),
    organizerId: activeEditMeeting?.organizerId ?? '',
    clientId: activeEditMeeting?.clientId ?? '',
    attendees: activeEditMeeting?.attendees ?? '',
    location: activeEditMeeting?.location ?? '',
    agenda: activeEditMeeting?.agenda ?? '',
  }));

  const [organizerOptions, setOrganizerOptions] = useState([]);
  const [clientOptions, setClientOptions] = useState([]);

  useEffect(() => {
    getActiveUserByRoleName();
    getAllClient();
  }, []);

  useEffect(() => {
    if (activeEditMeeting) {
      setFormData({
        title: activeEditMeeting.title ?? '',
        type: activeEditMeeting.type ?? 'In-person',
        priority: activeEditMeeting.priority ?? 'Normal',
        occuring: activeEditMeeting.occuring ?? 'First Time',
        date: toDateInputValue(activeEditMeeting.date),
        startTime: toTimeInputValue(activeEditMeeting.startTime),
        endTime: toTimeInputValue(activeEditMeeting.endTime),
        organizerId: activeEditMeeting.organizerId ?? '',
        clientId: activeEditMeeting.clientId ?? '',
        attendees: activeEditMeeting.attendees ?? '',
        location: activeEditMeeting.location ?? '',
        agenda: activeEditMeeting.agenda ?? '',
      });
    }
  }, [activeEditMeeting]);

  const getActiveUserByRoleName = async () => {
    const roleName = 'all';
    try {
      const response = await getActiveUserByRoleNameApi(roleName);
      const users = Array.isArray(response) ? response : response?.data || [];
      const options = users.map((user) => ({
        value: user.id ?? user.userId,
        label:
          `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() ||
          user.name ||
          user.userName ||
          user.fullName,
        ...user,
      }));
      setOrganizerOptions(options);

      if (activeEditMeeting) {
        const orgVal =
          activeEditMeeting.organizerId ||
          options.find(
            (u) =>
              String(u.label).toLowerCase() ===
              String(activeEditMeeting.organizerName).toLowerCase()
          )?.value;
        if (orgVal) setFormData((prev) => ({ ...prev, organizerId: orgVal }));
      }
    } catch (error) {
      console.log(error);
    }
  };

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

      if (activeEditMeeting) {
        const clVal =
          activeEditMeeting.clientId ||
          options.find(
            (c) =>
              String(c.label).toLowerCase() === String(activeEditMeeting.clientName).toLowerCase()
          )?.value;
        if (clVal) setFormData((prev) => ({ ...prev, clientId: clVal }));
      }
    } catch (error) {
      console.log('client list error:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (selectedOption, fieldName) => {
    setFormData((prev) => ({
      ...prev,
      [fieldName]: selectedOption ? selectedOption.value : '',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const meetingId = activeEditMeeting?.id;
    console.log(activeEditMeeting)
    const payload = {
      agenda: formData.agenda,
      attendees: formData.attendees,
      clientId: Number(formData.clientId) || 0,
      date: formData.date,
      endTime: formData.endTime,
      location: formData.location,
      occuring: formData.occuring,
      organizerId: Number(formData.organizerId) || null,
      priority: formData.priority,
      startTime: formData.startTime,
      title: formData.title,
      type: formData.type,
    };

    console.log('Submitting Payload:', payload);
    try {
      if (isEditMode && meetingId) {
        await updateMeetingApi(meetingId, payload);
        toast.success('Meeting Updated Successfully');
      } else {
        await createNewMeetingsApi(payload);
        toast.success('New Meeting Created');
      }
      refreshApp();
      onClose?.();
    } catch (error) {
      console.error(error);
      toast.error(isEditMode ? 'Failed to update meeting' : 'Something went wrong');
    }
  };

  const Label = ({ icon, text, required }) => (
    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
      <span>{icon}</span>
      {text} {required && <span className="text-red-500">*</span>}
    </label>
  );

  // Shared styles for native time inputs
  const timeInputClass =
    'w-full border border-gray-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-700 cursor-pointer';

  const selectStyles = {
    placeholder: (base) => ({ ...base, color: '#d1d5db' }),
  };

  return (
    <div className="">
      {/* Global style for placeholders + native time picker icons */}
      <style>
        {`
          /* Light placeholder color for all inputs & textareas */
          input::placeholder,
          textarea::placeholder {
            color: #d1d5db !important;
            opacity: 1;
          }
          input::-webkit-input-placeholder,
          textarea::-webkit-input-placeholder { color: #d1d5db !important; }
          input::-moz-placeholder,
          textarea::-moz-placeholder { color: #d1d5db !important; }
          input:-ms-input-placeholder,
          textarea:-ms-input-placeholder { color: #d1d5db !important; }

          /* Make the native time picker indicator easy to click */
          input[type="time"]::-webkit-calendar-picker-indicator,
          input[type="date"]::-webkit-calendar-picker-indicator {
            cursor: pointer;
            opacity: 0.6;
            filter: invert(40%);
          }
          input[type="time"]::-webkit-calendar-picker-indicator:hover,
          input[type="date"]::-webkit-calendar-picker-indicator:hover {
            opacity: 1;
          }

          /* Hide the "empty" clock text color when no value is chosen */
          input[type="time"]:not(:focus):invalid {
            color: #d1d5db;
          }
        `}
      </style>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Meeting Title */}
        <div>
          <Label text="Meeting Title" required />
          <div className="relative">
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter meeting title (e.g., Q4 Planning Session)"
              className="w-full inputBox px-4"
              required
            />
          </div>
          <p className="text-xs text-gray-500 italic mt-1">Be specific and descriptive</p>
        </div>

        {/* Row 1: Type, Priority, Occurrence */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <Label text="Meeting Type" required />
            <Select
              name="type"
              value={
                meetingTypeOptions.find(
                  (opt) => opt.value?.toLowerCase() === formData.type?.toLowerCase()
                ) || null
              }
              onChange={(selected) => handleSelectChange(selected, 'type')}
              options={meetingTypeOptions}
              className="react-select"
              classNamePrefix="react-select"
              styles={selectStyles}
            />
          </div>

          <div>
            <Label text="Priority" required />
            <Select
              name="priority"
              value={
                priorityOptions.find(
                  (opt) => opt.value?.toLowerCase() === formData.priority?.toLowerCase()
                ) || null
              }
              onChange={(selected) => handleSelectChange(selected, 'priority')}
              options={priorityOptions}
              className="react-select"
              classNamePrefix="react-select"
              styles={selectStyles}
            />
          </div>

          <div>
            <Label text="Occurrence" required />
            <Select
              name="occuring"
              value={
                occurrenceOptions.find(
                  (opt) => opt.value?.toLowerCase() === formData.occuring?.toLowerCase()
                ) || null
              }
              onChange={(selected) => handleSelectChange(selected, 'occuring')}
              options={occurrenceOptions}
              className="react-select"
              classNamePrefix="react-select"
              styles={selectStyles}
            />
          </div>
        </div>

        {/* Row 2: Date, Start Time, End Time */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <Label text="Meeting Date" required />
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleInputChange}
              className={timeInputClass}
              required
            />
            <p className="text-xs text-gray-500 italic mt-1">Select a future date</p>
          </div>

          <div>
            <Label text="Start Time" required />
            <div className="relative">
              <input
                type="time"
                name="startTime"
                value={formData.startTime}
                onChange={handleInputChange}
                step="60"
                className={timeInputClass}
                required
              />
              <span className="pointer-events-none absolute right-10 top-1/2 -translate-y-1/2 text-gray-400">
                🕐
              </span>
            </div>
            <p className="text-xs text-gray-500 italic mt-1">24-hour format</p>
          </div>

          <div>
            <Label text="End Time" required />
            <div className="relative">
              <input
                type="time"
                name="endTime"
                value={formData.endTime}
                onChange={handleInputChange}
                step="60"
                className={timeInputClass}
                required
              />
              <span className="pointer-events-none absolute right-10 top-1/2 -translate-y-1/2 text-gray-400">
                🕐
              </span>
            </div>
            <p className="text-xs text-gray-500 italic mt-1">Must be after start time</p>
          </div>
        </div>

        {/* Row 3: Organizer, Client */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <Label text="Organizer" required />
            <Select
              name="organizerId"
              value={
                organizerOptions.find(
                  (opt) => String(opt.value) === String(formData.organizerId)
                ) || null
              }
              onChange={(selected) => handleSelectChange(selected, 'organizerId')}
              options={organizerOptions}
              isClearable
              placeholder="Search and select organizer"
              className="react-select"
              classNamePrefix="react-select"
              styles={selectStyles}
            />
            <p className="text-xs text-gray-500 italic mt-1">Type to search for organizer</p>
          </div>

          <div>
            <Label text="Client" />
            <Select
              name="clientId"
              value={
                clientOptions.find((opt) => String(opt.value) === String(formData.clientId)) || null
              }
              onChange={(selected) => handleSelectChange(selected, 'clientId')}
              options={clientOptions}
              isClearable
              placeholder="Search and select client (optional)"
              className="react-select"
              classNamePrefix="react-select"
              styles={selectStyles}
            />
            <p className="text-xs text-gray-500 italic mt-1">Optional: Select if client meeting</p>
          </div>
        </div>

        {/* Attendees */}
        <div>
          <Label text="Attendees" />
          <div className="relative">
            <input
              type="text"
              name="attendees"
              value={formData.attendees}
              onChange={handleInputChange}
              placeholder="Enter names separated by commas (e.g., John Doe, Jane Smith, Bob Wilson)"
              className="w-full inputBox px-2"
            />
            <span className="absolute right-3 top-3 text-gray-400">👥</span>
          </div>
          <p className="text-xs text-gray-500 italic mt-1">
            Separate multiple attendees with commas
          </p>
        </div>

        {/* Meeting Link */}
        <div>
          <Label text="Meeting Link" required />
          <div className="relative">
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleInputChange}
              placeholder="Meeting link (e.g., https://meet.google.com/xxx) or physical address"
              className="w-full inputBox px-2"
              required
            />
            <span className="absolute right-3 top-3 text-gray-400">📍</span>
          </div>
          <p className="text-xs text-gray-500 italic mt-1">
            Provide video conference link or physical address
          </p>
        </div>

        {/* Meeting Agenda */}
        <div>
          <p className="mb-2">Meeting Agenda</p>
          <div className="relative">
            <textarea
              name="agenda"
              value={formData.agenda}
              onChange={handleInputChange}
              rows="4"
              placeholder="Describe the meeting agenda, objectives, and topics to discuss..."
              className="w-full textarea"
            ></textarea>
            <span className="absolute right-3 bottom-3 text-gray-400">📄</span>
          </div>
          <p className="text-xs text-gray-500 italic mt-1">
            Provide clear agenda to help attendees prepare
          </p>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end pt-4">
          <button type="submit" className="text-white px-6 py-2 addButton">
            {isEditMode ? 'Update Meeting' : 'Create Meeting'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateNewMeeting;
