const EmployeePendingPoints = () => {
  const employeeCases = [
    {
      id: 1,
      caseId: "E-2001",
      employee: "Employee 01",
      task: "Report customization",
      pendingSince: "09 Sep 2026",
      dueDate: "16 Sep 2026",
      priority: "High",
      status: "In Progress",
      action: "Complete by EOD",
    },
    {
      id: 2,
      caseId: "E-2002",
      employee: "Employee 02",
      task: "API integration",
      pendingSince: "11 Sep 2026",
      dueDate: "18 Sep 2026",
      priority: "Medium",
      status: "Pending",
      action: "Start development",
    },
    {
      id: 3,
      caseId: "E-2003",
      employee: "Employee 03",
      task: "UI changes",
      pendingSince: "12 Sep 2026",
      dueDate: "19 Sep 2026",
      priority: "Medium",
      status: "In Progress",
      action: "Share demo",
    },
    {
      id: 4,
      caseId: "E-2004",
      employee: "Employee 04",
      task: "Bug fixing",
      pendingSince: "06 Sep 2026",
      dueDate: "13 Sep 2026",
      priority: "Critical",
      status: "Overdue",
      action: "Immediate action",
    },
    {
      id: 5,
      caseId: "E-2005",
      employee: "Employee 05",
      task: "Server setup",
      pendingSince: "14 Sep 2026",
      dueDate: "21 Sep 2026",
      priority: "Low",
      status: "Not Started",
      action: "Allocate resources",
    },
  ];

  return (
    <div className="w-full overflow-hidden rounded-lg border border-blue-100 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-blue-100 px-4 py-3">
        <h3 className="text-sm font-bold text-[#123A70]">
          <span className="mr-2 text-[#1687E8]">👤</span>
          Employee Pending Points - Case Details
        </h3>

        <button className="text-xs font-semibold text-[#1687E8] hover:underline">
          View All
        </button>
      </div>

      {/* Table */}
      <div className="w-full overflow-x-auto">
        <table className="min-w-[900px] w-full border-collapse">
          <thead>
            <tr className="bg-[#F0F6FC]">
              <th className="px-2 py-2 text-left text-[10px] font-semibold text-[#123A70]">
                #
              </th>

              <th className="px-2 py-2 text-left text-[10px] font-semibold text-[#123A70]">
                Case ID
              </th>

              <th className="px-2 py-2 text-left text-[10px] font-semibold text-[#123A70]">
                Assigned Employee
              </th>

              <th className="px-2 py-2 text-left text-[10px] font-semibold text-[#123A70]">
                Task / Issue
              </th>

              <th className="px-2 py-2 text-left text-[10px] font-semibold text-[#123A70]">
                Pending Since
              </th>

              <th className="px-2 py-2 text-left text-[10px] font-semibold text-[#123A70]">
                Due Date
              </th>

              <th className="px-2 py-2 text-left text-[10px] font-semibold text-[#123A70]">
                Priority
              </th>

              <th className="px-2 py-2 text-left text-[10px] font-semibold text-[#123A70]">
                Status
              </th>

              <th className="px-2 py-2 text-left text-[10px] font-semibold text-[#123A70]">
                Next Action
              </th>
            </tr>
          </thead>

          <tbody>
            {employeeCases.map((item) => (
              <tr
                key={item.id}
                className="border-b border-blue-50 last:border-b-0 hover:bg-[#F8FBFF]"
              >
                <td className="px-2 py-2 text-[10px] text-gray-600">
                  {item.id}
                </td>

                <td className="px-2 py-2 text-[10px] font-medium text-[#123A70]">
                  {item.caseId}
                </td>

                <td className="px-2 py-2 text-[10px] text-gray-600">
                  {item.employee}
                </td>

                <td className="px-2 py-2 text-[10px] text-gray-600">
                  {item.task}
                </td>

                <td className="whitespace-nowrap px-2 py-2 text-[10px] text-gray-600">
                  {item.pendingSince}
                </td>

                <td className="whitespace-nowrap px-2 py-2 text-[10px] text-gray-600">
                  {item.dueDate}
                </td>

                {/* Priority */}
                <td className="px-2 py-2">
                  <span
                    className={`inline-flex rounded-md px-2 py-1 text-[9px] font-semibold ${
                      item.priority === "Critical"
                        ? "bg-[#FFE0E3] text-[#D5233B]"
                        : item.priority === "High"
                        ? "bg-[#FFE9DD] text-[#E97832]"
                        : item.priority === "Low"
                        ? "bg-[#DDF7E9] text-[#168557]"
                        : "bg-[#DDEEFF] text-[#1671D9]"
                    }`}
                  >
                    {item.priority}
                  </span>
                </td>

                {/* Status */}
                <td className="px-2 py-2">
                  <span
                    className={`inline-flex whitespace-nowrap rounded-md px-2 py-1 text-[9px] font-semibold ${
                      item.status === "In Progress"
                        ? "bg-[#DDF7E9] text-[#168557]"
                        : item.status === "Pending"
                        ? "bg-[#E9E5FF] text-[#6754C8]"
                        : item.status === "Overdue"
                        ? "bg-[#FFE0E3] text-[#D5233B]"
                        : "bg-[#E7EDF3] text-[#455A70]"
                    }`}
                  >
                    {item.status}
                  </span>
                </td>

                <td className="whitespace-nowrap px-2 py-2 text-[10px] text-gray-600">
                  {item.action}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="border-t border-blue-50 px-4 py-2">
        <p className="text-[10px] text-[#52729A]">
          Showing 5 of 26 employee pending cases
        </p>
      </div>
    </div>
  );
};

export default EmployeePendingPoints;