import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axiosInstance from '../../../../interceptor/axiosInstance';


export const getEmployeeLeaveApplications = createAsyncThunk(
  'leaveApplications/getEmployeeLeaveApplications',
  async (
    {
      employeeId = null,
      companyId,
      branchIds = null,
      departmentIds = null,
      fromDate = null,
      toDate = null,
      pageNumber = 1,
      pageSize = 50,
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const response = await axiosInstance.get(
        'AdminHr/GetEmployeeLeaveApplications',
        {
          params: {
            employeeId,
            companyId,
            branchIds,
            departmentIds,
            fromDate,
            toDate,
            pageNumber,
            pageSize,
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error(
        'Get Employee Leave Applications Error:',
        error.response?.data || error.message
      );

      return rejectWithValue(
        error.response?.data?.message ||
          error.response?.data ||
          error.message ||
          'Failed to fetch leave applications.'
      );
    }
  }
);


export const markLeaveApplicationAsRead = createAsyncThunk(
  'leaveApplications/markLeaveApplicationAsRead',
  async (leaveApplicationId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('AdminHr/MarkLeaveApplicationAsRead', {
        leaveApplicationId: leaveApplicationId,
      });
      console.log('Mark Leave Application As Read Response:', response.data);
      return {
        leaveApplicationId,
        response: response.data,
      };
    } catch (error) {
      console.error('Mark Leave Application As Read Error:', error.response?.data || error.message);

      return rejectWithValue(
        error.response?.data?.message ||
          error.response?.data ||
          error.message ||
          'Failed to mark leave application as read.'
      );
    }
  }
);

const initialState = {
  data: [],
  records: [],
  totalCount: 0,
  loading: false,
  error: null,
  markAsReadLoading: false,
  markAsReadError: null,
  fromDate: null,
  toDate: null,
  pageNumber: 1,
  pageSize: 50,
};

export const leaveApplicationsSlice = createSlice({
  name: 'leaveApplications',
  initialState,
  reducers: {
    clearLeaveApplications: (state) => {
      state.data = [];
      state.records = [];
      state.totalCount = 0;
      state.error = null;
    },
    setLeaveApplicationFilters: (state, action) => {
      state.fromDate = action.payload.fromDate ?? null;
      state.toDate = action.payload.toDate ?? null;
      state.pageNumber = action.payload.pageNumber ?? 1;
      state.pageSize = action.payload.pageSize ?? 50;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(getEmployeeLeaveApplications.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.fromDate = action.meta.arg?.fromDate ?? null;
        state.toDate = action.meta.arg?.toDate ?? null;
        state.pageNumber = action.meta.arg?.pageNumber ?? 1;
        state.pageSize = action.meta.arg?.pageSize ?? 50;
      })
      // API SUCCESS
      .addCase(getEmployeeLeaveApplications.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        const response = action.payload;
        const rawData = response?.data ?? response?.Data ?? response ?? [];
        state.data = rawData;
        const list = Array.isArray(rawData)
          ? rawData
          : Array.isArray(rawData?.records)
          ? rawData.records
          : Array.isArray(rawData?.data)
          ? rawData.data
          : [];
        state.records = list;
        state.totalCount =
          response?.totalCount ??
          response?.TotalCount ??
          rawData?.totalRecords ??
          list.length;
      })
      // API ERROR
      .addCase(getEmployeeLeaveApplications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch leave applications.';
        state.data = [];
        state.records = [];
        state.totalCount = 0;
      });
  },
});

export const { clearLeaveApplications, setLeaveApplicationFilters } =
  leaveApplicationsSlice.actions;

export default leaveApplicationsSlice.reducer;
