import React, { useState, useEffect, useRef } from 'react';
import Modal from '../../../components/Modal';
import { Lock, Eye, EyeOff, ShieldCheck, AlertCircle, KeyRound } from 'lucide-react';
import { verifyMasterPasswordApi, validatePasswordForSalarySlipApi } from '../../../../Api/hrms';
import { toast } from 'react-toastify';

const VerifyMasterPasswordModal = React.memo(({
  isOpen,
  onClose,
  onSuccess,
  employeeId = 0,
  cellData = null,
}) => {
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const inputRef = useRef(null);

  // Reset state when modal opens or closes
  useEffect(() => {
    if (isOpen) {
      setPassword('');
      setErrorMessage('');
      setShowPassword(false);
      // Auto-focus input
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }, 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const employeeName =
    cellData?.employee?.EmployeeName ||
    cellData?.record?.EmployeeName ||
    '';
  const attendanceDate =
    cellData?.record?.AttendanceDate ||
    cellData?.day?.fullDate ||
    '';

  const handleVerify = async (e) => {
    e?.preventDefault();

    const trimmedPassword = password.trim();
    if (!trimmedPassword) {
      setErrorMessage('Master Password is required.');
      return;
    }

    if (trimmedPassword.length < 3) {
      setErrorMessage('Password must be at least 3 characters.');
      return;
    }

    try {
      setIsVerifying(true);
      setErrorMessage('');

      const targetEmpId =
        employeeId ||
        cellData?.employee?.EmployeeId ||
        cellData?.record?.EmployeeId ||
        0;

      // Call verification API
      let response;
      if (typeof verifyMasterPasswordApi === 'function') {
        response = await verifyMasterPasswordApi(trimmedPassword, targetEmpId);
      } else {
        response = await validatePasswordForSalarySlipApi(targetEmpId, trimmedPassword);
      }

      console.log('Master Password Verification Response:', response);

      const isValid =
        response?.isValid === true ||
        response?.status === 1 ||
        response?.Status === 1 ||
        response?.Success === true ||
        response?.success === true ||
        response?.data?.isValid === true;

      if (isValid) {
        toast.success('Master password verified successfully!');
        if (typeof onSuccess === 'function') {
          onSuccess(trimmedPassword);
        }
      } else {
        const msg =
          response?.message ||
          response?.Message ||
          response?.data?.message ||
          'Invalid Master Password. Access denied.';
        setErrorMessage(msg);
        toast.error(msg);
      }
    } catch (error) {
      console.error('Master password verification error:', error);
      const msg =
        error?.response?.data?.message ||
        error?.response?.data?.Message ||
        error?.message ||
        'Password verification failed. Please try again.';
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Verify Master Password"
      subtitle="Security authorization required to edit duty roster"
      maxWidth="max-w-md"
    >
      <form onSubmit={handleVerify} className="p-6 space-y-5">
        {/* Security Header Banner */}
        <div className="flex items-start gap-3 p-3.5 bg-amber-50 border border-amber-200/80 rounded-xl">
          <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
            <Lock className="w-5 h-5 text-amber-600" />
          </div>
          <div className="text-xs">
            <h4 className="font-bold text-amber-900">Protected Shift Update</h4>
            <p className="text-amber-800/90 mt-0.5 leading-relaxed">
              Updating employee shift requires master password authorization.
            </p>
            {(employeeName || attendanceDate) && (
              <div className="mt-2 pt-2 border-t border-amber-200/60 flex flex-wrap gap-x-3 text-[11px] text-amber-900 font-medium">
                {employeeName && <span>Employee: <strong>{employeeName}</strong></span>}
                {attendanceDate && <span>Date: <strong>{String(attendanceDate).split('T')[0]}</strong></span>}
              </div>
            )}
          </div>
        </div>

        {/* Password Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Enter Master Password <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <KeyRound className="w-4 h-4" />
            </div>
            <input
              ref={inputRef}
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errorMessage) setErrorMessage('');
              }}
              placeholder="Enter your master password"
              disabled={isVerifying}
              className={`w-full pl-9 pr-10 py-2.5 bg-slate-50 border rounded-xl text-xs font-medium text-slate-900 placeholder-slate-400 transition-all focus:bg-white focus:outline-none focus:ring-2 ${
                errorMessage
                  ? 'border-rose-400 focus:ring-rose-200 focus:border-rose-500 bg-rose-50/20'
                  : 'border-slate-300 focus:ring-[#042e41]/20 focus:border-[#042e41]'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="flex items-center gap-1.5 mt-2 text-xs text-rose-600 font-medium">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        {/* Modal Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={isVerifying}
            className="cancelButton px-4 py-2"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isVerifying || !password.trim()}
            className="addButton px-5 py-2 flex items-center gap-2"
          >
            {isVerifying ? (
              <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <ShieldCheck className="w-4 h-4" />
            )}
            <span>{isVerifying ? "Verifying..." : "Verify & Open Shift"}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
});

export default VerifyMasterPasswordModal;