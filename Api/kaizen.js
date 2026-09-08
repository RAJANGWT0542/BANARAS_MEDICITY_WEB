// login

import axiosInstance from "../interceptor/axiosInstance";

export const loginApi = async (payload) => {
  const response = await axiosInstance.post(
    `Users/login`,
    payload
  );
  return response.data;
};