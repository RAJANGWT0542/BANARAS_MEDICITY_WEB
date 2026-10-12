// src/components/ViewSalarySlip.jsx
import React, { useEffect, useState } from 'react';
import {
  downloadEmployeeSalarySlipApi,
  getEmployeeSalarySlipMonthWiseApi,
  validatePasswordForSalarySlipApi,
} from '../../../Api/hrms';
import Swal from 'sweetalert2';

import GlobalLoader from '../../components/GlobalLoader';

/* ---------- Helpers ---------- */
const formatINR = (n) =>
  Number(n || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(
    2,
    '0'
  )}/${d.getFullYear()}`;
};

const numberToWords = (num) => {
  const a = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen',
  ];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const inWords = (n) => {
    if (n < 20) return a[n];
    if (n < 100) return b[Math.floor(n / 10)] + (n % 10 ? ' ' + a[n % 10] : '');
    if (n < 1000)
      return a[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + inWords(n % 100) : '');
    if (n < 100000)
      return (
        inWords(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 ? ' ' + inWords(n % 1000) : '')
      );
    if (n < 10000000)
      return (
        inWords(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 ? ' ' + inWords(n % 100000) : '')
      );
    return (
      inWords(Math.floor(n / 10000000)) +
      ' Crore' +
      (n % 10000000 ? ' ' + inWords(n % 10000000) : '')
    );
  };

  const rupees = Math.floor(num);
  const paise = Math.round((num - rupees) * 100);
  let words = inWords(rupees) + ' Rupees';
  if (paise) words += ' and ' + inWords(paise) + ' Paise';
  return words + ' Only';
};

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const YEARS = [2022, 2023, 2024, 2025, 2026, 2027];

/* ================================================================ */
const ViewSalarySlip = ({ selectedEmployee, onClose }) => {
  const employeeId = selectedEmployee?.EmployeeId;

  const [month, setMonth] = useState(9);
  const [year, setYear] = useState(2026);
  const [salaryData, setSalaryData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);

  /* ---------- Fetch salary ---------- */
  useEffect(() => {
    if (month && year && employeeId) {
      fetchEmployeeSalary();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month, year, employeeId]);

  const fetchEmployeeSalary = async () => {
    setLoading(true);
    setError('');
    setSalaryData(null);
    try {
      const response = await getEmployeeSalarySlipMonthWiseApi(month, year, employeeId);
      if (response?.status === 1 && response?.data?.length > 0) {
        setSalaryData(response.data[0]);

        console.log("Department are found!!", response);
        

      } else {
        setError('No salary record found for this period.');
      }
    } catch (err) {
      console.error('error in getting employee salary slip', err);
      setError('Failed to fetch salary slip.');
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Download flow ---------- */
  const handleDownloadSalarySlip = async (data) => {
    onClose();
    if (!data) {
      Swal.fire({
        icon: 'warning',
        title: 'No Data',
        text: 'No salary slip data available to download.',
        confirmButtonColor: '#042E41',
      });
      return;
    }

    try {
      // 1. Ask for password via SweetAlert (with show/hide toggle)
      const { value: password, isConfirmed } = await Swal.fire({
        title: 'Enter Password',
        html: `

          <p style="font-size:13px;color:#374151;margin-bottom:10px;">
            Please enter your password to download salary slip for
            <b>${data?.EmployeeName || 'this employee'}</b>
          </p>
          <div style="position:relative;">
            <input
              id="salary-slip-password"
              type="password"
              placeholder="Enter your password"
              autocomplete="off"
              autocapitalize="off"
              autocorrect="off"
              style="
                width:100%;
                padding:8px 40px 8px 12px;
                border:1px solid #d1d5db;
                border-radius:6px;
                font-size:14px;
                outline:none;
                box-sizing:border-box;
              "
            />
            <span
              id="toggle-salary-slip-password"
              style="
                position:absolute;
                right:10px;
                top:50%;
                transform:translateY(-50%);
                cursor:pointer;
                font-size:16px;
                user-select:none;
              "
              title="Show / Hide password"
            >👁️</span>
          </div>
        `,
        showCancelButton: true,
        confirmButtonText: 'Confirm',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#042E41',
        cancelButtonColor: '#6b7280',
        allowOutsideClick: false,
        showLoaderOnConfirm: true,
        didOpen: () => {
          const input = document.getElementById('salary-slip-password');
          const toggle = document.getElementById('toggle-salary-slip-password');

          if (input) input.focus();

          if (toggle && input) {
            toggle.addEventListener('click', () => {
              const isHidden = input.type === 'password';
              input.type = isHidden ? 'text' : 'password';
              toggle.textContent = isHidden ? '🙈' : '👁️';
            });
          }
        },
        preConfirm: async () => {
          const input = document.getElementById('salary-slip-password');
          const value = input?.value?.trim() || '';

          if (!value) {
            Swal.showValidationMessage('Password is required!');
            return false;
          }
          if (value.length < 4) {
            Swal.showValidationMessage('Password must be at least 4 characters');
            return false;
          }

          try {
            const response = await validatePasswordForSalarySlipApi(
              data?.EmployeeId,
              value
            );
            console.log('validatePasswordForSalarySlipApi response:', response);

            // API response: { isValid: true, message, passwordType }
            if (!response?.isValid) {
              Swal.showValidationMessage(
                `❌ ${response?.message || 'Invalid password'}`
              );
              return false;
            }

            // ✅ Valid → return the password so result.value === password
            return value;
          } catch (err) {
            Swal.showValidationMessage(
              `❌ ${err?.message || 'Password validation failed'}`
            );
            return false;
          }
        },
      });

      // 2. User cancelled → do nothing
      if (!isConfirmed) return;

      // 3. Password validated → download the slip (ONLY ONCE)
      await handleDownload(data, password);

      // 4. Close the modal after successful download
      if (typeof onClose === 'function') onClose();
    } catch (error) {
      console.error('error in getting employee salary slip', error);
      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: 'Failed to validate password. Please try again.',
        confirmButtonColor: '#042E41',
      });
    }
  };


const handleDownload = async (data, password) => {
  setIsDownloading(true);
   
  try {
    const response = await downloadEmployeeSalarySlipApi(
      data?.EmployeeId,
      month,
      year,
      password
    );

    console.log("Salary PDF response:", response);

    const blob =
      response instanceof Blob
        ? response
        : new Blob([response], {
            type: "application/pdf",
          });

    if (!blob.size) {
      throw new Error("Salary slip PDF is empty.");
    }

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `SalarySlip_${
      data?.EmployeeName || "Employee"
    }_${MONTHS[month - 1]}_${year}.pdf`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => {
      window.URL.revokeObjectURL(url);
    }, 1000);

    await Swal.fire({
      icon: "success",
      title: "Downloaded",
      text: "Salary slip downloaded successfully.",
      confirmButtonColor: "#042E41",
    });
  } catch (error) {
    console.error("Error downloading salary slip:", error);

    await Swal.fire({
      icon: "error",
      title: "Download Failed",
      text:
        error?.message || "Could not download the salary slip.",
      confirmButtonColor: "#042E41",
    });
  } finally {
    setIsDownloading(false);
  }
};



  /* ---------- Derived values ---------- */
  const earnings = salaryData
    ? [
        ['BASIC SALARY', salaryData.BasicSalary],
        ['HRA', salaryData.HRA],
        ['TRANSPORT ALLOWANCE', salaryData.TA],
        ['MEDICAL ALLOWANCE', salaryData.MedicalAllowance],
        ['CONVEYANCE ALLOWANCE', salaryData.ConveyanceAllowance],
        ['DEARNESS ALLOWANCE', salaryData.DA],
        ['SPECIAL ALLOWANCE', salaryData.SpecialAllowance],
        ['OTHER ALLOWANCE', salaryData.OtherAllowance],
      ].filter(([, v]) => Number(v) > 0)
    : [];

  const deductions = salaryData
    ? [
        ['PF', salaryData.PFEmployee],
        ['ESIC', salaryData.ESICEmployee],
        ['PROFESSIONAL TAX', salaryData.ProfessionalTax],
        ['TDS', salaryData.TDS],
        ['OTHER DEDUCTION', salaryData.OtherDeduction],
      ].filter(([, v]) => Number(v) > 0)
    : [];

  const maxRows = Math.max(earnings.length, deductions.length, 1);

  /* ================================================================ */
  return (
    <div className="w-full">


        {isDownloading && (
          <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/40">
            <div className="rounded-xl bg-white p-8 shadow-xl">
              <GlobalLoader
                message="Downloading Salary Slip..."
                loaderSize="large"
                showLogo={true}
              />
            </div>
          </div>
        )}


      {/* ============ FILTERS ============ */}
    
<div className="mb-5 flex flex-wrap items-end justify-between gap-4 px-14">
  {/* Left Side: Month and Year */}
  <div className="flex flex-wrap items-end gap-4">
    <div>
      <label
        htmlFor="month"
        className="mb-1 block text-xs font-medium text-gray-600"
      >
        Month
      </label>

      <select
        id="month"
        value={month}
        onChange={(e) => setMonth(Number(e.target.value))}
        className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#042e41] focus:outline-none"
      >
        {MONTHS.map((m, i) => (
          <option key={m} value={i + 1}>
            {m}
          </option>
        ))}
      </select>
    </div>

    <div>
      <label
        htmlFor="year"
        className="mb-1 block text-xs font-medium text-gray-600"
      >
        Year
      </label>

      <select
        id="year"
        value={year}
        onChange={(e) => setYear(Number(e.target.value))}
        className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#042e41] focus:outline-none"
      >
        {YEARS.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </div>
  </div>

  {/* Right Side: Download Button */}
  <div className="flex justify-end">
    <button
      onClick={() => handleDownloadSalarySlip(salaryData)}
      className="rounded-lg bg-[#042e41] px-4 py-2.5 text-sm font-medium text-white shadow-md transition hover:bg-[#06445e]"
    >
      Download Salary Slip
    </button>
  </div>
</div>


      {/* ============ STATE HANDLING ============ */}
      {loading && (
        <div className="py-16 text-center text-sm text-gray-500">Loading salary slip...</div>
      )}

      {!loading && error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && !salaryData && (
        <div className="py-16 text-center text-sm text-gray-500">
          Select a month and year to view the salary slip.
        </div>
      )}

      {/* ============ SLIP PREVIEW ============ */}
      {!loading && salaryData && (
        <div className="overflow-auto rounded-lg ">


          <div
            id="salary-slip"
            className="mx-auto bg-white shadow-none"
            style={{
              width: '780px',
              padding: '26px 30px',
              fontFamily: 'Arial, Helvetica, sans-serif',
              color: '#000',
              fontSize: 'ls',
            }}
          >
            {/* -------- COMPANY HEADER -------- */}
            <div style={{ textAlign: 'center', marginBottom: '10px' }}>
              <h1 style={{ fontSize: '19px', fontWeight: 700, letterSpacing: '0.5px' }}>
                GRAVITY WEB TECHNOLOGIES PRIVATE LIMITED
              </h1>
              <div style={{ fontSize: '12px', fontWeight: 600, marginTop: '3px' }}>
                2ND FLOOR, JS PLAZA, D-82, JAN PATH SHYAM NAGAR, JAIPUR - 302019
                <br />
               RAJASTHAN
              </div>
              <div style={{ fontSize: '12px', marginTop: '4px' }}>
                 Phone : 9621000017 e-Mail : info@gravitywebtechnologies.com                <br />
                 Web-Site : https://www.gravitywebtechnologies.com
              </div>
            </div>

            <div
              style={{
                textAlign: 'center',
                fontSize: '16px',
                fontWeight: 700,
                letterSpacing: '1px',
                margin: '12px 0 14px',
                textDecoration: 'underline',
              }}
            >
             PAY SLIP - {MONTHS[month - 1]} {year}
            </div>

            {/* -------- EMPLOYEE INFO -------- */}
            <InfoTable
              rows={[
                [
                  ['Employee Name', salaryData.EmployeeName],
                  ['Code', salaryData.EmployeeCode],
                ],
                [
                  ["Father's Name", ''],
                  ['DOJ', formatDate(salaryData.SalaryPeriodStart)],
                ],
                [
                  ['PAN', ''],
                  ['Bank A/c No.', ''],
                ],
                [
                  ['ESI A/c No', 'N.A.'],
                  ['Branch', ''],
                ],
                [
                  ['Department', ''],
                  ['Designation', ''],
                ],
                [
                  ['Category', ''],
                  ['Scale', 'A'],
                ],
                [
                  ['Bank Name', ''],
                  ['Pay Mode', 'TRANSFER'],
                ],
                [
                  ['Gender', ''],
                  ['Address (Perm.)', ''],
                ],
                [
                  ['Shift', ''],
                  ['Work Location', ''],
                ],
                [
                  ['UAN', ''],
                  ['Aadhar No.', ''],
                ],
              ]}
            />

            {/* -------- ATTENDANCE -------- */}
            <div style={{ marginTop: '6px' }}>
              <InfoTable
                rows={[
                  [
                    ['Month Days', salaryData.WorkingDays],
                    ['Total Paid Days', salaryData.PayableDays],
                  ],
                  [
                    ['Weekly-Off', 0],
                    ['Max Payable Days', salaryData.PayableDays],
                  ],
                  [
                    ['LWP', salaryData.UnpaidLeaveDays],
                    ['Net Paid Days', salaryData.PresentDays],
                  ],
                ]}
              />
            </div>

            {/* -------- EARNINGS / DEDUCTIONS -------- */}
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                marginTop: '8px',
                border: '1px solid #000',
              }}
            >
              <thead>
                <tr>
                  {['Earnings', 'Amount Rs.', 'Deductions', 'Amount Rs.'].map((h, i) => (
                    <th
                      key={h}
                      style={{
                        fontSize: '11px',
                        padding: '4px 8px',
                        border: '1px solid #000',
                        textAlign: i === 1 || i === 3 ? 'right' : 'left',
                        background: '#f2f2f2',
                        fontWeight: 770,
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: maxRows }).map((_, i) => {
                  const e = earnings[i];
                  const d = deductions[i];
                  return (
                    <tr key={i}>
                      <td style={tdStyle}>{e?.[0] || ''}</td>
                      <td style={{ ...tdStyle, textAlign: 'right' }}>
                        {e ? formatINR(e[1]) : ''}
                      </td>
                      <td style={tdStyle}>{d?.[0] || ''}</td>
                      <td style={{ ...tdStyle, textAlign: 'right' }}>
                        {d ? formatINR(d[1]) : ''}
                      </td>
                    </tr>
                  );
                })}
                <tr style={{ fontWeight: 700 }}>
                  <td style={tdStyle}>Total Earnings</td>
                  <td style={{ ...tdStyle, textAlign: 'right' }}>
                    {formatINR(salaryData.GrossSalary)}
                  </td>
                  <td style={tdStyle}>Total Deductions</td>
                  <td style={{ ...tdStyle, textAlign: 'right' }}>
                    {formatINR(salaryData.TotalDeduction)}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* -------- NET PAY -------- */}
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                marginTop: '8px',
                border: '1px solid #000',
              }}
            >
              <tbody>
                <tr>
                  <td style={{ ...tdStyle, width: '70px', fontWeight: 700 }}>Net Pay</td>
                  <td style={{ ...tdStyle, width: '10px' }}>:</td>
                  <td style={{ ...tdStyle, fontWeight: 770, color: '#b91c1c' }}>
                    Rs. {formatINR(salaryData.NetSalary)}
                  </td>
                </tr>
                <tr>
                  <td style={{ ...tdStyle, fontWeight: 700 }}>In Words</td>
                  <td style={tdStyle}>:</td>
                  <td style={tdStyle}>Rs. {numberToWords(Number(salaryData.NetSalary))}</td>
                </tr>
              </tbody>
            </table>

            {/* -------- FOOTER -------- */}
            <div
              style={{
                marginTop: '14px',
                fontSize: '9px',
                textAlign: 'center',
                color: '#555',
                fontStyle: 'italic',
              }}
            >
              Generated on: {formatDate(salaryData.GeneratedDate)} • This is a computer-generated
              pay slip and does not require a signature.
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

/* ---------- Reusable styles ---------- */
const tdStyle = {
  fontSize: '11px',
  padding: '4px 8px',
  border: '1px solid #000',
  verticalAlign: 'top',
};

const InfoTable = ({ rows }) => (
  <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
    <tbody>
      {rows.map((pair, i) => (
        <tr key={i}>
          {pair.map(([label, value], j) => (
            <React.Fragment key={j}>
              <td
                style={{
                  width: '22%',
                  fontSize: '11px',
                  padding: '3px 6px',
                  fontWeight: 600,
                  verticalAlign: 'top',
                }}
              >
                {label}
              </td>
              <td style={{ width: '2%', padding: '3px 6px', verticalAlign: 'top' }}>:</td>
              <td
                style={{
                  width: '26%',
                  fontSize: '11px',
                  padding: '3px 6px',
                  verticalAlign: 'top',
                }}
              >
                {value || ''}
              </td>
            </React.Fragment>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

export default ViewSalarySlip;