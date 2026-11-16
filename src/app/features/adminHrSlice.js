import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { allemployeesForAllocateLeaveApi, getDepartments, getEmployeeByDepartmentWiseApi,getAllEmployeeListApi,} from "../../../Api/hrms";


export const getEmployeesByBranchIds = createAsyncThunk(
  "adminHr/getEmployeesByBranchIds",
  async (
    { branchIds, departmentIds, departmentId, roleName, pageNumber = 1, pageSize = 50, year },
    { rejectWithValue }
  ) => {
    try {
      const depts = departmentIds !== undefined ? departmentIds : (departmentId ?? null);
      return await allemployeesForAllocateLeaveApi({
        branchIds,
        departmentIds: depts,
        roleName,
        pageNumber: typeof pageNumber === "number" ? pageNumber : 1,
        pageSize: typeof pageSize === "number" ? pageSize : 50,
        year: year || new Date().getFullYear(),
      });
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch employees"
      );
    }
  }
);



export const getAllDepartmentsApi = createAsyncThunk(
"adminHr/getAllDepartmentsApi",
async ({companyId, branchId}, {rejectWithValue})=>{
  try {
    console.log("companyId in thunk:",companyId)
    console.log("branchId in thunk:",branchId)
    return await getDepartments(companyId, branchId);    
  } catch (error) {
    return rejectWithValue(
      error.response?.data?.message ||
      error.message ||
      "Failed to fetch departments"
    );
  }
})

export const getEmployeesByDepartmentId = createAsyncThunk(
  "adminHr/getEmployeesByDepartmentId",
  async (departmentId, { rejectWithValue }) => {
    try {
      return await getEmployeeByDepartmentWiseApi(departmentId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
        error.message ||
        "Failed to fetch employees"
      );
    }
  }
)
  

const adminHrSlice = createSlice({
  name: "adminHr",

  initialState: {
    allEmployees: [],
    allDepartments: [],
    employeesByDepartmentId: [],
    selectedDepartmentId: "",
    loading: false,
    error: null,
  },

  reducers: {
    clearEmployees: (state) => {
      state.allEmployees = [];
      state.error = null;
    },
    setSelectedDepartmentId: (state, action) => {
      state.selectedDepartmentId = action.payload;
    },
    clearDepartmentEmployees: (state) => {
      state.employeesByDepartmentId = [];
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(getEmployeesByBranchIds.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getEmployeesByBranchIds.fulfilled, (state, action) => {
        state.loading = false;
        const response = action.payload;
        console.log("response in state:",response)
        state.allEmployees = Array.isArray(response)
          ? response
          : response?.data ?? [];
      })
      .addCase(getEmployeesByBranchIds.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch employees";
      })

      .addCase(getAllDepartmentsApi.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllDepartmentsApi.fulfilled, (state, action) => {
        state.loading = false;
        const response = action.payload;
        console.log("response in state:",response)
        state.allDepartments = Array.isArray(response)
          ? response
          : response?.data ?? [];
      })
      .addCase(getAllDepartmentsApi.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch departments";
        console.log("error in state:",state.error)
      })

      .addCase(getEmployeesByDepartmentId.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getEmployeesByDepartmentId.fulfilled, (state, action) => {
        state.loading = false;
        const response = action.payload;
        console.log("response in state:",response)
        state.employeesByDepartmentId = Array.isArray(response)
          ? response
          : response?.data ?? [];
      })
      .addCase(getEmployeesByDepartmentId.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch employees";
        console.log("error in state:",state.error)
      })
  },
});

export const { clearEmployees, setSelectedDepartmentId, clearDepartmentEmployees } = adminHrSlice.actions;

export default adminHrSlice.reducer;