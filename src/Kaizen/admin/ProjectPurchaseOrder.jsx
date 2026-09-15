import React, { useEffect, useState } from "react";
import { getProjectPurchaseOrderApi } from "../../../Api/kaizen";
import {
  FaFileInvoice,
  FaEye,
  FaDownload,
  FaCalendarAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaSpinner,
} from "react-icons/fa";

function ProjectPurchaseOrder({ project }) {
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  const projectId = project?.id;

  useEffect(() => {
    if (projectId) {
      getProjectPurchaseOrders();
    }
  }, [projectId]);

  const getProjectPurchaseOrders = async () => {
    try {
      setLoading(true);
      const response = await getProjectPurchaseOrderApi(projectId);
      console.log("project purchase order:", response);
      if (response?.data) {
        setPurchaseOrders(response.data);
      }
    } catch (error) {
      console.log("Error fetching purchase orders:", error);
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // HELPERS
  // =====================================================
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatCurrency = (value) => {
    if (value === null || value === undefined) return "₹0";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getStatusBadge = (status) => {
    const isActive = status?.toLowerCase() === "active";
    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
          isActive
            ? "bg-green-50 text-green-600"
            : "bg-gray-100 text-gray-500"
        }`}
      >
        {isActive ? (
          <FaCheckCircle className="w-3 h-3" />
        ) : (
          <FaTimesCircle className="w-3 h-3" />
        )}
        {status || "Unknown"}
      </span>
    );
  };

  const getTypeBadge = (type) => {
    const typeMap = {
      his: "bg-blue-50 text-blue-600",
      amc: "bg-purple-50 text-purple-600",
    };
    const colorClass = typeMap[type?.toLowerCase()] || "bg-gray-100 text-gray-600";
    return (
      <span
        className={`inline-block px-2.5 py-1 rounded-md text-[11px] font-semibold uppercase ${colorClass}`}
      >
        {type || "—"}
      </span>
    );
  };

  // Placeholder actions
  const handleView = (po) => {
    console.log("View PO:", po);
    alert(`View action for PO: ${po.poNumber}`);
  };

  const handleDownload = (po) => {
    console.log("Download PO:", po);
    alert(`Download action for PO: ${po.poNumber}`);
  };

  // =====================================================
  // RENDER
  // =====================================================
  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex flex-row justify-between items-center">
        <div>
          <h2 className="text-md font-bold text-[#042E41] flex items-center gap-2">
            Purchase Orders
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            All purchase orders linked to this project.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="addButton px-6 py-2 ">
            New
          </button>
          {/* <span className="px-3 py-2 rounded-lg text-xs font-semibold bg-[#042E41]/10 text-[#042E41]">
            {purchaseOrders.length}{" "}
            {purchaseOrders.length === 1 ? "Order" : "Orders"}
          </span> */}
        </div>
      </div>

      {/* Body */}
      <div className="mt-6">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-gray-500">
            <FaSpinner className="animate-spin h-8 w-8 text-[#042E41] mb-4" />
            <span className="text-[#042E41] font-medium">
              Loading purchase orders...
            </span>
          </div>
        ) : purchaseOrders.length === 0 ? (
          <div className="py-16 flex flex-col items-center justify-center text-center bg-gray-50 rounded-xl border border-dashed border-gray-300">
            <div className="w-16 h-16 bg-[#042E41]/10 rounded-full flex items-center justify-center mb-4">
              <FaFileInvoice className="w-8 h-8 text-[#042E41]" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-1">
              No purchase orders
            </h3>
            <p className="text-sm text-gray-500 max-w-sm">
              There are no purchase orders associated with this project yet.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden border border-gray-100 rounded-xl bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 w-12">
                      #
                    </th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                      PO Number
                    </th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                      Client
                    </th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 w-24">
                      Type
                    </th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 text-right">
                      Amount (₹)
                    </th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 w-28">
                      Status
                    </th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 w-40">
                      Created On
                    </th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 text-right w-28">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {purchaseOrders.map((po, index) => (
                    <tr
                      key={po.id}
                      className="hover:bg-[#042E41]/[0.03] transition-colors duration-200"
                    >
                      <td className="px-5 py-4 text-sm font-medium text-gray-400">
                        {index + 1}
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-bold text-[#042E41]">
                          {po.poNumber}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {po.projectName}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-700">
                        {po.clientName}
                      </td>
                      <td className="px-5 py-4">{getTypeBadge(po.type)}</td>
                      <td className="px-5 py-4 text-sm font-semibold text-gray-800 text-right">
                        {formatCurrency(po.amountWithGst || po.totalPayment || po.amount)}
                      </td>
                      <td className="px-5 py-4">{getStatusBadge(po.status)}</td>
                      <td className="px-5 py-4 text-sm text-gray-600 whitespace-nowrap">
                        <span className="flex items-center gap-1.5">
                          <FaCalendarAlt className="w-3.5 h-3.5 text-gray-400" />
                          {formatDate(po.createdAt)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleView(po)}
                            className="p-2 text-gray-400 hover:text-[#042E41] hover:bg-[#042E41]/10 rounded-lg transition"
                            title="View PO"
                          >
                            <FaEye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDownload(po)}
                            className="p-2 text-gray-400 hover:text-[#042E41] hover:bg-[#042E41]/10 rounded-lg transition"
                            title="Download PO"
                          >
                            <FaDownload className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProjectPurchaseOrder;