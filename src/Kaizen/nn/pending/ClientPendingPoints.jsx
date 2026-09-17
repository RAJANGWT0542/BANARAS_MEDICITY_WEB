const ClientPendingPoints = () => {
  const clientCases = [
    {
      id: 1,
      caseId: "C-1001",
      client: "Client A",
      issue: "OPD billing issue",
      pendingSince: "10 Sep 2026",
      dueDate: "18 Sep 2026",
      priority: "High",
      status: "Waiting for Client",
      action: "Follow up",
    },
    {
      id: 2,
      caseId: "C-1002",
      client: "Client B",
      issue: "Lab report format",
      pendingSince: "08 Sep 2026",
      dueDate: "15 Sep 2026",
      priority: "Medium",
      status: "Client Response",
      action: "Share update",
    },
    {
      id: 3,
      caseId: "C-1003",
      client: "Client C",
      issue: "Pharmacy integration",
      pendingSince: "12 Sep 2026",
      dueDate: "20 Sep 2026",
      priority: "High",
      status: "Waiting for Client",
      action: "Call client",
    },
    {
      id: 4,
      caseId: "C-1004",
      client: "Client D",
      issue: "User access request",
      pendingSince: "05 Sep 2026",
      dueDate: "12 Sep 2026",
      priority: "Critical",
      status: "Overdue",
      action: "Client confirmation",
    },
    {
      id: 5,
      caseId: "C-1005",
      client: "Client E",
      issue: "TPA report issue",
      pendingSince: "14 Sep 2026",
      dueDate: "22 Sep 2026",
      priority: "Medium",
      status: "In Progress",
      action: "Need client data",
    },
  ];

  return (
    <div className="w-full overflow-hidden rounded-lg border border-blue-100 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-blue-100 px-4 py-3">
        <h3 className="text-sm font-bold text-[#123A70]">
          <span className="mr-2 text-[#1687E8]">👥</span>
          Client Pending Points - Case Details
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
                Client / Hospital
              </th>

              <th className="px-2 py-2 text-left text-[10px] font-semibold text-[#123A70]">
                Issue / Task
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
            {clientCases.map((item) => (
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
                  {item.client}
                </td>

                <td className="px-2 py-2 text-[10px] text-gray-600">
                  {item.issue}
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
                      item.status === "Waiting for Client"
                        ? "bg-[#DDEEFF] text-[#1671D9]"
                        : item.status === "Client Response"
                        ? "bg-[#E9E5FF] text-[#6754C8]"
                        : item.status === "Overdue"
                        ? "bg-[#FFE0E3] text-[#D5233B]"
                        : "bg-[#DDF7E9] text-[#168557]"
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
          Showing 5 of 22 client pending cases
        </p>
      </div>
    </div>
  );
};

export default ClientPendingPoints;