import { useState, useEffect } from 'react';
import { FiSave, FiX, FiUploadCloud } from 'react-icons/fi';
import ExpensePreview from './ExpensePreview';
import { saveEmployeeExpense } from '../../../Api/hrms';
import { useDispatch, useSelector } from 'react-redux';
import { getEmployeesByBranchIds } from '../../app/features/adminHrSlice';
import { useAuth } from '../../../hook/AuthContext';
import { toast } from 'react-toastify';

function EmployeeExpenseForm({ selectedExpense, onSave, onCancel }) {
  const [saving, setSaving] = useState(false);
  const { user } = useAuth();
  const branchId = Number(user?.BranchId);
  const departmentId= user?.DepartmentId;
  const roleName= user?.RoleName;
  const dispatch = useDispatch();

  const { allEmployees, loading } = useSelector((state) => state.adminHr);

  useEffect(() => {
    if (!branchId) return;

    if (roleName === 'Admin') {
      dispatch(getEmployeesByBranchIds([branchId]));
    } else if (roleName === 'Super Admin') {
      dispatch(
        getEmployeesByBranchIds({
          branchIds: [branchId],
          departmentId,
          roleName,
        })
      );
    }
  }, [dispatch, branchId, departmentId, roleName]);

  function getEmptyForm() {
    return {
      employeeId: '',
      employeeName: '',
      department: '',
      expenseType: 'Reimbursement',
      expenseDate: '',
      claimDate: new Date().toISOString().slice(0, 10),
      category: '',
      amount: '',
      paymentMode: '',
      purpose: '',
      project: '',
      remarks: '',
      attachments: [],
    };
  }

  const [formData, setFormData] = useState(() => ({
    ...getEmptyForm(),
    ...(selectedExpense || {}),
    attachments: selectedExpense?.attachments || [],
  }));

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.readAsDataURL(file);

      reader.onload = () => {
        const base64Data = reader.result.split(',')[1];
        resolve(base64Data);
      };

      reader.onerror = () => {
        reject(new Error(`Failed to read file: ${file.name}`));
      };
    });
  };

  const inputClass ='w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]/20';
  const labelClass = 'mb-1 block text-xs font-semibold text-gray-700';

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleEmployeeChange(event) {
    const employeeId = event.target.value;

    const employee = allEmployees?.find((item) => String(item.employeeId) === employeeId);

    setFormData((previous) => ({
      ...previous,
      employeeId: employee?.employeeCode || '',
      employeeName: employee?.employeeName || '',
      department: employee?.departmentName || '',
    }));
  }
  function handleFileChange(event) {
    const selectedFiles = Array.from(event.target.files || []);
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];

    const validFiles = selectedFiles.filter((file) => {
      if (!allowedTypes.includes(file.type)) {
        alert(`${file.name}: Only PDF, JPG and PNG are allowed.`);
        return false;
      }

      if (file.size > 5 * 1024 * 1024) {
        alert(`${file.name}: Maximum file size is 5 MB.`);
        return false;
      }

      return true;
    });

    const allFiles = [...formData.attachments, ...validFiles];

    if (allFiles.length > 5) {
      alert('You can attach a maximum of 5 files.');
      event.target.value = '';
      return;
    }

    setFormData((previous) => ({
      ...previous,
      attachments: allFiles,
    }));

    event.target.value = '';
  }

  function handleRemoveFile(index) {
    setFormData((previous) => ({
      ...previous,
      attachments: previous.attachments.filter((_, fileIndex) => fileIndex !== index),
    }));
  }

  function handleReset() {
    setFormData(getEmptyForm());
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    if (
      !formData.employeeId ||
      !formData.expenseDate ||
      !formData.claimDate ||
      !formData.category ||
      !formData.purpose.trim() ||
      !formData.amount ||
      Number(formData.amount) <= 0
    ) {
      toast.error('Please fill in all required fields.');
      return;
    }
    try {
      setSaving(true);
      const attachments = await Promise.all(
        formData.attachments.map(async (file) => {
          if (file.base64Data) {
            return file;
          }

          return {
            fileName: file.name,
            contentType: file.type,
            base64Data: await fileToBase64(file),
          };
        })
      );

      const payload = {
        claimId: selectedExpense?.claimId ?? 0,
        employeeId: String(formData.employeeId),
        employeeName: formData.employeeName,
        department: formData.department,
        expenseType: formData.expenseType,
        expenseDate: `${formData.expenseDate}T00:00:00`,
        expenseCategory: formData.category,
        paymentMode: formData.paymentMode,
        purpose: formData.purpose.trim(),
        description: formData.remarks || '',
        projectClient: formData.project || '',
        amount: Number(formData.amount),
        status: selectedExpense?.status || 'Pending',
        approvedBy: null,
        attachments,
      };

      const response = await saveEmployeeExpense(payload);
      toast.success(response.message || 'Expense saved successfully');
      await onSave(response);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Something went wrong. Please try again.');
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-5 flex items-center gap-3 rounded-lg bg-[#e5eef2] px-4 py-3">
        <div className="rounded-md bg-[#042e41] p-2 text-white">
          <FiSave size={18} />
        </div>

        <h3 className="font-bold text-[#042e41]">Add / Edit Employee Expense</h3>
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="space-y-3 xl:col-span-3">
          <div>
            <label className={labelClass}>
              Employee <span className="text-red-500">*</span>
            </label>
            <select
              name="employeeId"
              value={
                allEmployees
                  ?.find((item) => item.employeeCode === formData.employeeId)
                  ?.employeeId?.toString() || ''
              }
              onChange={handleEmployeeChange}
              className={inputClass}
              required
            >
              <option value="">{loading ? 'Loading employees...' : 'Select Employee'}</option>

              {allEmployees?.map((employee) => (
                <option key={employee.employeeId} value={String(employee.employeeId)}>
                  {employee.employeeCode} - {employee.employeeName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Department</label>

            <input
              value={formData.department}
              readOnly
              placeholder="Auto-filled"
              className={`${inputClass} bg-gray-100`}
            />
          </div>

          <div>
            <label className={labelClass}>
              Claim Date <span className="text-red-500">*</span>
            </label>

            <input
              type="date"
              name="claimDate"
              value={formData.claimDate}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className={labelClass}>
              Expense Category <span className="text-red-500">*</span>
            </label>

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className={inputClass}
              required
            >
              <option value="">Select Category</option>
              <option value="Travel">Travel</option>
              <option value="Food & Beverages">Food &amp; Beverages</option>
              <option value="Fuel">Fuel</option>
              <option value="Accommodation">Accommodation</option>
              <option value="Internet & Phone">Internet &amp; Phone</option>
              <option value="Office Supplies">Office Supplies</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>
              Purpose <span className="text-red-500">*</span>
            </label>

            <textarea
              name="purpose"
              value={formData.purpose}
              onChange={handleChange}
              rows={2}
              placeholder="Enter purpose of expense"
              className={inputClass}
              required
            />
          </div>
        </div>
        <div className="space-y-3 xl:col-span-3">
          <div>
            <label className={labelClass}>Expense Type</label>

            <select
              name="expenseType"
              value={formData.expenseType}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="Reimbursement">Reimbursement</option>
              <option value="Advance">Advance</option>
              <option value="Direct Expense">Direct Expense</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>
              Expense Date <span className="text-red-500">*</span>
            </label>

            <input
              type="date"
              name="expenseDate"
              value={formData.expenseDate}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className={labelClass}>
              Amount (₹) <span className="text-red-500">*</span>
            </label>

            <input
              type="number"
              name="amount"
              min="0.01"
              step="0.01"
              value={formData.amount}
              onChange={handleChange}
              placeholder="Enter amount"
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className={labelClass}>Payment Mode</label>

            <select
              name="paymentMode"
              value={formData.paymentMode}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="">Select</option>
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Debit Card">Debit Card</option>
              <option value="Credit Card">Credit Card</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Project / Client (Optional)</label>

            <input
              name="project"
              value={formData.project || ''}
              onChange={handleChange}
              placeholder="Enter project or client"
              className={inputClass}
            />
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-3 xl:col-span-6">
          <div>
            <label className={labelClass}>Description / Remarks</label>

            <textarea
              name="remarks"
              value={formData.remarks || ''}
              onChange={handleChange}
              rows={3}
              placeholder="Enter detailed description..."
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Attach Bills / Receipts</label>

            <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#042e41]/30 bg-[#f4f8f9] p-4 text-center hover:bg-[#e5eef2]">
              <FiUploadCloud size={38} className="mb-2 text-[#042e41]" />

              <span className="text-xs text-gray-600">Drag &amp; drop files here or</span>

              <span className="mt-2 rounded-md bg-[#042e41] px-4 py-2 text-xs font-semibold !text-white">
                Choose Files
              </span>

              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            <p className="mt-2 text-[11px] text-gray-500">
              Supported formats: PDF, JPG, PNG (Max 5 MB per file)
            </p>

            {formData.attachments.length > 0 && (
              <div className="mt-2 space-y-2">
                {formData.attachments.map((file, index) => (
                  <div
                    key={`${file.name || file.fileName}-${index}`}
                    className="flex items-center justify-between gap-2 rounded border border-gray-200 px-3 py-2"
                  >
                    <span className="truncate text-xs text-gray-600">
                      {file.name || file.fileName}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleRemoveFile(index)}
                      className="text-xs font-semibold text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-5">
        <ExpensePreview formData={formData} />
      </div>

      {/* Action buttons */}
      <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-gray-200 pt-4">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center justify-center gap-2 rounded-md bg-[#042e41] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#06445e] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {saving ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              {selectedExpense ? 'Updating...' : 'Saving...'}
            </>
          ) : (
            <>
              <FiSave size={16} />
              {selectedExpense ? 'Update' : 'Save'}
            </>
          )}
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="rounded-md border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100"
        >
          Reset
        </button>

        <button
          type="button"
          onClick={onCancel}
          className="flex items-center gap-2 rounded-md border border-gray-300 bg-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200"
        >
          <FiX size={16} />
          Cancel
        </button>
      </div>
    </form>
  );
}

export default EmployeeExpenseForm;
