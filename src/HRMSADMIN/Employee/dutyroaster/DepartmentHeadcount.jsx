import { useEffect, useState } from "react";
import { getTotalHeadCount } from "../../../../Api/hrms";
import { useAuth } from "../../../../hook/AuthContext";

const DepartmentHeadcount = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user } = useAuth();

  const companyId = user?.CompanyId || "";
  const branchId = user?.BranchId || "";
  const departmentId = user?.DepartmentId
  const roleName=user?.RoleName

  useEffect(() => {
    const fetchDepartmentHeadcount = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getTotalHeadCount(companyId, branchId,departmentId,roleName);
        console.log("Department Headcount API Response:", response?.data);

        // ✅ response.data IS already the array
        const departments = Array.isArray(response?.data)
          ? response.data
          : [];

        // Hide departments with 0 employees
        const activeDepartments = departments.filter(
          (department) => Number(department.EmployeeCount) > 0
        );

        setData(activeDepartments);
      } catch (err) {
        console.error(
          "Department Headcount API Error:",
          err.response?.data || err.message
        );

        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load department headcount."
        );

        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDepartmentHeadcount();
  }, [companyId, branchId]);

  // Calculate total from API employee counts
  const totalEmployees = data.reduce(
    (total, department) =>
      total + (Number(department.EmployeeCount) || 0),
    0
  );

  return (
    <div className="h-full border-b border-slate-300 lg:border-b-0 lg:border-r">
      <div className="bg-[#063b67] px-3 py-2 text-center">
        <h3 className="text-[10px] font-semibold !text-white sm:text-sm">
          Department Wise Headcount
        </h3>
      </div>

      {loading ? (
        <div
          className="py-8 text-center text-sm text-slate-500"
          role="status"
        >
          Loading department headcount...
        </div>
      ) : error ? (
        <div className="py-8 text-center text-sm text-red-600" role="alert">
          {error}
        </div>
      ) : (
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-sky-100">
              <th className="border-b border-r border-slate-300 px-2 py-1 text-left text-[9px] font-bold text-slate-700 sm:text-[10px]">
                Department
              </th>

              <th className="w-20 border-b border-slate-300 px-2 py-1 text-center text-[9px] font-bold text-slate-700 sm:text-[10px]">
                Employees
              </th>
            </tr>
          </thead>

          <tbody>
            {data.length > 0 ? (
              data.map((department) => (
                <tr key={department.DepartmentId}>
                  <td className="border-b border-r border-slate-300 px-2 py-1 text-[9px] text-slate-700 sm:text-[10px]">
                    {department.DepartmentName}
                  </td>

                  <td className="border-b border-slate-300 px-2 py-1 text-center text-[9px] text-slate-700 sm:text-[10px]">
                    {Number(department.EmployeeCount) || 0}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={2}
                  className="border-b border-slate-300 px-2 py-6 text-center text-[10px] text-slate-500"
                >
                  No department records found.
                </td>
              </tr>
            )}

            {data.length > 0 && (
              <tr className="bg-sky-100">
                <td className="border-r border-slate-300 px-2 py-1 text-[9px] font-bold text-slate-800 sm:text-[10px]">
                  Total
                </td>

                <td className="px-2 py-1 text-center text-[9px] font-bold text-slate-800 sm:text-[10px]">
                  {totalEmployees}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default DepartmentHeadcount;