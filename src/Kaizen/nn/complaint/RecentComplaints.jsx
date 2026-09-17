
import { useEffect, useState } from "react";
import { FiEye } from "react-icons/fi";
import { getLatestClientCasesApi } from "../../../../Api/kaizen";

const RecentComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        setLoading(true);
        const response = await getLatestClientCasesApi()
        console.log("Complaints Data :",response)
        if (response?.isSuccess) {
          setComplaints(response.data || []);
        } else {
          setError("Failed to fetch complaints");
        }
      } catch (err) {
        console.error("Complaints API Error:", err);
        setError("Unable to load complaints");
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, []);

  // Date format
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Status display
  const formatStatus = (status) => {
    if (status === "In Process") {
      return "In Progress";
    }

    return status || "-";
  };

  return (
    <div className="rounded-lg border border-blue-100 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-blue-50 px-3 py-2">
        <h3 className="text-sm font-bold text-[#123A70]">
          Recent Client Complaints
        </h3>

        <button className="rounded-md border border-blue-200 px-3 py-1 text-[10px] font-semibold text-[#1687E8] transition hover:bg-blue-50">
          View All
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-8 text-sm text-gray-500">
          Loading complaints...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="flex items-center justify-center py-8 text-sm text-red-500">
          {error}
        </div>
      )}

      {/* Table */}
      {!loading && !error && (
        <div className="w-full overflow-x-auto max-h-[250px] overflow-y-auto">
          <table className="min-w-[950px] w-full border-collapse">
            <thead>
              <tr className="bg-[#F0F6FC]">
                <th className="px-2 py-2 text-left text-[10px] font-semibold text-[#123A70]">
                  #
                </th>

                <th className="px-2 py-2 text-left text-[10px] font-semibold text-[#123A70]">
                  Date
                </th>

                <th className="px-2 py-2 text-left text-[10px] font-semibold text-[#123A70]">
                  Client Name
                </th>

                <th className="px-2 py-2 text-left text-[10px] font-semibold text-[#123A70]">
                  Subject
                </th>

                <th className="px-2 py-2 text-left text-[10px] font-semibold text-[#123A70]">
                  Category
                </th>

                <th className="px-2 py-2 text-left text-[10px] font-semibold text-[#123A70]">
                  Status
                </th>

                <th className="px-2 py-2 text-left text-[10px] font-semibold text-[#123A70]">
                  Priority
                </th>

                <th className="px-2 py-2 text-left text-[10px] font-semibold text-[#123A70]">
                  Assigned To
                </th>

                <th className="px-2 py-2 text-left text-[10px] font-semibold text-[#123A70]">
                  SLA
                </th>

                <th className="px-2 py-2 text-left text-[10px] font-semibold text-[#123A70]">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {complaints.map((complaint, index) => {
                const status = formatStatus(complaint.status);

                return (
                  <tr
                    key={complaint.id}
                    className="border-b border-blue-50 last:border-b-0 hover:bg-[#F8FBFF]"
                  >
                    {/* # */}
                    <td className="px-2 py-2 text-[10px] text-gray-600">
                      {index + 1}
                    </td>

                    {/* Date */}
                    <td className="whitespace-nowrap px-2 py-2 text-[10px] text-gray-600">
                      {formatDate(complaint.createdAt)}
                    </td>

                    {/* Client Name */}
                    <td className="whitespace-nowrap px-2 py-2 text-[10px] font-medium text-[#123A70]">
                      {complaint.accountName || "-"}
                    </td>

                    {/* Subject */}
                    <td className="px-2 py-2 text-[10px] text-gray-600">
                      {complaint.subject || "-"}
                    </td>

                    {/* Category */}
                    <td className="whitespace-nowrap px-2 py-2 text-[10px] text-gray-600">
                      {complaint.type || "-"}
                    </td>

                    {/* Status */}
                    <td className="px-2 py-2">
                      <span
                        className={`inline-flex whitespace-nowrap rounded px-2 py-1 text-[9px] font-semibold ${
                          status === "Resolved"
                            ? "bg-[#DDF8EE] text-[#11966C]"
                            : status === "In Progress"
                            ? "bg-[#FFF0D8] text-[#D77A00]"
                            : "bg-[#FFE3E7] text-[#D5233B]"
                        }`}
                      >
                        {status}
                      </span>
                    </td>

                    {/* Priority */}
                    <td className="px-2 py-2">
                      <span
                        className={`inline-flex rounded px-2 py-1 text-[9px] font-semibold ${
                          complaint.priority === "P1"
                            ? "bg-[#FFE3E7] text-[#D5233B]"
                            : complaint.priority === "P2"
                            ? "bg-[#FFF0D8] text-[#D77A00]"
                            : "bg-[#E0F0FF] text-[#1687E8]"
                        }`}
                      >
                        {complaint.priority || "-"}
                      </span>
                    </td>

                    {/* Assigned To */}
                    <td className="whitespace-nowrap px-2 py-2 text-[10px] text-gray-600">
                      {complaint.assignTo || "-"}
                    </td>

                    {/* SLA */}
                    <td className="whitespace-nowrap px-2 py-2 text-[10px] text-gray-600">
                      {formatDate(complaint.estimatedClosedDate)}
                    </td>

                    {/* Action */}
                    <td className="px-2 py-2">
                      <button className="inline-flex items-center gap-1 rounded border border-blue-200 px-2 py-1 text-[9px] font-semibold text-[#1687E8] hover:bg-blue-50">
                        <FiEye size={11} />
                        View
                      </button>
                    </td>
                  </tr>
                );
              })}

              {/* No Data */}
              {complaints.length === 0 && (
                <tr>
                  <td
                    colSpan="10"
                    className="py-8 text-center text-sm text-gray-500"
                  >
                    No complaints found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default RecentComplaints;