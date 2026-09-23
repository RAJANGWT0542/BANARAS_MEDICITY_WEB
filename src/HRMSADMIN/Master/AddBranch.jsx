import React, { useEffect, useState } from 'react';
import { addNewBranchApi, updateBranchApi, getAllCompanyApi } from '../../../Api/hrms';
import { countryList, indiaStateList } from '../../dataList/companyMasterData';
import { toast } from 'react-toastify';
import { useAuth } from '../../../hook/AuthContext';

const INITIAL_FORM = {
    companyId: '',
    branchName: '',
    branchShortName: '',
    email: '',
    phoneNo: '',
    alternatePhoneNo: '',
    gstNo: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    country: 'India',
    pinCode: '',
    managerName: '',
    isHeadOffice: false,
    isActive: true,
    createdBy: 0,
    branchType: 'Branch',
    branchLatitude: '',
    branchLongitude: '',
    branchAddress: '',
    attendanceRadiusMeters: '',
};

/* ============ VALIDATORS ============ */
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const MOBILE_REGEX = /^(\+91[- ]?)?[6-9]\d{9}$/;
const GENERAL_PHONE_REGEX = /^[+]?[\d\s\-()]{7,15}$/;
const GST_REGEX = /^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/;

function AddBranch({ onClose, editData = null, onSuccess }) {
    const { user } = useAuth();
    const [companies, setCompanies] = useState([]);
    const [companiesLoading, setCompaniesLoading] = useState(true);
    const [companiesError, setCompaniesError] = useState(null);
    const [form, setForm] = useState(INITIAL_FORM);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    // ============ POPULATE FORM IN EDIT MODE ============
    useEffect(() => {
        if (editData) {
            setForm({
                companyId: editData.CompanyId ? String(editData.CompanyId) : (editData.companyId ? String(editData.companyId) : ''),
                branchName: editData.BranchName || editData.branchName || '',
                branchShortName: editData.BranchShortName || editData.branchShortName || '',
                email: editData.Email || editData.email || '',
                phoneNo: editData.PhoneNo || editData.phoneNo || '',
                alternatePhoneNo: editData.AlternatePhoneNo || editData.alternatePhoneNo || '',
                gstNo: editData.GstNo || editData.gstNo || '',
                addressLine1: editData.AddressLine1 || editData.addressLine1 || '',
                addressLine2: editData.AddressLine2 || editData.addressLine2 || '',
                city: editData.City || editData.city || '',
                state: editData.State || editData.state || '',
                country: editData.Country || editData.country || 'India',
                pinCode: editData.PinCode || editData.pinCode || '',
                managerName: editData.ManagerName || editData.managerName || '',
                isHeadOffice: editData.IsHeadOffice !== undefined ? Boolean(editData.IsHeadOffice) : (editData.isHeadOffice !== undefined ? Boolean(editData.isHeadOffice) : false),
                isActive: editData.IsActive !== undefined ? Boolean(editData.IsActive) : (editData.isActive !== undefined ? Boolean(editData.isActive) : true),
                createdBy: editData.CreatedBy || editData.createdBy || 0,
                branchType: editData.BranchType || editData.branchType || 'Branch',
                branchLatitude: editData.BranchLatitude !== undefined && editData.BranchLatitude !== null ? editData.BranchLatitude : (editData.branchLatitude !== undefined && editData.branchLatitude !== null ? editData.branchLatitude : ''),
                branchLongitude: editData.BranchLongitude !== undefined && editData.BranchLongitude !== null ? editData.BranchLongitude : (editData.branchLongitude !== undefined && editData.branchLongitude !== null ? editData.branchLongitude : ''),
                branchAddress: editData.BranchAddress || editData.branchAddress || '',
                attendanceRadiusMeters: editData.AttendanceRadiusMeters !== undefined && editData.AttendanceRadiusMeters !== null ? editData.AttendanceRadiusMeters : (editData.attendanceRadiusMeters !== undefined && editData.attendanceRadiusMeters !== null ? editData.attendanceRadiusMeters : ''),
            });
        } else {
            setForm(INITIAL_FORM);
        }
    }, [editData]);

    // ============ FETCH COMPANIES ============
    useEffect(() => {
        const fetchCompanies = async () => {
            try {
                setCompaniesLoading(true);
                const response = await getAllCompanyApi();
                if (response?.status === 1) {
                    setCompanies(response.data || []);
                } else {
                    setCompaniesError(response?.message || 'Failed to fetch companies');
                }
            } catch (err) {
                console.log(err, 'error');
                setCompaniesError('Something went wrong while fetching companies.');
            } finally {
                setCompaniesLoading(false);
            }
        };
        fetchCompanies();
    }, []);

    // ============ HANDLE CHANGE ============
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        let newValue = type === 'checkbox' ? Boolean(checked) : value;

        // Block non-digits for phone fields (allow + at start)
        if (name === 'phoneNo' || name === 'alternatePhoneNo') {
            newValue = newValue.replace(/[^\d+]/g, '');
            if (newValue.indexOf('+') > 0) {
                newValue = newValue.replace(/\+/g, '');
            }
        }

        // Block non-digits for pin code
        if (name === 'pinCode') {
            newValue = newValue.replace(/\D/g, '').slice(0, 6);
        }

        // Uppercase GST
        if (name === 'gstNo') {
            newValue = newValue.toUpperCase();
        }

        setForm((prev) => {
            const updated = { ...prev, [name]: newValue };

            if (name === 'country') {
                updated.state = '';
            }

            return updated;
        });

        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    // ============ VALIDATION ============
    const validate = () => {
        const newErrors = {};

        // Company (required only for Add mode)
        if (!editData && !form.companyId) {
            newErrors.companyId = 'Please select a company';
        }

        // Branch Name
        if (!form.branchName.trim()) {
            newErrors.branchName = 'Branch Name is required';
        } else if (form.branchName.trim().length < 3) {
            newErrors.branchName = 'Branch Name must be at least 3 characters';
        }

        // Email
        if (!form.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!EMAIL_REGEX.test(form.email.trim())) {
            newErrors.email = 'Please enter a valid email (e.g. name@example.com)';
        }

        // Phone No (required)
        if (!form.phoneNo.trim()) {
            newErrors.phoneNo = 'Phone number is required';
        } else if (!MOBILE_REGEX.test(form.phoneNo.trim())) {
            newErrors.phoneNo = 'Enter a valid 10-digit mobile (starting with 6-9)';
        }

        // Alternate Phone (optional — validate only if filled)
        if (form.alternatePhoneNo.trim()) {
            if (!MOBILE_REGEX.test(form.alternatePhoneNo.trim())) {
                newErrors.alternatePhoneNo = 'Enter a valid 10-digit mobile (starting with 6-9)';
            } else if (form.alternatePhoneNo.trim() === form.phoneNo.trim()) {
                newErrors.alternatePhoneNo = 'Alternate phone must differ from primary phone';
            }
        }

        // GST (optional — validate only if filled)
        if (form.gstNo.trim() && !GST_REGEX.test(form.gstNo.trim())) {
            newErrors.gstNo = 'Invalid GST number (e.g. 09AAMCG0667J1Z8)';
        }

        // Pin Code
        if (!form.pinCode.trim()) {
            newErrors.pinCode = 'Pin Code is required';
        } else if (!/^\d{6}$/.test(form.pinCode.trim())) {
            newErrors.pinCode = 'Pin Code must be exactly 6 digits';
        }

        // Country
        if (!form.country) {
            newErrors.country = 'Please select a country';
        }

        // State
        if (!form.state.trim()) {
            newErrors.state = 'State is required';
        }

        // Attendance Radius
        if (form.attendanceRadiusMeters !== '' && form.attendanceRadiusMeters !== null) {
            const radius = Number(form.attendanceRadiusMeters);
            if (Number.isNaN(radius) || radius < 0) {
                newErrors.attendanceRadiusMeters = 'Radius must be a positive number';
            } else if (radius > 5000) {
                newErrors.attendanceRadiusMeters = 'Radius cannot exceed 5000 meters';
            }
        }

        // Latitude
        if (form.branchLatitude !== '') {
            const lat = Number(form.branchLatitude);
            if (Number.isNaN(lat) || lat < -90 || lat > 90) {
                newErrors.branchLatitude = 'Latitude must be between -90 and 90';
            }
        }

        // Longitude
        if (form.branchLongitude !== '') {
            const lng = Number(form.branchLongitude);
            if (Number.isNaN(lng) || lng < -180 || lng > 180) {
                newErrors.branchLongitude = 'Longitude must be between -180 and 180';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // ============ SUBMIT ============
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) {
            toast.error('Please fix the highlighted errors');
            return;
        }

        const isEdit = Boolean(editData);
        const payload = isEdit
            ? {
                branchId: Number(editData.BranchId || editData.branchId),
                branchName: form.branchName.trim(),
                branchShortName: form.branchShortName.trim(),
                branchType: form.branchType,
                email: form.email.trim(),
                phoneNo: form.phoneNo.trim(),
                alternatePhoneNo: form.alternatePhoneNo.trim(),
                gstNo: form.gstNo.trim(),
                addressLine1: form.addressLine1.trim(),
                addressLine2: form.addressLine2.trim(),
                city: form.city.trim(),
                state: form.state,
                country: form.country,
                pinCode: form.pinCode.trim(),
                managerName: form.managerName.trim(),
                isHeadOffice: form.isHeadOffice === true || form.isHeadOffice === 'true',
                isActive: form.isActive === true || form.isActive === 'true',
                branchLatitude: form.branchLatitude !== '' ? Number(form.branchLatitude) : 0,
                branchLongitude: form.branchLongitude !== '' ? Number(form.branchLongitude) : 0,
                branchAddress: form.branchAddress.trim(),
                attendanceRadiusMeters:
                    form.attendanceRadiusMeters !== ''
                        ? Number(form.attendanceRadiusMeters)
                        : 0,
                modifiedBy: Number(user?.UserId) || 1,
            }
            : {
                companyId: Number(form.companyId),
                branchName: form.branchName.trim(),
                branchShortName: form.branchShortName.trim(),
                email: form.email.trim(),
                phoneNo: form.phoneNo.trim(),
                alternatePhoneNo: form.alternatePhoneNo.trim(),
                gstNo: form.gstNo.trim(),
                addressLine1: form.addressLine1.trim(),
                addressLine2: form.addressLine2.trim(),
                city: form.city.trim(),
                state: form.state,
                country: form.country,
                pinCode: form.pinCode.trim(),
                managerName: form.managerName.trim(),
                isHeadOffice: form.isHeadOffice === true || form.isHeadOffice === 'true',
                isActive: form.isActive === true || form.isActive === 'true',
                createdBy: Number(user?.UserId) || Number(form.createdBy) || 0,
                branchType: form.branchType,
                branchLatitude: form.branchLatitude !== '' ? Number(form.branchLatitude) : 0,
                branchLongitude: form.branchLongitude !== '' ? Number(form.branchLongitude) : 0,
                branchAddress: form.branchAddress.trim(),
                attendanceRadiusMeters:
                    form.attendanceRadiusMeters !== ''
                        ? Number(form.attendanceRadiusMeters)
                        : 0,
            };

        try {
            setSubmitting(true);
            console.log(isEdit ? 'Update Branch payload:' : 'Add Branch payload:', payload);
            const response = isEdit
                ? await updateBranchApi(payload)
                : await addNewBranchApi(payload);
            console.log(isEdit ? 'Update Branch response:' : 'Add Branch response:', response);

            if (response?.status === 1) {
                toast.success(response?.message || (isEdit ? 'Branch updated successfully' : 'Branch added successfully'));
                handleReset();
                onSuccess?.();
                onClose?.();
                return;
            }

            const serverMessage =
                response?.message || (isEdit ? 'Failed to update branch' : 'Failed to add branch');

            toast.error(serverMessage);

            const lowerMsg = serverMessage.toLowerCase();
            if (lowerMsg.includes('branch name') || lowerMsg.includes('already exists')) {
                setErrors((prev) => ({ ...prev, branchName: serverMessage }));
            } else if (lowerMsg.includes('email')) {
                setErrors((prev) => ({ ...prev, email: serverMessage }));
            } else if (lowerMsg.includes('phone')) {
                setErrors((prev) => ({ ...prev, phoneNo: serverMessage }));
            } else if (lowerMsg.includes('gst')) {
                setErrors((prev) => ({ ...prev, gstNo: serverMessage }));
            } else if (lowerMsg.includes('company')) {
                setErrors((prev) => ({ ...prev, companyId: serverMessage }));
            }
        } catch (err) {
            console.log(err, 'error');
            toast.error(err?.response?.data?.message || 'Something went wrong');
        } finally {
            setSubmitting(false);
        }
    };

    const handleReset = () => {
        if (editData) {
            setForm({
                companyId: editData.CompanyId ? String(editData.CompanyId) : (editData.companyId ? String(editData.companyId) : ''),
                branchName: editData.BranchName || editData.branchName || '',
                branchShortName: editData.BranchShortName || editData.branchShortName || '',
                email: editData.Email || editData.email || '',
                phoneNo: editData.PhoneNo || editData.phoneNo || '',
                alternatePhoneNo: editData.AlternatePhoneNo || editData.alternatePhoneNo || '',
                gstNo: editData.GstNo || editData.gstNo || '',
                addressLine1: editData.AddressLine1 || editData.addressLine1 || '',
                addressLine2: editData.AddressLine2 || editData.addressLine2 || '',
                city: editData.City || editData.city || '',
                state: editData.State || editData.state || '',
                country: editData.Country || editData.country || 'India',
                pinCode: editData.PinCode || editData.pinCode || '',
                managerName: editData.ManagerName || editData.managerName || '',
                isHeadOffice: editData.IsHeadOffice !== undefined ? Boolean(editData.IsHeadOffice) : (editData.isHeadOffice !== undefined ? Boolean(editData.isHeadOffice) : false),
                isActive: editData.IsActive !== undefined ? Boolean(editData.IsActive) : (editData.isActive !== undefined ? Boolean(editData.isActive) : true),
                createdBy: editData.CreatedBy || editData.createdBy || 0,
                branchType: editData.BranchType || editData.branchType || 'Branch',
                branchLatitude: editData.BranchLatitude !== undefined && editData.BranchLatitude !== null ? editData.BranchLatitude : (editData.branchLatitude !== undefined && editData.branchLatitude !== null ? editData.branchLatitude : ''),
                branchLongitude: editData.BranchLongitude !== undefined && editData.BranchLongitude !== null ? editData.BranchLongitude : (editData.branchLongitude !== undefined && editData.branchLongitude !== null ? editData.branchLongitude : ''),
                branchAddress: editData.BranchAddress || editData.branchAddress || '',
                attendanceRadiusMeters: editData.AttendanceRadiusMeters !== undefined && editData.AttendanceRadiusMeters !== null ? editData.AttendanceRadiusMeters : (editData.attendanceRadiusMeters !== undefined && editData.attendanceRadiusMeters !== null ? editData.attendanceRadiusMeters : ''),
            });
        } else {
            setForm(INITIAL_FORM);
        }
        setErrors({});
    };

    const isIndia = form.country === 'India';

    // ============ LOADING / ERROR ============
    if (companiesLoading) {
        return (
            <div className="flex items-center justify-center h-40 text-slate-500 text-sm">
                Loading companies...
            </div>
        );
    }

    if (companiesError) {
        return (
            <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-md text-sm">
                {companiesError}
            </div>
        );
    }

    return (
        <div className="w-full">
            {/* HEADER */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <p className="text-xs text-slate-500 mt-0.5">
                        {editData ? 'Update branch details below.' : 'Select a company and fill in the branch details below.'}
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                {/* COMPANY (Only in Add mode) */}
                {!editData && (
                    <Section title="Select Company">
                        <Field label="Company" required error={errors.companyId} className="md:col-span-2">
                            <select
                                name="companyId"
                                value={form.companyId}
                                onChange={handleChange}
                                className={inputClass(errors.companyId)}
                            >
                                <option value="">-- Select a company --</option>
                                {companies.map((c) => (
                                    <option key={c.CompanyId} value={c.CompanyId}>
                                        {c.CompanyName}
                                        {c.CompanyShortName ? ` (${c.CompanyShortName})` : ''}
                                    </option>
                                ))}
                            </select>
                            {companies.length === 0 && (
                                <p className="text-xs text-amber-600 mt-1">
                                    No companies found. Please add a company first.
                                </p>
                            )}
                        </Field>
                    </Section>
                )}

                {/* BASIC INFO */}
                <Section title="Branch Information">
                    <Field
                        label="Branch Name"
                        required
                        error={errors.branchName}
                        className="md:col-span-2"
                    >
                        <input
                            type="text"
                            name="branchName"
                            value={form.branchName}
                            onChange={handleChange}
                            placeholder="e.g. Gravity Web Technologies Pvt Ltd - Lucknow"
                            className={inputClass(errors.branchName)}
                        />
                    </Field>

                    <Field label="Branch Short Name">
                        <input
                            type="text"
                            name="branchShortName"
                            value={form.branchShortName}
                            onChange={handleChange}
                            placeholder="e.g. GWT-LKO"
                            className={inputClass()}
                        />
                    </Field>

                    <Field label="Branch Type">
                        <select
                            name="branchType"
                            value={form.branchType}
                            onChange={handleChange}
                            className={inputClass()}
                        >
                            <option value="Branch">Branch</option>
                            <option value="Head Office">Head Office</option>
                            <option value="Franchise">Franchise</option>
                            <option value="Warehouse">Warehouse</option>
                        </select>
                    </Field>

                    <Field label="Manager Name">
                        <input
                            type="text"
                            name="managerName"
                            value={form.managerName}
                            onChange={handleChange}
                            placeholder="e.g. Amit Kumar"
                            className={inputClass()}
                        />
                    </Field>

                    <Field label="GST No" error={errors.gstNo}>
                        <input
                            type="text"
                            name="gstNo"
                            value={form.gstNo}
                            onChange={handleChange}
                            placeholder="e.g. 09AAMCG0667J1Z8"
                            maxLength={15}
                            className={`${inputClass(errors.gstNo)} uppercase`}
                        />
                    </Field>
                </Section>

                {/* CONTACT */}
                <Section title="Contact Information">
                    <Field label="Email" required error={errors.email}>
                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="lucknow@gravitywebtechnologies.com"
                            className={inputClass(errors.email)}
                            autoComplete="email"
                        />
                    </Field>

                    <Field label="Phone No" required error={errors.phoneNo}>
                        <input
                            type="tel"
                            name="phoneNo"
                            value={form.phoneNo}
                            onChange={handleChange}
                            placeholder="e.g. 9876543210"
                            maxLength={13}
                            className={inputClass(errors.phoneNo)}
                            autoComplete="tel"
                        />
                    </Field>

                    <Field label="Alternate Phone No" error={errors.alternatePhoneNo}>
                        <input
                            type="tel"
                            name="alternatePhoneNo"
                            value={form.alternatePhoneNo}
                            onChange={handleChange}
                            placeholder="e.g. 9876543211"
                            maxLength={13}
                            className={inputClass(errors.alternatePhoneNo)}
                        />
                    </Field>
                </Section>

                {/* ADDRESS */}
                <Section title="Address">
                    <Field label="Branch Address" className="md:col-span-2">
                        <input
                            type="text"
                            name="branchAddress"
                            value={form.branchAddress}
                            onChange={handleChange}
                            placeholder="Hazratganj, Lucknow, Uttar Pradesh, India - 226001"
                            className={inputClass()}
                        />
                    </Field>

                    <Field label="Address Line 1" className="md:col-span-2">
                        <input
                            type="text"
                            name="addressLine1"
                            value={form.addressLine1}
                            onChange={handleChange}
                            placeholder="e.g. Hazratganj"
                            className={inputClass()}
                        />
                    </Field>

                    <Field label="Address Line 2" className="md:col-span-2">
                        <input
                            type="text"
                            name="addressLine2"
                            value={form.addressLine2}
                            onChange={handleChange}
                            placeholder="e.g. Lucknow"
                            className={inputClass()}
                        />
                    </Field>

                    <Field label="City">
                        <input
                            type="text"
                            name="city"
                            value={form.city}
                            onChange={handleChange}
                            placeholder="e.g. Lucknow"
                            className={inputClass()}
                        />
                    </Field>

                    <Field label="Country" required error={errors.country}>
                        <select
                            name="country"
                            value={form.country}
                            onChange={handleChange}
                            className={inputClass(errors.country)}
                        >
                            <option value="">-- Select country --</option>
                            {countryList.map((c) => (
                                <option key={c.code} value={c.name}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </Field>

                    <Field label="State" required error={errors.state}>
                        {isIndia ? (
                            <select
                                name="state"
                                value={form.state}
                                onChange={handleChange}
                                className={inputClass(errors.state)}
                            >
                                <option value="">-- Select state --</option>
                                {indiaStateList.map((s) => (
                                    <option key={s} value={s}>
                                        {s}
                                    </option>
                                ))}
                            </select>
                        ) : (
                            <input
                                type="text"
                                name="state"
                                value={form.state}
                                onChange={handleChange}
                                placeholder="Enter state / province"
                                className={inputClass(errors.state)}
                            />
                        )}
                    </Field>

                    <Field label="Pin Code" required error={errors.pinCode}>
                        <input
                            type="text"
                            name="pinCode"
                            value={form.pinCode}
                            onChange={handleChange}
                            placeholder="e.g. 226001"
                            maxLength={6}
                            inputMode="numeric"
                            className={inputClass(errors.pinCode)}
                        />
                    </Field>
                </Section>

                {/* LOCATION */}
                <Section title="Location & Attendance">
                    <Field label="Branch Latitude" error={errors.branchLatitude}>
                        <input
                            type="number"
                            step="any"
                            name="branchLatitude"
                            value={form.branchLatitude}
                            onChange={handleChange}
                            placeholder="e.g. 26.8467"
                            className={inputClass(errors.branchLatitude)}
                        />
                    </Field>

                    <Field label="Branch Longitude" error={errors.branchLongitude}>
                        <input
                            type="number"
                            step="any"
                            name="branchLongitude"
                            value={form.branchLongitude}
                            onChange={handleChange}
                            placeholder="e.g. 80.9462"
                            className={inputClass(errors.branchLongitude)}
                        />
                    </Field>

                    <Field
                        label="Attendance Radius (meters)"
                        error={errors.attendanceRadiusMeters}
                        className="md:col-span-2"
                    >
                        <input
                            type="number"
                            name="attendanceRadiusMeters"
                            value={form.attendanceRadiusMeters}
                            onChange={handleChange}
                            placeholder="e.g. 200"
                            min={0}
                            max={5000}
                            className={inputClass(errors.attendanceRadiusMeters)}
                        />
                        <p className="text-xs text-slate-400 mt-1">
                            Employees must be within this radius (in meters) to mark attendance.
                        </p>
                    </Field>
                </Section>

                {/* FLAGS */}
                <Section title="Status">
                    <Field label="Head Office" className="md:col-span-2">
                        <label className="inline-flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                name="isHeadOffice"
                                checked={form.isHeadOffice}
                                onChange={handleChange}
                                className="w-4 h-4 accent-[#0A5878] cursor-pointer"
                            />
                            <span className="text-sm text-slate-700">
                                Mark this branch as the head office
                            </span>
                        </label>
                    </Field>

                    <Field label="Active" className="md:col-span-2">
                        <label className="inline-flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                name="isActive"
                                checked={form.isActive}
                                onChange={handleChange}
                                className="w-4 h-4 accent-[#0A5878] cursor-pointer"
                            />
                            <span className="text-sm text-slate-700">
                                Mark this branch as active
                            </span>
                        </label>
                    </Field>
                </Section>

                {/* ACTIONS */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleReset}
                        className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition"
                    >
                        Reset
                    </button>
                    <button
                        type="submit"
                        disabled={submitting || (!editData && companies.length === 0)}
                        className="px-5 py-2 text-sm font-semibold text-white addButton disabled:cursor-not-allowed"
                    >
                        {submitting ? (editData ? 'Updating...' : 'Saving...') : (editData ? 'Update Branch' : 'Save Branch')}
                    </button>
                </div>
            </form>
        </div>
    );
}

/* ============ HELPERS ============ */

function Section({ title, children }) {
    return (
        <div className="border border-slate-200 rounded-md overflow-hidden">
            <div className="bg-slate-50 px-4 py-2 border-b border-slate-200">
                <h2 className="text-sm font-semibold text-[#042E41]">{title}</h2>
            </div>
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                {children}
            </div>
        </div>
    );
}

function Field({ label, required, error, className = '', children }) {
    return (
        <div className={className}>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                {label}
                {required && <span className="text-red-500 ml-0.5">*</span>}
            </label>
            {children}
            {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
        </div>
    );
}

function inputClass(error) {
    return `
        w-full px-3 py-2 text-sm rounded-md border transition outline-none
        ${
            error
                ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-200'
                : 'border-slate-300 focus:border-[#0A5878] focus:ring-1 focus:ring-[#0A5878]/20'
        }
        placeholder:text-slate-400 bg-white text-slate-800
    `;
}

export default AddBranch;