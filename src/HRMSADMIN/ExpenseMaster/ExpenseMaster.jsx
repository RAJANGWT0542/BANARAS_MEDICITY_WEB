
import { useState } from "react";
import { FiPlus, FiCreditCard } from "react-icons/fi";

import Modal from "../../components/Modal";
import ExpenseSummaryCards from "./ExpenseSummaryCards";
import ExpenseFilters from "./ExpenseFilters";
import ExpenseTable from "./ExpenseTable";
import EmployeeExpenseForm from "./EmployeeExpenseForm";

function ExpenseMaster() {
 
  const [expenses, setExpenses] = useState([
    {
      id: 1,
      claimNo: "EXP/2026/001",
      claimDate: "2026-10-05",
      employeeId: "EMP001",
      employeeName: "Amit Kumar",
      department: "IT Department",
      category: "Travel",
      purpose: "Client Visit - Varanasi",
      amount: 3500,
      status: "Approved",
      approvedBy: "HR Manager",
    },
    {
      id: 2,
      claimNo: "EXP/2026/002",
      claimDate: "2026-10-07",
      employeeId: "EMP002",
      employeeName: "Priya Singh",
      department: "HR Department",
      category: "Food & Beverages",
      purpose: "Team Meeting Lunch",
      amount: 1250,
      status: "Pending",
      approvedBy: "-",
    },
    {
      id: 3,
      claimNo: "EXP/2026/003",
      claimDate: "2026-10-10",
      employeeId: "EMP003",
      employeeName: "Rahul Verma",
      department: "Development",
      category: "Fuel",
      purpose: "Office Travel",
      amount: 2800,
      status: "Approved",
      approvedBy: "Admin",
    },
    {
      id: 4,
      claimNo: "EXP/2026/004",
      claimDate: "2026-10-12",
      employeeId: "EMP004",
      employeeName: "Neha Gupta",
      department: "Finance",
      category: "Accommodation",
      purpose: "Official Tour - Delhi",
      amount: 8500,
      status: "Pending",
      approvedBy: "-",
    },
    {
      id: 5,
      claimNo: "EXP/2026/005",
      claimDate: "2026-10-13",
      employeeId: "EMP005",
      employeeName: "Sandeep Yadav",
      department: "Support",
      category: "Internet & Phone",
      purpose: "Mobile Bill Reimbursement",
      amount: 799,
      status: "Rejected",
      approvedBy: "HR Manager",
    },
  ]);

  // Search and filter values
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [category, setCategory] = useState("");
  const [month, setMonth] = useState("2026-10");
  const [status, setStatus] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // Existing modal state
  const [showModal, setShowModal] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);

  // Calculate total claim amount
  const totalAmount = expenses.reduce(
    (total, item) => total + item.amount,
    0
  );

  // Calculate approved amount
  const approvedAmount = expenses
    .filter((item) => item.status === "Approved")
    .reduce((total, item) => total + item.amount, 0);

  // Calculate pending amount
  const pendingAmount = expenses
    .filter((item) => item.status === "Pending")
    .reduce((total, item) => total + item.amount, 0);

  // Calculate rejected amount
  const rejectedAmount = expenses
    .filter((item) => item.status === "Rejected")
    .reduce((total, item) => total + item.amount, 0);

  // Apply search and filters
  const filteredExpenses = expenses.filter((item) => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      item.employeeName.toLowerCase().includes(searchText) ||
      item.employeeId.toLowerCase().includes(searchText) ||
      item.claimNo.toLowerCase().includes(searchText);

    const matchesDepartment =
      !department || item.department === department;

    const matchesCategory =
      !category || item.category === category;

    const matchesStatus =
      !status || item.status === status;

    const matchesMonth =
      !month || item.claimDate.startsWith(month);

    return (
      matchesSearch &&
      matchesDepartment &&
      matchesCategory &&
      matchesStatus &&
      matchesMonth
    );
  });

  // Pagination calculations
  const totalPages = Math.max(
    1,
    Math.ceil(filteredExpenses.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;

  const currentExpenses = filteredExpenses.slice(
    startIndex,
    startIndex + pageSize
  );

  // Open modal for adding an expense
  function handleAddExpense() {
    setSelectedExpense(null);
    setShowModal(true);
  }

  // Open modal for editing an expense
  function handleEditExpense(expense) {
    setSelectedExpense(expense);
    setShowModal(true);
  }

  // Delete an expense
  function handleDeleteExpense(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this expense?"
    );

    if (!confirmed) return;

    setExpenses((previousExpenses) =>
      previousExpenses.filter((item) => item.id !== id)
    );

    setPage(1);
  }

  // Save new expense or update existing expense
  function handleSaveExpense(formData) {
    if (selectedExpense) {
      setExpenses((previousExpenses) =>
        previousExpenses.map((item) =>
          item.id === selectedExpense.id
            ? { ...item, ...formData }
            : item
        )
      );
    } else {
      const newId =
        Math.max(0, ...expenses.map((item) => item.id)) + 1;

      const newExpense = {
        ...formData,
        id: newId,
        claimNo: `EXP/2026/${String(newId).padStart(3, "0")}`,
        status: "Pending",
        approvedBy: "-",
      };

      setExpenses((previousExpenses) => [
        ...previousExpenses,
        newExpense,
      ]);
    }

    setShowModal(false);
    setSelectedExpense(null);
  }

  // Reset all filters
  function handleReset() {
    setSearch("");
    setDepartment("");
    setCategory("");
    setMonth("");
    setStatus("");
    setPage(1);
  }

  return (
    <div className="min-h-screen bg-[#f4f7f9] p-4 sm:p-5">

      {/* Page Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#042e41] text-white">
            <FiCreditCard size={25} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-[#042e41] sm:text-2xl">
              Expenses Master
            </h1>

            <p className="text-sm text-gray-500">
              Manage expense claims, reimbursements and tracking
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAddExpense}
          className="flex items-center gap-2 rounded-lg bg-[#042e41] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#06445e]"
        >
          <FiPlus size={18} />
          Add Expense
        </button>
      </div>

      {/* Summary Cards */}
      <ExpenseSummaryCards
        totalClaims={expenses.length}
        totalAmount={totalAmount}
        approvedAmount={approvedAmount}
        pendingAmount={pendingAmount}
        rejectedAmount={rejectedAmount}
      />

      {/* Search and Filters */}
      <ExpenseFilters
        search={search}
        setSearch={setSearch}
        department={department}
        setDepartment={setDepartment}
        category={category}
        setCategory={setCategory}
        month={month}
        setMonth={setMonth}
        status={status}
        setStatus={setStatus}
        onSearch={() => setPage(1)}
        onReset={handleReset}
      />

      {/* Expense Table */}
      <ExpenseTable
        expenses={currentExpenses}
        page={currentPage}
        pageSize={pageSize}
        totalRecords={filteredExpenses.length}
        totalPages={totalPages}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
        onEdit={handleEditExpense}
        onDelete={handleDeleteExpense}
      />

      {/* Your existing Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={
          selectedExpense
            ? "Add / Edit Employee Expense"
            : "Add / Edit Employee Expense"
        }
        subtitle="Enter expense details, attach receipts and review the expense preview."
        maxWidth="max-w-6xl"
      >
        <EmployeeExpenseForm
          key={selectedExpense?.id || "new-expense"}
          selectedExpense={selectedExpense}
          onSave={handleSaveExpense}
          onCancel={() => setShowModal(false)}
        />
      </Modal>

    </div>
  );
}

export default ExpenseMaster;
