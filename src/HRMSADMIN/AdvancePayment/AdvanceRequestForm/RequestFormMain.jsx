import AdvanceRequestHeader from "./AdvanceRequestHeader";
import AdvanceRequestDetails from "./AdvanceRequestDetails";
import PurposeCategory from "./PurposeCategory";
import AdvanceAttachment from "./AdvanceAttachment";
import AdvanceRequestActions from "./AdvanceRequestActions";

import EmployeeSummary from "./EmployeeSummary";
import AdvanceEligibility from "./AdvanceEligibility";
import ImportantGuidelines from "./ImportantGuidelines";

const AdvanceRequestForm = () => {
  return (
    <div className="min-h-screen bg-slate-50 p-3 sm:p-4 lg:p-5">
      <div className="mx-auto max-w-[1600px]">

        {/* ================= PAGE HEADER ================= */}
        <AdvanceRequestHeader />

        {/* ================= MAIN CONTENT ================= */}
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1.8fr)_minmax(300px,0.9fr)]">

          {/* ================= LEFT SIDE ================= */}
          <div className="space-y-3">

            {/* Request Details */}
            <AdvanceRequestDetails />

            {/* Purpose */}
            <section className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
              <PurposeCategory />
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
                  className="w-full resize-none rounded-md border border-slate-300 px-2.5 py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
                />
              </div>

              {/* Attachment */}
              <AdvanceAttachment />
            </section>

            {/* Actions */}
            <section className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
              <AdvanceRequestActions />
            </section>
          </div>

          {/* ================= RIGHT SIDE ================= */}
          <div className="space-y-3">

            {/* Employee Summary */}
            <EmployeeSummary />

            {/* Eligibility */}
            <AdvanceEligibility />

            {/* Guidelines */}
            <ImportantGuidelines />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvanceRequestForm;