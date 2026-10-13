import AdvanceRequestHeader from './AdvanceRequestHeader';
import AdvanceRequestDetails from './AdvanceRequestDetails';
import PurposeCategory from './PurposeCategory';
import AdvanceRequestActions from './AdvanceRequestActions';
import EmployeeSummary from '../EmployeeSummary';
import AdvanceEligibility from './AdvanceEligibility';
import ImportantGuidelines from './ImportantGuidelines';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { checkEligbilityByEmployeeIdApi, saveUpdateAdvanceRequestApi } from '../../../../Api/hrms';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../../../../hook/AuthContext';

const AdvanceRequestForm = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const advanceRequest = location.state?.advanceRequest;
  const employee = location.state?.employee;
  const isEditMode = Boolean(advanceRequest);
  const [purposeCategory, setPurposeCategory] = useState('Medical');
  const [remarks, setRemarks] = useState('');
  const [formData, setFormData] = useState({});
  const [eligbiltyData, setEligbiltyData] = useState([]);

  const convertMonthToDate = (monthValue) => {
    if (!monthValue) return null;

    const [monthName, year] = monthValue.split(' ');

    const monthMap = {
      Jan: '01',
      Feb: '02',
      Mar: '03',
      Apr: '04',
      May: '05',
      Jun: '06',
      Jul: '07',
      Aug: '08',
      Sep: '09',
      Oct: '10',
      Nov: '11',
      Dec: '12',
    };

    const month = monthMap[monthName];

    if (!month || !year) return null;

    return `${year}-${month}-01T00:00:00`;
  };

  useEffect(() => {
    if (formData.employeeId) {
      fetchEmployeeEligbility(formData.employeeId);
    }
  }, [formData.employeeId]);

  const fetchEmployeeEligbility = async (employeeId) => {
    try {
      const response = await checkEligbilityByEmployeeIdApi(employeeId);
      console.log('Eleigbilty:', response);
      setEligbiltyData(response?.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleSubmit = async () => {
    const payload = {
      advanceRequestId: formData.advanceRequestId,
      employeeId: formData.employeeId,
      advanceType: formData.advanceType,
      requestDate: formData.requestDate,
      requiredByDate: formData.requiredByDate,
      requestedAmount: formData.requestedAmount,
      maximumEligibleAmount: formData.maximumEligibleAmount,
      numberOfInstallments: formData.numberOfInstallments,
      repaymentMethod: formData.repaymentMethod,
      deductionStartMonth: convertMonthToDate(formData.deductionStartMonth),
      reason: formData.reason,
      purposeCategory: purposeCategory,
      remarks: remarks,
      createdBy: user?.UserId,
    };

    try {
      const response = await saveUpdateAdvanceRequestApi(payload);

      if (response?.Status === 1) {
        toast.success(response?.Message || 'Advance request saved successfully.');

        setTimeout(() => {
          navigate('/advance-payment', {
            state: {
              highlightAdvanceRequestId: response.AdvanceRequestId,
            },
          });
        }, 1000);
      } else {
        toast.error(response?.Message || 'Failed to save advance request.');
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.Message || 'Something went wrong while saving advance request.'
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-3 sm:p-4 lg:p-0">
      <div className="mb-1 flex items-center gap-2 mb-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex h-10 w-10 pointer items-center justify-center rounded-md border border-slate-300 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50 hover:text-[#042e41]"
          title="Back"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <p className="font-semibold text-[#042e41] text-md">Advance Request Form</p>
      </div>
      <div className="mx-auto max-w-[1600px]">
        {/* ================= MAIN CONTENT ================= */}
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1.8fr)_minmax(300px,0.9fr)]">
          {/* ================= LEFT SIDE ================= */}
          <div className="space-y-3">
            {/* Request Details */}
            <AdvanceRequestDetails
              eligbiltyData={eligbiltyData}
              onFormDataChange={setFormData}
              advanceRequest={advanceRequest}
              selectedEmployee={employee}
            />

            {/* Purpose */}
            <section className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
              <PurposeCategory value={purposeCategory} onChange={setPurposeCategory} />
            </section>

            {/* Remarks + Attachment */}
            <section className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
              {/* Remarks */}
              <div className="mb-3">
                <label className="mb-1.5 block text-[11px] font-medium text-slate-700">
                  Remarks (Optional)
                </label>

                <textarea
                  rows={2}
                  placeholder="Any additional remarks..."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full resize-none rounded-md border border-slate-300 px-2.5 py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
                />
              </div>
            </section>

            {/* Actions */}
            <section className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
              <AdvanceRequestActions onSubmit={handleSubmit} isEditMode={isEditMode} />
            </section>
          </div>

          {/* ================= RIGHT SIDE ================= */}
          <div className="space-y-3">
            {/* Employee Summary */}
            <EmployeeSummary employeeId={formData?.employeeId} />

            {/* Eligibility */}
            <AdvanceEligibility data={eligbiltyData} />

            {/* Guidelines */}
            <ImportantGuidelines />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvanceRequestForm;
