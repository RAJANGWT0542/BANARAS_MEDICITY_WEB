
import axios from "axios";

export const fetchEmployeeProfile = async (endpoint, employeeId) => {
  if (!endpoint) {
    throw new Error("Employee profile API endpoint is required.");
  }

  if (employeeId == null || employeeId === "") {
    throw new Error("Employee ID is required.");
  }

  const response = await axios.get(endpoint, {
    params: { employeeId },
  });

  return response.data;
};
