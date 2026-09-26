import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../hook/AuthContext';
import { createUpdateAnnouncemntApi } from '../../../Api/hrms';
import { toast } from 'react-toastify';

function AddAnnouncement({ selectedAnnouncement, onClose, onSuccess }) {
  const { user } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;
  const userId = user?.UserId;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    announcementType: 'General',
    publishDate: '',
    expiryDate: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const formatDateForInput = (dateStr) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return '';
      return d.toISOString().split('T')[0];
    } catch {
      return '';
    }
  };

  useEffect(() => {
    if (selectedAnnouncement) {
      setFormData({
        title: selectedAnnouncement.Title || selectedAnnouncement.title || '',
        description: selectedAnnouncement.Description || selectedAnnouncement.description || '',
        announcementType: selectedAnnouncement.AnnouncementType || selectedAnnouncement.announcementType || 'General',
        publishDate: formatDateForInput(selectedAnnouncement.PublishDate || selectedAnnouncement.publishDate),
        expiryDate: formatDateForInput(selectedAnnouncement.ExpiryDate || selectedAnnouncement.expiryDate),
      });
    } else {
      setFormData({
        title: '',
        description: '',
        announcementType: 'General',
        publishDate: '',
        expiryDate: '',
      });
    }
  }, [selectedAnnouncement]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.title.trim()) {
      setError('Title is required.');
      return;
    }
    if (!formData.publishDate) {
      setError('Publish date is required.');
      return;
    }
    if (!formData.expiryDate) {
      setError('Expiry date is required.');
      return;
    }
    if (new Date(formData.publishDate) > new Date(formData.expiryDate)) {
      setError('Publish date cannot be after expiry date.');
      return;
    }
    if (!formData.description.trim()) {
      setError('Description is required.');
      return;
    }

    setLoading(true);
    const isEdit = Boolean(selectedAnnouncement);
    const annId = selectedAnnouncement?.AnnouncementId || selectedAnnouncement?.announcementId || 0;

    const payload = isEdit
      ? {
          announcementId: Number(annId),
          companyId: Number(companyId),
          branchId: Number(branchId),
          title: formData.title.trim(),
          description: formData.description.trim(),
          announcementType: formData.announcementType,
          publishDate: formData.publishDate,
          expiryDate: formData.expiryDate,
          modifiedBy: Number(userId),
        }
      : {
          companyId: Number(companyId),
          branchId: Number(branchId),
          title: formData.title.trim(),
          description: formData.description.trim(),
          announcementType: formData.announcementType,
          publishDate: formData.publishDate,
          expiryDate: formData.expiryDate,
          createdBy: Number(userId),
        };

    try {
      console.log('Sending Announcement Payload:', payload);
      const response = await createUpdateAnnouncemntApi(payload);
      console.log('Announcement Response:', response);
      if(response?.Status===1){
        toast.success(response?.Message)
        onClose()
        onSuccess()
      }else{
        toast.error(response?.Message)
        setError(response?.Message)
      }

      
    } catch (err) {
      console.error('Error saving announcement:', err);
      setError('Something went wrong. Please try again.');
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-2">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Title */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-gray-700">
            Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Annual Sports Day"
            className="inputBox text-sm py-2 px-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        {/* Announcement Type */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-gray-700">
            Type <span className="text-red-500">*</span>
          </label>
          <select
            name="announcementType"
            value={formData.announcementType}
            onChange={handleChange}
            className="inputBox text-sm py-2 px-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="General">General</option>
            <option value="Event">Event</option>
            <option value="News">News</option>
            <option value="Policy">Policy</option>
            <option value="Holiday">Holiday</option>
            <option value="Emergency">Emergency</option>
          </select>
        </div>

        {/* Publish Date */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-gray-700">
            Publish Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            name="publishDate"
            value={formData.publishDate}
            onChange={handleChange}
            className="inputBox text-sm py-2 px-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        {/* Expiry Date */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-gray-700">
            Expiry Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            name="expiryDate"
            value={formData.expiryDate}
            onChange={handleChange}
            className="inputBox text-sm py-2 px-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
      </div>

      {/* Description */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-gray-700">
          Description <span className="text-red-500">*</span>
        </label>
        <textarea
          name="description"
          rows={4}
          value={formData.description}
          onChange={handleChange}
          placeholder="Enter detailed announcement description..."
          className="inputBox text-sm py-2 px-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-xs font-medium hover:bg-gray-50 transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="addButton px-5 py-2 text-white rounded-lg text-xs font-medium flex items-center gap-2"
        >
          {loading ? 'Saving...' : selectedAnnouncement ? 'Update Announcement' : 'Create Announcement'}
        </button>
      </div>
    </form>
  );
}

export default AddAnnouncement;