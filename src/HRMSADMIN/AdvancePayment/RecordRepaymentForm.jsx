import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { recordRepaymentApi } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';

const RecordRepaymentForm = ({ advanceRequest, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    paymentAmount: advanceRequest?.NextInstallmentAmount ?? '',
    paidDate: new Date().toISOString().split('T')[0],
    remarks: '',
  });

  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!advanceRequest?.RepaymentId) {
      toast.error('Repayment ID not found.');
      return;
    }

    if (!formData.paymentAmount || Number(formData.paymentAmount) <= 0) {
      toast.error('Please enter a valid payment amount.');
      return;
    }

    if (!formData.paidDate) {
      toast.error('Please select the paid date.');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        repaymentId: advanceRequest.RepaymentId,
        paymentAmount: Number(formData.paymentAmount),
        paidDate: `${formData.paidDate}T00:00:00`,
        remarks: formData.remarks.trim(),
        modifiedBy: user?.UserId,
      };

      const response = await recordRepaymentApi(payload);

      if (response?.status === 1 || response?.Status === 1) {
        toast.success(response?.message || response?.Message || 'Repayment recorded successfully.');

        await onSuccess?.();
        onClose?.();
      } else {
        toast.error(response?.message || response?.Message || 'Failed to record repayment.');
      }
    } catch (error) {
      console.error('RECORD REPAYMENT ERROR:', error);

      toast.error(
        error?.response?.data?.message ||
          error?.response?.data?.Message ||
          'Something went wrong while recording repayment.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      paymentAmount: advanceRequest?.NextInstallmentAmount ?? '',
    }));
  }, [advanceRequest]);

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Employee Name</label>
          <input
            value={advanceRequest?.EmployeeName || ''}
            readOnly
            className="inputBox w-full px-3"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Payment Amount (₹) *
          </label>
          <input
            type="number"
            name="paymentAmount"
            min="0.01"
            step="0.01"
            value={formData.paymentAmount}
            onChange={handleChange}
            required
            readOnly
            className="inputBox w-full px-3"
            placeholder="Enter payment amount"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-slate-600 w-full">Remarks</label>
          <input
            type="text"
            name="remarks"
            value={formData.remarks}
            onChange={handleChange}
            className="inputBox w-full px-3"
            placeholder="Enter remarks"
          />
        </div>
      </div>

      <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="cancelButton inline-flex min-w-[90px] items-center justify-center px-4 py-2 text-sm"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={loading}
          className="submitButton inline-flex min-w-[120px] items-center justify-center px-4 py-2 text-sm"
        >
          {loading ? 'Submitting...' : 'Final Submit'}
        </button>
      </div>
    </form>
  );
};

export default RecordRepaymentForm;
