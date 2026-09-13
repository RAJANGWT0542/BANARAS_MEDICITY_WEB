import { configureStore } from '@reduxjs/toolkit';
import leaveApplicationsReducer from './features/LeaveRequest/leaveApplicationsSlice';

export const store = configureStore({
  reducer: {
    leaveApplications: leaveApplicationsReducer,
  },
});
