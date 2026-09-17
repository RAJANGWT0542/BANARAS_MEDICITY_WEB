import { useEffect, useState } from "react";
import { getMachineIntegrationdataApi } from "../../../Api/kaizen";
import { Edit, Eye } from "lucide-react";
import Pagination from "../Pagination";
import { useKAuth } from "../../../hook/KAuthContext";


function LabMachineList({labMachineMapData}) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;

   useEffect(() => {
    setCurrentPage(1);
  }, [labMachineMapData?.length]);

  // ---------- Pagination Calculations ----------
  const totalItems = labMachineMapData.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = labMachineMapData.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  return (
    <div className="">
    <div className="w-full rounded-md border bg-white border-slate-200  shadow-sm ">
      <div className="overflow-x-auto min-h-[40vh] overflow-y-auto scrollbar-hide">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr>
              <th className="sticky top-0 z-10 bg-[#042E41]/5  px-3 py-2 font-semibold text-slate-700 border-b border-slate-200">
                #
              </th>
              <th className="sticky top-0 z-10 bg-[#042E41]/5  px-3 py-2 font-semibold text-slate-700 border-b border-slate-200">
                Client Name
              </th>
              <th className="sticky top-0 z-10 bg-[#042E41]/5  px-3 py-2 font-semibold text-slate-700 border-b border-slate-200">
                Lab Machine Name
              </th>
              <th className="sticky top-0 z-10 bg-[#042E41]/5  px-3 py-2 font-semibold text-slate-700 border-b border-slate-200">
                Machine Type
              </th>
              <th className="sticky top-0 z-10 bg-[#042E41]/5  px-3 py-2 font-semibold text-slate-700 border-b border-slate-200">
                Department Name
              </th>
              <th className="sticky top-0 z-10 bg-[#042E41]/5  px-3 py-2 font-semibold text-slate-700 border-b border-slate-200">
                Engineer Name
              </th>
              <th className="sticky top-0 z-10 bg-[#042E41]/5  px-3 py-2 font-semibold text-slate-700 border-b border-slate-200">
                Integration Completion Date
              </th>
              <th className="sticky top-0 z-10 bg-[#042E41]/5  px-3 py-2 font-semibold text-slate-700 border-b border-slate-200">
                Status
              </th>
              <th className="sticky top-0 z-10 bg-[#042E41]/5  px-3 py-2 font-semibold text-slate-700 border-b border-slate-200">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {currentItems?.map((machine, index) => (
              <tr
                key={machine.Id}
                className="border-t border-slate-200 hover:bg-slate-50"
              >
                <td className="px-3 py-2">
                  {indexOfFirstItem + index + 1}
                </td>
                <td className="px-3 py-2">{machine.ClientName}</td>
                <td className="px-3 py-2">{machine.LabMachineName}</td>
                <td className="px-3 py-2">
                  <span
                    className={`rounded-md px-2 py-1 text-xs font-medium ${
                      machine.MachineType === "Bi-Directional"
                        ? "bg-green-100 text-green-700"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {machine.MachineType}
                  </span>
                </td>

                <td className="px-3 py-2">{machine.DepartmentName}</td>
                <td className="px-3 py-2">{machine.EngineerName}</td>
                <td className="px-3 py-2">
                  {machine.IntegrationCompletionDate}
                </td>
                <td className="px-3 py-2">
                  <span
                    className={`rounded-md px-2 py-1 text-xs font-medium ${
                      machine.Status === "Active"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    {machine.Status}
                  </span>
                </td>

                <td className="px-3 py-2">
                  <div className="flex gap-2">
                    <button className="rounded-md border pointer border-blue-200 p-1.5 textColor">
                      <Eye size={12} />
                    </button>

                    <button className="rounded-md border pointer border-blue-200 p-1.5 textColor">
                      <Edit size={12} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        totalItems={totalItems}
        indexOfFirstItem={indexOfFirstItem}
        indexOfLastItem={indexOfLastItem}
      />
    </div>
    </div>
  );
}

export default LabMachineList;