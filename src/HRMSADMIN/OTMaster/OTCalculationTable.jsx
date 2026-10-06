import { Download } from "lucide-react";
import OTCalculationRow from "./OTCalculationRow";

const OTCalculationTable = () => {
  const employees = [
    {
      id: 1,
      employeeId: "EMP001",
      name: "Rahul Sharma",
      department: "IT",
      date: "25 Sep 2026",
      day: "Friday",
      inTime: "09:00 AM",
      outTime: "07:30 PM",
      otHours: "1.50",
      otRate: "₹187.50",
      otAmount: "₹281.25",
      status: "Pending",
    },
    {
      id: 2,
      employeeId: "EMP002",
      name: "Priya Singh",
      department: "HR",
      date: "26 Sep 2026",
      day: "Saturday",
      inTime: "09:15 AM",
      outTime: "08:00 PM",
      otHours: "2.00",
      otRate: "₹225.00",
      otAmount: "₹450.00",
      status: "Approved",
    },
    {
      id: 3,
      employeeId: "EMP003",
      name: "Amit Kumar",
      department: "Development",
      date: "27 Sep 2026",
      day: "Sunday",
      inTime: "10:00 AM",
      outTime: "06:30 PM",
      otHours: "2.50",
      otRate: "₹250.00",
      otAmount: "₹625.00",
      status: "Pending",
    },
    {
      id: 4,
      employeeId: "EMP004",
      name: "Neha Verma",
      department: "Accounts",
      date: "28 Sep 2026",
      day: "Monday",
      inTime: "09:00 AM",
      outTime: "07:00 PM",
      otHours: "1.00",
      otRate: "₹200.00",
      otAmount: "₹200.00",
      status: "Approved",
    },
    {
      id: 5,
      employeeId: "EMP005",
      name: "Vikas Yadav",
      department: "Support",
      date: "29 Sep 2026",
      day: "Tuesday",
      inTime: "09:30 AM",
      outTime: "08:30 PM",
      otHours: "2.00",
      otRate: "₹175.00",
      otAmount: "₹350.00",
      status: "Pending",
    },
  ];

  return (
    <div className="overflow-hidden rounded-md border border-slate-200">
      {/* Table Header */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2">
        <div>
          <p className="text-sm font-semibold text-[#042e41]">
            OT Entries
          </p>

          <p className="text-xs text-slate-500">
            Showing {employees.length} overtime entries
          </p>
        </div>

        <button
          type="button"
          className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[#042e41] hover:text-[#042e41]"
        >
          <Download className="h-3.5 w-3.5" />
          Export
        </button>
      </div>

      {/* Scrollable Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1350px] border-collapse">
          <thead>
            <tr className="bg-[#042e41] text-left text-xs font-medium !text-white">
              <th className="px-3 py-2.5">
                <input
                  type="checkbox"
                  className="h-3.5 w-3.5 accent-[#042e41]"
                />
              </th>

              <th className="px-3 py-2.5">S.No</th>
              <th className="px-3 py-2.5">Employee ID</th>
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
              <th className="px-3 py-2.5 text-center">Action</th>
            </tr>
          </thead>

          <tbody>
            {employees.map((employee, index) => (
              <OTCalculationRow
                key={employee.id}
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