import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getAllEmployeeExpenses } from '../../../Api/hrms';

export const getExpenses = createAsyncThunk(
  'expense/getExpenses',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await getAllEmployeeExpenses(params);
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
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message ||
        error?.message ||
        'Failed to fetch employee expenses'
      );
    }
  }
);

const initialState = {
  expenses: [],
  loading: false,
  error: null,
};

const expenseSlice = createSlice({
  name: 'expense',
  initialState,
  reducers: {
    setExpenses: (state, action) => {
      state.expenses = action.payload;
    },
    removeExpense: (state, action) => {
      state.expenses = state.expenses.filter((item) => item.id !== action.payload);
    },
    clearExpenseError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getExpenses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getExpenses.fulfilled, (state, action) => {
        state.loading = false;
        state.expenses = action.payload;
      })
      .addCase(getExpenses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch expenses';
      });
  },
});

export const { setExpenses, removeExpense, clearExpenseError } = expenseSlice.actions;
export default expenseSlice.reducer;
