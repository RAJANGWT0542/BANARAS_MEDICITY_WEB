import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance from "../../../interceptor/axiosInstance";

export const getTrainingTitles = createAsyncThunk(
  "trainingTitle/getTrainingTitles",
  async ({ companyId, branchId }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        "/TrainingContentModule/GetTrainingTileMaster",
        {
          params: {
            CompanyId: companyId,
            BranchId: branchId,
          },
        }
      );
      
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to fetch training titles"
      );
    }
  }
);
const initialState = {
  data: [],
  loading: false,
  error: null,
};

const trainingTitleSlice = createSlice({
  name: "trainingTitle",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getTrainingTitles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTrainingTitles.fulfilled, (state, action) => {
        state.loading = false;
        const response = action.payload;

        state.data = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.Data)
          ? response.Data
          : Array.isArray(response)
          ? response
          : [];
      })
      .addCase(getTrainingTitles.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || "Failed to fetch training titles.";
      });
  },
});

export default trainingTitleSlice.reducer;