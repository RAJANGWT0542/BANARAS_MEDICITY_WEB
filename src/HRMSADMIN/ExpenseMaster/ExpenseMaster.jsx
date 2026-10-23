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

function ExpenseMaster() {
  const { user, globalSearch, setGlobalSearch } = useAuth();
  const [expenses, setExpenses] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [department, setDepartment] = useState('');
  const [category, setCategory] = useState('');
  const [month, setMonth] = useState('2026-10');
  const [expenseSummary, setExpenseSummary] = useState({
    totalClaims: 0,
    totalAmount: 0,
    approvedAmount: 0,
    pendingAmount: 0,
    rejectedAmount: 0,
  });

  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState('');

  const [status, setStatus] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [viewExpense, setViewExpense] = useState(null);

  const fetchExpenses = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await getAllEmployeeExpenses();
      if (response?.status === 1 && Array.isArray(response?.data)) {
        const formattedExpenses = response.data.map((item) => ({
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

        setExpenses(formattedExpenses);
      } else {
        setExpenses([]);
        setError(response?.message || 'Unable to load expenses.');
      }
    } catch (err) {
      toast.error(error?.response?.data?.message || 'Error fetching expenses');
      setError(err?.response?.data?.message || 'Unable to load expense records.');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const handleSave = async () => {
    await Promise.all([fetchExpenses(), fetchExpenseSummary()]);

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

    const matchesSearch = employeeName.includes(searchText) || employeeId.includes(searchText) || claimNo.includes(searchText);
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

    setExpenses((previousExpenses) => previousExpenses.filter((item) => item.id !== id));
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
      await fetchExpenses();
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
  }, [month]);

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
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#042e41] text-white">
            <FiCreditCard size={25} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#042e41] sm:text-2xl">Expenses Master</h1>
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
        onSearch={fetchExpenses}
        onReset={handleReset}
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
