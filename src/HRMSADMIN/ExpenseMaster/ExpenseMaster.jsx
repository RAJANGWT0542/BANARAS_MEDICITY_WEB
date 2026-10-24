import { FiPlus, FiCreditCard } from 'react-icons/fi';
import Modal from '../../components/Modal';
import ExpenseSummaryCards from './ExpenseSummaryCards';
import ExpenseFilters from './ExpenseFilters';
import ExpenseTable from './ExpenseTable';
import EmployeeExpenseForm from './EmployeeExpenseForm';
import ExpenseDetails from './ExpenseDetails';
import { useState, useEffect, useCallback } from 'react';
import GlobalLoader from '../../components/GlobalLoader';
import {
  getAllEmployeeExpenses,
  getEmployeeExpenseSummary,
  updateEmployeeExpenseStatus,
} from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';
import { toast } from 'react-toastify';
import DateRangePicker from '../../utils/DateRangePicker';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  exportExpensesToExcel,
  exportExpensesToPDF,
} from "./expenseExport.js";

function ExpenseMaster() {
  const queryClient = useQueryClient();
  const { user, globalSearch, setGlobalSearch, refreshKey } = useAuth();
  const [department, setDepartment] = useState('');
  const [category, setCategory] = useState('');
  const [month, setMonth] = useState('2026-10');
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [expenseSummary, setExpenseSummary] = useState({
    totalClaims: 0,
    totalAmount: 0,
    approvedAmount: 0,
    pendingAmount: 0,
    rejectedAmount: 0,
  });

  const handleDateChange = (newFromDate, newToDate) => {
    setFromDate(newFromDate);
    setToDate(newToDate);
    console.log('Selected:', newFromDate, newToDate);
  };

  const employeeId = null;

  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState('');

  const [status, setStatus] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [viewExpense, setViewExpense] = useState(null);

  // TanStack React Query: Fetches expenses, caches data to prevent refetch on tab switch, and refetches when refreshKey changes
  const {
    data: expenses = [],
    isLoading: loading,
    refetch: refetchExpenses,
  } = useQuery({
    queryKey: ['employeeExpenses', refreshKey, employeeId, fromDate, toDate],
    queryFn: async () => {
      try {
        const response = await getAllEmployeeExpenses({
          employeeId,
          fromDate,
          toDate,
        });
        if (response?.status === 1 && Array.isArray(response?.data)) {
          return response.data.map((item) => ({
            id: item.ClaimId,
            claimId: item.ClaimId,
            claimNo: item.ClaimNo,
            claimDate: item.ClaimDate,
            employeeId: item.EmployeeId,
            employeeName: item.EmployeeName,
            department: item.Department,
            category: item.ExpenseCategory,
            purpose: item.Purpose,
            amount: Number(item.Amount || 0),
            status: item.Status,
            approvedBy: item.ApproverName || item.ApprovedBy || '',
            expenseDate: item.ExpenseDate,
            expenseType: item.ExpenseType,
            paymentMode: item.PaymentMode,
            project: item.ProjectClient,
            remarks: item.Description,
            attachments: item.Attachments || [],
          }));
        }
        return [];
      } catch (err) {
        toast.error(err?.response?.data?.message || 'Error fetching expenses');
        return [];
      }
    },
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  const handleSave = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['employeeExpenses'] }),
      fetchExpenseSummary(),
    ]);

    setSelectedExpense(null);
    setShowModal(false);
  };
  const filteredExpenses = expenses.filter((item) => {
    const searchText = String(globalSearch || '')
      .toLowerCase()
      .trim();

    const employeeName = String(item.employeeName || '').toLowerCase();
    const employeeId = String(item.employeeId || '').toLowerCase();
    const claimNo = String(item.claimNo || '').toLowerCase();

    const matchesSearch =
      employeeName.includes(searchText) ||
      employeeId.includes(searchText) ||
      claimNo.includes(searchText);
    const matchesDepartment = !department || item.department === department;
    const matchesCategory = !category || item.category === category;
    const matchesStatus = !status || item.status === status;
    const matchesMonth = !month || String(item.claimDate || '').startsWith(month);
    return matchesSearch && matchesDepartment && matchesCategory && matchesStatus && matchesMonth;
  });
  function handleAddExpense() {
    setSelectedExpense(null);
    setShowModal(true);
  }

  function handleEditExpense(expense) {
    setSelectedExpense(expense);
    setShowModal(true);
  }

  function handleDeleteExpense(id) {
    const confirmed = window.confirm('Are you sure you want to delete this expense?');

    if (!confirmed) return;

    queryClient.setQueryData(['employeeExpenses', refreshKey], (previousExpenses = []) =>
      previousExpenses.filter((item) => item.id !== id)
    );
  }

  const handleStatusUpdate = async (expense, status) => {
    try {
      const payload = {
        claimId: Number(expense.claimId),
        status: status,
        approvedBy: Number(user?.UserId),
      };

      if (!payload.claimId || !payload.approvedBy) {
        toast.error('Claim ID or user ID is missing.');
        return;
      }
      const response = await updateEmployeeExpenseStatus(payload);
      toast.success(response.message || 'Expense status updated successfully.');
      await queryClient.invalidateQueries({ queryKey: ['employeeExpenses'] });
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Update expense status error:');
    }
  };

  const fetchExpenseSummary = useCallback(async () => {
    if (!month) return;

    try {
      setSummaryLoading(true);
      setSummaryError('');

      const [year, selectedMonth] = month.split('-');
      const fromDate = `${year}-${selectedMonth}-01`;
      const lastDay = new Date(Number(year), Number(selectedMonth), 0).getDate();
      const toDate = `${year}-${selectedMonth}-${String(lastDay).padStart(2, '0')}`;
      const response = await getEmployeeExpenseSummary(fromDate, toDate);
      const data = response?.data;

      setExpenseSummary({
        totalClaims: Number(data?.TotalClaims ?? 0),
        totalAmount: Number(data?.TotalClaimAmount ?? 0),
        approvedAmount: Number(data?.ApprovedAmount ?? 0),
        pendingAmount: Number(data?.PendingAmount ?? 0),
        rejectedAmount: Number(data?.RejectedAmount ?? 0),
      });
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to fetch expense summary');
      setSummaryError('Unable to load expense summary.');
    } finally {
      setSummaryLoading(false);
    }
  }, [fromDate,toDate]);

  useEffect(() => {
    fetchExpenseSummary();
  }, [fetchExpenseSummary]);

  function handleReset() {
    setGlobalSearch('');
    setDepartment('');
    setCategory('');
    setMonth('');
    setStatus('');
  }

  return (
    <div className="min-h-screen bg-[#f4f7f9] p-1 sm:p-0">
      {/* Page Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#042e41] text-white">
            <FiCreditCard size={16} />
          </div>
          <div>
            <h1 className="text-md font-bold text-[#042e41] sm:text-md">Expenses Master</h1>
            <p className="text-sm text-gray-500">
              Manage expense claims, reimbursements and tracking
            </p>
          </div>
        </div>

        <div className=" flex flex-row  items-center gap-3">
          <DateRangePicker fromDate={fromDate} toDate={toDate} onDateChange={handleDateChange} />

          <button
            type="button"
            onClick={handleAddExpense}
            className="addButton p-2 whitespace-nowrap flex items-center flex-row gap-2"
          >
            <FiPlus size={16} />
            <span className="text-sm"> Add Expense</span>
          </button>
        </div>
      </div>

      <ExpenseSummaryCards
        totalClaims={expenseSummary.totalClaims}
        totalAmount={expenseSummary.totalAmount}
        approvedAmount={expenseSummary.approvedAmount}
        pendingAmount={expenseSummary.pendingAmount}
        rejectedAmount={expenseSummary.rejectedAmount}
        loading={summaryLoading}
        error={summaryError}
      />
      <ExpenseFilters
        department={department}
        setDepartment={setDepartment}
        category={category}
        setCategory={setCategory}
        month={month}
        setMonth={setMonth}
        status={status}
        setStatus={setStatus}
        onSearch={refetchExpenses}
        onReset={handleReset}
    onExportExcel={() =>
  exportExpensesToExcel(filteredExpenses, expenseSummary)
}
onExportPDF={() =>
  exportExpensesToPDF(filteredExpenses, expenseSummary)
}

      />

      {loading ? (
        <GlobalLoader />
      ) : (
        <ExpenseTable
          expenses={filteredExpenses}
          onView={setViewExpense}
          onEdit={handleEditExpense}
          onDelete={handleDeleteExpense}
          onStatusUpdate={handleStatusUpdate}
        />
      )}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={selectedExpense ? 'Add / Edit Employee Expense' : 'Add / Edit Employee Expense'}
        subtitle="Enter expense details, attach receipts and review the expense preview."
        maxWidth="max-w-6xl"
      >
        <EmployeeExpenseForm
          selectedExpense={selectedExpense}
          onSave={handleSave}
          onCancel={() => setShowModal(false)}
        />
      </Modal>

      <Modal
        isOpen={Boolean(viewExpense)}
        onClose={() => setViewExpense(null)}
        title="Expense Details"
        subtitle="Read-only expense claim details."
        maxWidth="max-w-4xl"
      >
        {viewExpense && <ExpenseDetails expense={viewExpense} />}
      </Modal>
    </div>
  );
}

export default ExpenseMaster;
