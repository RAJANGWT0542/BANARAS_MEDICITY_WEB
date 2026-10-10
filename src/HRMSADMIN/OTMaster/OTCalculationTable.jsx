import { Download } from "lucide-react";
import OTCalculationRow from "./OTCalculationRow";

const OTCalculationTable = ({employees}) => {
  

  return (
    
    <div className="overflow-hidden rounded-md border border-slate-200">
      {/* Table Header */}
      {/* Scrollable Table */}
      <div className="overflow-x-auto max-h-[50vh] overflow-y-auto">
        <table className="w-full min-w-[1350px] border-collapse">
          <thead>
            <tr className="bg-[#042e41] text-left text-xs font-medium !text-white">
              {/* <th className="px-3 py-2.5">
                <input
                  type="checkbox"
                  className="h-3.5 w-3.5 accent-[#042e41]"
                />
              </th> */}
              <th className="px-3 py-2.5">S.No</th>
              <th className="px-3 py-2.5">Employee Name</th>
              <th className="px-3 py-2.5">Department</th>
              <th className="px-3 py-2.5">Date</th>
              <th className="px-3 py-2.5">Day</th>
              <th className="px-3 py-2.5">In Time</th>
              <th className="px-3 py-2.5">Out Time</th>
              <th className="px-3 py-2.5">OT Hours</th>
              <th className="px-3 py-2.5">OT Rate</th>
              <th className="px-3 py-2.5">OT Amount</th>
              <th className="px-3 py-2.5">Status</th>
            </tr>
          </thead>

          <tbody>
            {employees && employees.map((employee, index) => (
              <OTCalculationRow
                key={employee.AttendanceId || employee.EmployeeId || index}
                employee={employee}
                serialNumber={index + 1}
              />
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex flex-col gap-2 border-t border-slate-200 bg-white px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          Showing 1 to {employees.length} entries
        </p>

        <div className="flex items-center gap-1">
          <button
            type="button"
            className="rounded border border-slate-300 px-2 py-1 text-xs text-slate-500"
          >
            Previous
          </button>

          <button
            type="button"
            className="rounded bg-[#042e41] px-2.5 py-1 text-xs !text-white"
          >
            1
          </button>

          <button
            type="button"
            className="rounded border border-slate-300 px-2 py-1 text-xs text-slate-500"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default OTCalculationTable;