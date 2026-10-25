import React, { useState } from 'react';
import { addCompanyApi } from '../../../Api/hrms';
import { toast } from 'react-toastify';
import { countryList, indiaStateList, timeZoneList } from '../../dataList/companyMasterData';



// ============================================================
// INITIAL FORM
// ============================================================

const INITIAL_FORM = {
    companyName: '',
    companyShortName: '',

    registrationNo: '',
    gstNo: '',
    panNo: '',
    cinNo: '',

    email: '',
    phoneNo: '',
    alternatePhoneNo: '',

    website: '',
    logo: '',

    addressLine1: '',
    addressLine2: '',

    city: '',

    // Default India
    state: '',
    country: 'India',

    pinCode: '',

    // Default India timezone
    timeZone: 'Asia/Kolkata',

    currency: 'INR',

    financialYearStart: '',
    financialYearEnd: '',

    companyLatitude: '',
    companyLongitude: '',
    attendanceRadiusMeters: '',

    isActive: true,
    createdBy: 0,
};


// ============================================================
// COMPONENT
// ============================================================

function AddCompany({ onClose }) {

    const [form, setForm] = useState(INITIAL_FORM);

    const [errors, setErrors] = useState({});

    const [logoPreview, setLogoPreview] = useState('');


    // ========================================================
    // HANDLE CHANGE
    // ========================================================

    const handleChange = (e) => {

        const {
            name,
            value,
            type,
            checked,
        } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]:
                type === 'checkbox'
                    ? checked
                    : value,
        }));


        // Clear error
        if (errors[name]) {

            setErrors((prev) => ({
                ...prev,
                [name]: '',
            }));

        }
    };


    // ========================================================
    // LOGO
    // ========================================================

    const handleLogoChange = (e) => {

        const file = e.target.files?.[0];

        if (!file) return;


        // Optional 2MB validation
        if (file.size > 2 * 1024 * 1024) {

            toast.error(
                'Logo size should not exceed 2MB.'
            );

            return;
        }


        const reader = new FileReader();

        reader.onloadend = () => {

            setLogoPreview(reader.result);

            setForm((prev) => ({
                ...prev,
                logo: reader.result,
            }));

        };

        reader.readAsDataURL(file);
    };


    // ========================================================
    // VALIDATION
    // ========================================================

    const validate = () => {

        const newErrors = {};


        // Company Name
        if (!form.companyName.trim()) {

            newErrors.companyName =
                'Company Name is required';

        }


        // Email
        if (!form.email.trim()) {

            newErrors.email =
                'Email is required';

        }
        else if (
            !/^\S+@\S+\.\S+$/.test(form.email)
        ) {

            newErrors.email =
                'Invalid email';

        }


        // Phone
        if (!form.phoneNo.trim()) {

            newErrors.phoneNo =
                'Phone number is required';

        }


        // PIN
        if (
            form.pinCode &&
            !/^\d{4,10}$/.test(form.pinCode)
        ) {

            newErrors.pinCode =
                'Invalid pin code';

        }


        // Country
        if (!form.country) {

            newErrors.country =
                'Country is required';

        }


        // State
        if (!form.state) {

            newErrors.state =
                'State is required';

        }


        // Time Zone
        if (!form.timeZone) {

            newErrors.timeZone =
                'Time Zone is required';

        }


        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };


    // ========================================================
    // SUBMIT
    // ========================================================

    const handleSubmit = async (e) => {

        e.preventDefault();


        if (!validate()) return;


        const payload = {

            // CompanyCode is NOT sent.
            // SQL Server generates it.

            companyName:
                form.companyName.trim(),

            companyShortName:
                form.companyShortName.trim(),

            registrationNo:
                form.registrationNo || null,

            gstNo:
                form.gstNo || null,

            panNo:
                form.panNo || null,

            cinNo:
                form.cinNo || null,

            email:
                form.email.trim(),

            phoneNo:
                form.phoneNo.trim(),

            alternatePhoneNo:
                form.alternatePhoneNo || null,

            website:
                form.website || null,

            logo:
                form.logo || null,

            addressLine1:
                form.addressLine1 || null,

            addressLine2:
                form.addressLine2 || null,

            city:
                form.city || null,

            state:
                form.state || null,

            country:
                form.country || 'India',

            pinCode:
                form.pinCode || null,

            timeZone:
                form.timeZone || 'Asia/Kolkata',

            currency:
                form.currency || 'INR',

            financialYearStart:
                form.financialYearStart
                    ? new Date(
                        form.financialYearStart
                    ).toISOString()
                    : null,

            financialYearEnd:
                form.financialYearEnd
                    ? new Date(
                        form.financialYearEnd
                    ).toISOString()
                    : null,

            companyLatitude:
                form.companyLatitude
                    ? Number(form.companyLatitude)
                    : null,

            companyLongitude:
                form.companyLongitude
                    ? Number(form.companyLongitude)
                    : null,

            attendanceRadiusMeters:
                form.attendanceRadiusMeters
                    ? Number(
                        form.attendanceRadiusMeters
                    )
                    : null,

            isActive:
                form.isActive,

            createdBy:
                form.createdBy,
        };


        console.log(
            'Company Payload:',
            payload
        );


        try {

            const response =
                await addCompanyApi(payload);


            console.log(
                'Response Add Company:',
                response
            );


            if (response?.status === 1) {

                toast.success(
                    response.message ||
                    'Company added successfully'
                );

                handleReset();

                if (onClose) {
                    onClose();
                }

            }
            else {

                toast.error(
                    response?.message ||
                    'Failed to add company'
                );

            }

        }
        catch (error) {

            console.error(
                'Add Company Error:',
                error
            );

            toast.error(
                error?.response?.data?.message ||
                'Something went wrong while adding company'
            );

        }
    };


    // ========================================================
    // RESET
    // ========================================================

    const handleReset = () => {

        setForm(INITIAL_FORM);

        setErrors({});

        setLogoPreview('');
    };


    // ========================================================
    // RETURN
    // ========================================================

    return (

        <div className="w-full">


            <form
                onSubmit={handleSubmit}
                className="space-y-6"
            >


                {/* =================================================
                    BASIC INFORMATION
                ================================================= */}

                <Section title="Basic Information">


                    {/* Company Name */}

                    <Field
                        label="Company Name"
                        required
                        error={errors.companyName}
                    >

                        <input
                            type="text"
                            name="companyName"
                            value={form.companyName}
                            onChange={handleChange}
                            placeholder="e.g. Gravity Web Technologies Pvt Ltd"
                            className={inputClass(
                                errors.companyName
                            )}
                        />

                    </Field>


                    {/* Short Name */}

                    <Field label="Short Name">

                        <input
                            type="text"
                            name="companyShortName"
                            value={form.companyShortName}
                            onChange={handleChange}
                            placeholder="e.g. Sudha Medical college And Hospital"
                            className={inputClass()}
                        />

                    </Field>


                    {/* Registration */}

                    <Field label="Registration No">

                        <input
                            type="text"
                            name="registrationNo"
                            value={form.registrationNo}
                            onChange={handleChange}
                            placeholder="e.g. U62099RJ2025PTC103006"
                            className={inputClass()}
                        />

                    </Field>


                    {/* Website */}

                    <Field label="Website">

                        <input
                            type="url"
                            name="website"
                            value={form.website}
                            onChange={handleChange}
                            placeholder="https://example.com"
                            className={inputClass()}
                        />

                    </Field>


                    {/* TIME ZONE */}

                    <Field
                        label="Time Zone"
                        required
                        error={errors.timeZone}
                    >

                        <select
                            name="timeZone"
                            value={form.timeZone}
                            onChange={handleChange}
                            className={inputClass(
                                errors.timeZone
                            )}
                        >

                            <option value="">
                                Select time zone
                            </option>


                            {timeZoneList.map(
                                (timezone) => (

                                    <option
                                        key={timezone.value}
                                        value={timezone.value}
                                    >
                                        {timezone.label}
                                    </option>

                                )
                            )}

                        </select>

                    </Field>

                </Section>



                {/* =================================================
                    LEGAL & TAX
                ================================================= */}

                <Section title="Legal & Tax Information">


                    {/* GST */}

                    <Field label="GST No">

                        <input
                            type="text"
                            name="gstNo"
                            value={form.gstNo}
                            onChange={handleChange}
                            placeholder="e.g. 08AAMCG0667J1Z8"
                            className={inputClass()}
                        />

                    </Field>


                    {/* PAN */}

                    <Field label="PAN No">

                        <input
                            type="text"
                            name="panNo"
                            value={form.panNo}
                            onChange={handleChange}
                            placeholder="e.g. AAMCG0667J"
                            className={inputClass()}
                        />

                    </Field>


                    {/* CIN */}

                    <Field label="CIN No">

                        <input
                            type="text"
                            name="cinNo"
                            value={form.cinNo}
                            onChange={handleChange}
                            placeholder="e.g. U62099RJ2025PTC103006"
                            className={inputClass()}
                        />

                    </Field>


                    {/* Currency */}

                    <Field label="Currency">

                        <select
                            name="currency"
                            value={form.currency}
                            onChange={handleChange}
                            className={inputClass()}
                        >

                            <option value="">
                                Select currency
                            </option>

                            <option value="INR">
                                INR - Indian Rupee
                            </option>

                            <option value="USD">
                                USD - US Dollar
                            </option>

                            <option value="EUR">
                                EUR - Euro
                            </option>

                            <option value="GBP">
                                GBP - British Pound
                            </option>

                            <option value="AED">
                                AED - UAE Dirham
                            </option>

                        </select>

                    </Field>


                    {/* Financial Year Start */}

                    <Field label="Financial Year Start">

                        <input
                            type="date"
                            name="financialYearStart"
                            value={form.financialYearStart}
                            onChange={handleChange}
                            className={inputClass()}
                        />

                    </Field>


                    {/* Financial Year End */}

                    <Field label="Financial Year End">

                        <input
                            type="date"
                            name="financialYearEnd"
                            value={form.financialYearEnd}
                            onChange={handleChange}
                            className={inputClass()}
                        />

                    </Field>

                </Section>



                {/* =================================================
                    CONTACT
                ================================================= */}

                <Section title="Contact Information">


                    {/* Email */}

                    <Field
                        label="Email"
                        required
                        error={errors.email}
                    >

                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="info@company.com"
                            className={inputClass(
                                errors.email
                            )}
                        />

                    </Field>


                    {/* Phone */}

                    <Field
                        label="Phone No"
                        required
                        error={errors.phoneNo}
                    >

                        <input
                            type="tel"
                            name="phoneNo"
                            value={form.phoneNo}
                            onChange={handleChange}
                            placeholder="e.g. 9621000017"
                            className={inputClass(
                                errors.phoneNo
                            )}
                        />

                    </Field>


                    {/* Alternate Phone */}

                    <Field label="Alternate Phone No">

                        <input
                            type="tel"
                            name="alternatePhoneNo"
                            value={form.alternatePhoneNo}
                            onChange={handleChange}
                            placeholder="e.g. 9794050017"
                            className={inputClass()}
                        />

                    </Field>

                </Section>



                {/* =================================================
                    ADDRESS
                ================================================= */}

                <Section title="Address">


                    {/* Address 1 */}

                    <Field
                        label="Address Line 1"
                        className="md:col-span-2"
                    >

                        <input
                            type="text"
                            name="addressLine1"
                            value={form.addressLine1}
                            onChange={handleChange}
                            placeholder="e.g. 2nd Floor, JS Plaza"
                            className={inputClass()}
                        />

                    </Field>


                    {/* Address 2 */}

                    <Field
                        label="Address Line 2"
                        className="md:col-span-2"
                    >

                        <input
                            type="text"
                            name="addressLine2"
                            value={form.addressLine2}
                            onChange={handleChange}
                            placeholder="e.g. D-82, Jan Path, Shyam Nagar"
                            className={inputClass()}
                        />

                    </Field>


                    {/* CITY */}

                    <Field label="City">

                        <input
                            type="text"
                            name="city"
                            value={form.city}
                            onChange={handleChange}
                            placeholder="Enter city name"
                            className={inputClass()}
                        />

                    </Field>


                    {/* STATE */}

                    <Field
                        label="State"
                        required
                        error={errors.state}
                    >

                        <select
                            name="state"
                            value={form.state}
                            onChange={handleChange}
                            className={inputClass(
                                errors.state
                            )}
                        >

                            <option value="">
                                Select state
                            </option>


                            {indiaStateList.map(
                                (state) => (

                                    <option
                                        key={state}
                                        value={state}
                                    >
                                        {state}
                                    </option>

                                )
                            )}

                        </select>

                    </Field>


                    {/* COUNTRY */}

                    <Field
                        label="Country"
                        required
                        error={errors.country}
                    >

                        <select
                            name="country"
                            value={form.country}
                            onChange={handleChange}
                            className={inputClass(
                                errors.country
                            )}
                        >

                            <option value="">
                                Select country
                            </option>


                            {countryList.map(
                                (country) => (

                                    <option
                                        key={country.code}
                                        value={country.name}
                                    >
                                        {country.name}
                                    </option>

                                )
                            )}

                        </select>

                    </Field>


                    {/* PIN */}

                    <Field
                        label="Pin Code"
                        error={errors.pinCode}
                    >

                        <input
                            type="text"
                            name="pinCode"
                            value={form.pinCode}
                            onChange={handleChange}
                            placeholder="e.g. 221001"
                            className={inputClass(
                                errors.pinCode
                            )}
                        />

                    </Field>

                </Section>



                {/* =================================================
                    LOCATION / ATTENDANCE
                ================================================= */}

                <Section title="Location & Attendance">


                    {/* Latitude */}

                    <Field label="Latitude">

                        <input
                            type="number"
                            step="any"
                            name="companyLatitude"
                            value={form.companyLatitude}
                            onChange={handleChange}
                            placeholder="e.g. 25.3176"
                            className={inputClass()}
                        />

                    </Field>


                    {/* Longitude */}

                    <Field label="Longitude">

                        <input
                            type="number"
                            step="any"
                            name="companyLongitude"
                            value={form.companyLongitude}
                            onChange={handleChange}
                            placeholder="e.g. 82.9739"
                            className={inputClass()}
                        />

                    </Field>


                    {/* Radius */}

                    <Field label="Attendance Radius (meters)">

                        <input
                            type="number"
                            name="attendanceRadiusMeters"
                            value={form.attendanceRadiusMeters}
                            onChange={handleChange}
                            placeholder="e.g. 100"
                            className={inputClass()}
                        />

                    </Field>

                </Section>



                {/* =================================================
                    LOGO
                ================================================= */}

                <Section title="Logo">

                    <Field
                        label="Company Logo"
                        className="md:col-span-2"
                    >

                        <div className="flex items-center gap-4">

                            <div className="w-20 h-20 rounded-md border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden bg-slate-50">

                                {logoPreview ? (

                                    <img
                                        src={logoPreview}
                                        alt="Logo preview"
                                        className="w-full h-full object-contain"
                                    />

                                ) : (

                                    <span className="text-slate-400 text-xs text-center px-2">
                                        No logo
                                    </span>

                                )}

                            </div>


                            <div className="flex-1">

                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleLogoChange}
                                    className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#0A5878] file:text-white hover:file:bg-[#042E41] file:cursor-pointer"
                                />

                                <p className="text-xs text-slate-400 mt-1">
                                    PNG, JPG or SVG (max 2MB)
                                </p>

                            </div>

                        </div>

                    </Field>

                </Section>



                {/* =================================================
                    STATUS
                ================================================= */}

                <Section title="Status">

                    <Field
                        label="Active"
                        className="md:col-span-2"
                    >

                        <label className="inline-flex items-center gap-3 cursor-pointer">

                            <input
                                type="checkbox"
                                name="isActive"
                                checked={form.isActive}
                                onChange={handleChange}
                                className="w-4 h-4 accent-[#0A5878] cursor-pointer"
                            />

                            <span className="text-sm text-slate-700">
                                Mark this company as active
                            </span>

                        </label>

                    </Field>

                </Section>



                {/* =================================================
                    ACTIONS
                ================================================= */}

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">

                    <button
                        type="button"
                        onClick={handleReset}
                        className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition"
                    >
                        Reset
                    </button>


                    <button
                        type="submit"
                        className="px-5 py-2 text-sm font-semibold text-white addButton"
                    >
                        Save Company
                    </button>

                </div>

            </form>

        </div>
    );
}



// ============================================================
// SECTION COMPONENT
// ============================================================

function Section({ title, children }) {

    return (

        <div className="border border-slate-200 rounded-md overflow-hidden">

            <div className="bg-slate-50 px-4 py-2 border-b border-slate-200">

                <h2 className="text-sm font-semibold text-[#042E41]">
                    {title}
                </h2>

            </div>


            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">

                {children}

            </div>

        </div>

    );
}



// ============================================================
// FIELD COMPONENT
// ============================================================

function Field({
    label,
    required,
    error,
    className = '',
    children,
}) {

    return (

        <div className={className}>

            <label className="block text-xs font-semibold text-slate-600 mb-1.5">

                {label}

                {required && (
                    <span className="text-red-500 ml-0.5">
                        *
                    </span>
                )}

            </label>


            {children}


            {error && (

                <p className="text-xs text-red-500 mt-1">
                    {error}
                </p>

            )}

        </div>

    );
}



// ============================================================
// INPUT CLASS
// ============================================================

function inputClass(error) {

    return `
        w-full px-3 py-2 text-sm rounded-md border transition outline-none
        ${
            error
                ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-200'
                : 'border-slate-300 focus:border-[#0A5878] focus:ring-1 focus:ring-[#0A5878]/20'
        }
        placeholder:text-slate-400
        bg-white text-slate-800
    `;
}


export default AddCompany;