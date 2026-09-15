import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getAllUsersApi } from "../../../Api/kaizen";
import { useKAuth } from "../../../hook/KAuthContext";
import Modal from "../../components/Modal";
import AddUser from "./AddUser";
import { Filter } from "lucide-react";

function AdminUser() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const { globalSearch,refreshKey,setSearchFields } = useKAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filter,setFilter] = useState(false)

  const [filters, setFilters] = useState({
    gender: "",
    role: "",
    branch: "",
    profile: "",
    status: "",
    loginAllowed: "",
  });

  useEffect(() => {
  setSearchFields(["name", "email","client","branch","gender"]);

  return () => {
    setSearchFields([]);
  };
}, [setSearchFields]);

  

  useEffect(() => {
    getAllActiveUser();
  }, [refreshKey]);

  const getAllActiveUser = async () => {
    try {
      setLoading(true);
      const response = await getAllUsersApi();
      const userData = response?.data || [];
      console.log("Admin User Data", userData);
      setUsers(Array.isArray(userData) ? userData : []);
    } catch (error) {
      console.error("Error fetching admin users:", error);
      setUsers([]);
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // HELPERS
  // =====================================================
  const getFullName = (user) => {
    const fullName = `${user?.firstName || ""} ${user?.lastName || ""}`.trim();
    return fullName || user?.userName || "Unnamed User";
  };

  const getInitials = (user) => {
    const first = user?.firstName?.trim()?.[0] || "";
    const last = user?.lastName?.trim()?.[0] || "";
    return `${first}${last}`.toUpperCase() || "U";
  };

  const handleFilterChange = (name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  // =====================================================
  // STATS CALCULATION
  // =====================================================
  const totalUsers = users.length;
  const activeUsers = users.filter((user) => user.isActive === 1).length;
  const blockedUsers = users.filter((user) => user.isActive !== 1).length;
  const loginAllowed = users.filter((user) => user.isLoginAllowed === 1).length;

  // =====================================================
  // DYNAMIC FILTER OPTIONS
  // =====================================================
  const uniqueGenders = [...new Set(users.map((u) => u.gender).filter(Boolean))];
  const uniqueRoles = [...new Set(users.map((u) => u.role).filter(Boolean))];
  const uniqueBranches = [...new Set(users.map((u) => u.branchName).filter(Boolean))];
  const uniqueProfiles = [...new Set(users.map((u) => u.profile).filter(Boolean))];

  // =====================================================
  // FILTERING LOGIC (Global Search + Dropdown Filters)
  // =====================================================
  const filteredUsers = users.filter((user) => {
    // 1. Global Search
    const term = (globalSearch || "").toLowerCase();
    const matchesSearch =
      !term ||
      getFullName(user).toLowerCase().includes(term) ||
      user?.email?.toLowerCase().includes(term) ||
      user?.userName?.toLowerCase().includes(term) ||
      user?.role?.toLowerCase().includes(term) ||
      user?.profile?.toLowerCase().includes(term);

    // 2. Dropdown Filters
    const matchesGender = !filters.gender || user.gender === filters.gender;
    const matchesRole = !filters.role || user.role === filters.role;
    const matchesBranch = !filters.branch || user.branchName === filters.branch;
    const matchesProfile = !filters.profile || user.profile === filters.profile;

    const isActive = user.isActive === 1;
    const matchesStatus =
      !filters.status ||
      (filters.status === "Active" && isActive) ||
      (filters.status === "Inactive" && !isActive);

    const isLoginAllowed = user.isLoginAllowed === 1;
    const matchesLoginAllowed =
      !filters.loginAllowed ||
      (filters.loginAllowed === "Allowed" && isLoginAllowed) ||
      (filters.loginAllowed === "Blocked" && !isLoginAllowed);

    return (
      matchesSearch &&
      matchesGender &&
      matchesRole &&
      matchesBranch &&
      matchesProfile &&
      matchesStatus &&
      matchesLoginAllowed
    );
  });

  // =====================================================
  // REUSABLE CUSTOM SELECT COMPONENT
  // =====================================================
  const CustomFilterSelect = ({ label, value, onChange, options, defaultText = "All" }) => (
    <div className="relative border border-gray-300 rounded-lg bg-white hover:border-gray-400 focus-within:border-[#042E41] focus-within:ring-1 focus-within:ring-[#042E41] transition h-12 w-full">
      <label className="absolute -top-2.5 left-3 bg-white px-1 text-xs text-gray-500 font-medium z-10">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-full bg-transparent outline-none text-sm text-gray-800 px-3 appearance-none cursor-pointer relative z-0"
      >
        <option value="">{defaultText}</option>
        {options.map((opt, i) => (
          <option key={i} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none z-10">
        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  );

  return (
    // Outer wrapper: h-screen to constrain the component, flex-col to stack top & bottom
    <div className="h-screen flex flex-col bg-gray-100 overflow-hidden">
      
      {/* ========================================== */}
      {/* FIXED TOP SECTION (Header, Stats, Filters) */}
      {/* ========================================== */}
      <div className="flex-none ">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-md font-semibold text-gray-800">
              Admin Users List
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Total {users.length} user{users.length !== 1 ? "s" : ""} found
            </p>
          </div>

          <div className="flex items-center gap-3 mt-2">
            <button
              onClick={() => setIsModalOpen(true)}
              className="h-11 px-4 addButton"
            >
              Add User
            </button>
            <button
              onClick={getAllActiveUser}
              className="h-11 px-4 pointer addButton"
            >
              Refresh
            </button>
            <button
              onClick={() => setFilter(!filter)}
              className="h-11 px-4 flex items-center gap-2 addButton"
            >
              <Filter size={17} />
              Filter
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
          {/* Total Users */}
          <div className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-[#042E41]/10 flex items-center justify-center text-[#042E41] shrink-0">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-md font-bold text-gray-800">{totalUsers}</p>
            </div>
          </div>

          {/* Active Users */}
          <div className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center text-green-500 shrink-0">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Active Users</p>
              <p className="text-md font-bold text-gray-800">{activeUsers}</p>
            </div>
          </div>

          {/* Blocked Users */}
          <div className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 shrink-0">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M13.477 14.89A6 6 0 015.11 6.523l8.367 8.367zm1.414-1.414L6.524 5.11a6 6 0 018.367 8.367zM18 10a8 8 0 11-16 0 8 8 0 0116 0z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Blocked Users</p>
              <p className="text-md font-bold text-gray-800">{blockedUsers}</p>
            </div>
          </div>

          {/* Login Allowed */}
          <div className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-[#042E41]/30 flex items-center justify-center text-[#042E41] shrink-0">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3 3a1 1 0 011 1v12a1 1 0 11-2 0V4a1 1 0 011-1zm7.707 3.293a1 1 0 010 1.414L9.414 9H17a1 1 0 110 2H9.414l1.293 1.293a1 1 0 01-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Login Allowed</p>
              <p className="text-md font-bold text-gray-800">{loginAllowed}</p>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        {filter && <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-2">
          <CustomFilterSelect
            label="Gender"
            value={filters.gender}
            onChange={(val) => handleFilterChange("gender", val)}
            options={uniqueGenders}
          />
          <CustomFilterSelect
            label="Role"
            value={filters.role}
            onChange={(val) => handleFilterChange("role", val)}
            options={uniqueRoles}
          />
          <CustomFilterSelect
            label="Branch"
            value={filters.branch}
            onChange={(val) => handleFilterChange("branch", val)}
            options={uniqueBranches}
          />
          <CustomFilterSelect
            label="Profile"
            value={filters.profile}
            onChange={(val) => handleFilterChange("profile", val)}
            options={uniqueProfiles}
          />
          <CustomFilterSelect
            label="Status"
            value={filters.status}
            onChange={(val) => handleFilterChange("status", val)}
            options={["Active", "Inactive"]}
          />
          <CustomFilterSelect
            label="Login Allowed"
            value={filters.loginAllowed}
            onChange={(val) => handleFilterChange("loginAllowed", val)}
            options={["Allowed", "Blocked"]}
          />
        </div>}
      </div>

      {/* ========================================== */}
      {/* SCROLLABLE SECTION (Table Body only)       */}
      {/* ========================================== */}
      <div className="flex-1 min-h-0 flex flex-col">
        {loading ? (
          <div className="bg-white rounded-xl shadow-sm p-10 text-center text-gray-500 flex-1">
            Loading users...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-10 text-center text-gray-500 flex-1">
            No users found
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:flex bg-white rounded-xl shadow-sm flex-1 min-h-0 overflow-hidden flex-col">
              <div className="overflow-auto flex-1">
                <table className="w-full text-sm text-left relative">
                  <thead className="sticky top-0 z-10 bg-gray-50 text-gray-600 uppercase text-xs tracking-wider shadow-sm">
                    <tr>
                      <th className="px-6 py-4 font-semibold">User</th>
                      <th className="px-6 py-4 font-semibold">Email</th>
                      <th className="px-6 py-4 font-semibold">Username</th>
                      <th className="px-6 py-4 font-semibold">Role</th>
                      <th className="px-6 py-4 font-semibold">Profile</th>
                      <th className="px-6 py-4 font-semibold">Branch</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 capitalize rounded-full bg-[#042E41]/10 text-[#042E41] flex items-center justify-center font-semibold text-sm">
                              {getInitials(user)}
                            </div>
                            <div>
                              <p className="font-medium capitalize text-gray-800">
                                {getFullName(user)}
                              </p>
                              <p className="text-xs text-gray-500">
                                {user?.gender || "—"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-700">
                          {user?.email || "—"}
                        </td>
                        <td className="px-6 py-4 text-gray-700">
                          {user?.userName || "—"}
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#042E41]/10 text-[#042E41]">
                            {user?.role || "—"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-700">
                          {user?.profile || "—"}
                        </td>
                        <td className="px-6 py-4 text-gray-700">
                          {user?.branchName || "—"}
                        </td>
                        <td className="px-6 py-4">
                          {user?.isActive === 1 ? (
                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700">
                              Active
                            </span>
                          ) : (
                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-50 text-red-700">
                              Inactive
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Cards - Scrollable */}
            <div className="md:hidden flex-1 overflow-y-auto space-y-4 pr-1">
              {filteredUsers.map((user) => (
                <div key={user.id} className="bg-white rounded-xl shadow-sm p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-11 h-11 rounded-full bg-[#042E41]/10 text-[#042E41] flex items-center justify-center font-semibold">
                      {getInitials(user)}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">
                        {getFullName(user)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {user?.userName || "—"}
                      </p>
                    </div>
                    {user?.isActive === 1 ? (
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700">
                        Active
                      </span>
                    ) : (
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-50 text-red-700">
                        Inactive
                      </span>
                    )}
                  </div>

                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Email</span>
                      <span className="text-gray-800 truncate ml-3">
                        {user?.email || "—"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Role</span>
                      <span className="text-gray-800">
                        {user?.role || "—"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Profile</span>
                      <span className="text-gray-800">
                        {user?.profile || "—"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Branch</span>
                      <span className="text-gray-800">
                        {user?.branchName || "—"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add User"
      >
        <AddUser onClose={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  );
}

export default AdminUser;