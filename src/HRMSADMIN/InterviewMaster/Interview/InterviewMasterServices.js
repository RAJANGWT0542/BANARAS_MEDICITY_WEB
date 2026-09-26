import axios from "axios";

const API_URL = "http://192.168.1.39:5006/api";



export const saveCandidateInterview = async (payload) => {
  const response = await axios.post(
    `${API_URL}/CandidateInterview/final-save`,
    payload
  );

  return response.data;
};