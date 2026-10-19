import { configureStore } from '@reduxjs/toolkit';
import leaveApplicationsReducer from './features/LeaveRequest/leaveApplicationsSlice';
import adminHrReducer from './features/adminHrSlice';
import trainingTitleReducer from "./features/trainingTitleSlice";

export const store = configureStore({
  reducer: {
    leaveApplications: leaveApplicationsReducer,
    adminHr: adminHrReducer,
    trainingTitle: trainingTitleReducer,
  },
});
