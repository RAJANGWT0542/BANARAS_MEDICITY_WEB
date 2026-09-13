import KaxiosInstance from "../interceptor/KaxiosInstance";

export const loginApi = async (payload) => {
  const response = await KaxiosInstance.post(`Users/login`, payload);
  return response?.data;
};

// get login user

export const getLoginUserApi = async () => {
  const response = await KaxiosInstance.get(`Users/loginuser`);
  return response?.data;
};

// get case deatis user

export const getCaseDetailsApi = async () => {
  const response = await KaxiosInstance.get(`Cases/get_employee_case_count`);
  return response?.data;
};

// get login user time

export const getLogiTimeDetailsApi = async () => {
  const response = await KaxiosInstance.get(
    `Timesheets/get_today_login_session`
  );
  return response?.data;
};

// recent user activity by user id

export const getUserrecentActivityApi = async (userId) => {
  const response = await KaxiosInstance.get(`History?userId=${userId}`);
  return response?.data;
};

// get all clinet api

export const getAllClientApi = async (userId = 0, isAll = 1) => {
  const response = await KaxiosInstance.get(
    `Account?userId=${userId}&isAll=${isAll}`
  );
  return response?.data;
};

// get projects by client id

export const getclientsProject = async (accountId = null) => {
  const url =
    accountId !== null && accountId !== undefined
      ? `Projects?accountId=${accountId}`
      : "Projects";

  const response = await KaxiosInstance.get(url);

  return response?.data;
};

// get all active users

export const getAllActiveUsresApi = async () => {
  const response = await KaxiosInstance.get(`Users?roleName=all`);
  return response?.data;
};

// create case

export const craeteCaseApi = async (payload) => {
  const response = await KaxiosInstance.post(`Cases`, payload, {
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response?.data;
};

// my active casses

export const getmyActiveCasesApi = async ({
  caseId = 0,
  closedDate = "null",
  accountId = 0,
  projectId = 0,
  assignTo = "null",
  client = "null",
  project = "null",
  type = "null",
  status = "open",
  fromDate = null,
  toDate = null,
} = {}) => {
  try {
    const response = await KaxiosInstance.get("Cases", {
      params: {
        caseId,
        closedDate,
        accountId,
        projectId,
        assignTo,
        client,
        project,
        type,
        status,
        fromDate,
        toDate,
      },
    });

    console.log("Active Cases API Response:", response?.data);

    return response?.data;
  } catch (error) {
    console.error("Active Cases API Error:", error);
    throw error;
  }
};

// update case id

export const updateCaseAssignApi = async (caseId, assignToId) => {
  const response = await KaxiosInstance.patch(
    `Cases/assigntoupdate/${caseId}?assignToId=${assignToId}`
  );
  return response?.data;
};
// update status id

export const updateCaseAssignstatusApi = async (caseId, status) => {
  const response = await KaxiosInstance.patch(
    `Cases/statusupdate/${caseId}?status=${status}`
  );
  return response?.data;
};
// update case details by case id

export const updateCaseDetailsByCaseIdApi = async (caseId, payload) => {
  const response = await KaxiosInstance.patch(`Cases/${caseId}`, payload);
  return response?.data;
};

// get case document by id

export const getCaseDoumentDetails = async (relatedTo, recordId) => {
  const response = await KaxiosInstance.get(
    `document?relatedTo=${relatedTo}&recordId=${recordId}`
  );
  return response?.data;
};
// get case discussion by id

export const getCaseDiscussionDetails = async (caseId) => {
  const response = await KaxiosInstance.get(`Discussion?caseId=${caseId}`);
  return response?.data;
};

// create discussion

export const createDiscussionApi = async (payload) => {
  const response = await KaxiosInstance.post(`Discussion`, payload);
  return response?.data;
};

// get case history

export const getCaseHistoryApi = async (caseId) => {
  const response = await KaxiosInstance.get(`Cases/casehistory/${caseId}`);
  return response?.data;
};

// get document type

export const getDocumentsTypeApi=async(relatedTo)=>{
  const response = await KaxiosInstance.get(`DocumentMasters?relatedTo=${relatedTo}`)
  return response?.data
}

export const uploadCaseDocumentApi = async (formData) => {
  const response = await KaxiosInstance.post("Document/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response?.data;
};

// 

export const uploadimageOnServerApi = async (payload) => {
  const response = await KaxiosInstance.post(`Document`,payload);
  return response?.data;
};

// get meetings 

export const getMeetingsApi=async()=>{
 const response = await KaxiosInstance.get(`Meetings`);
 return response.data;
}


// create new mettings

export const createNewMeetingsApi=async(payload)=>{
 const response = await KaxiosInstance.post(`Meetings`,payload);
 return response.data;
}

// update meeting

export const updateMeetingApi = async (id, payload) => {
  const response = await KaxiosInstance.patch(`Meetings/${id}`, payload);
  return response?.data;
};

// get active user by role name 

export const getActiveUserByRoleNameApi=async(roleName)=>{
  const response = await KaxiosInstance.get(`Users/active?roleName=${roleName}`);
  return response.data;
} 

// add attedance 

export const addAttedanceApi=async(payload)=>{
  const response = await KaxiosInstance.post(`Timesheets/addAttendance`,payload);
  return response.data;
}

// logout 

export const userLogoutApi=async(attandanceId)=>{
  const response = await KaxiosInstance.get(`Timesheets/logout_work_session?attandanceId=${attandanceId}`);
  return response.data;
}


// get expansions

export const getExpensionsApi=async()=>{
  const response = await KaxiosInstance.get(`OriginationExpensions`);
  return response.data;
}


// create new expension 

export const createNewExpensionApi=async(payload)=>{
  const response = await KaxiosInstance.post(`OriginationExpensions`,payload);
  return response.data;
}


// categaory orgnazation

export const getOrgCategoryApi = async () => {
  const response = await KaxiosInstance.get(`OriginationExpensions/category`);
  return response.data;
};

// subcategory information

export const getOrgSubCategoryApi = async (categoryId) => {
  const response = await KaxiosInstance.get(`OriginationExpensions/subcategory/${categoryId}`);
  return response.data;
};

// add category

export const addCategoryApi = async (payload) => {
  const response = await KaxiosInstance.post(`OriginationExpensions/category`,payload);
  return response.data;
};

// add sub category

export const addSubCategoryApi = async (payload) => {
  const response = await KaxiosInstance.post(`OriginationExpensions/subcategory`,payload);
  return response.data;
};

// get aatendance

export const getAttendanceApi=async(fromDate,toDate)=>{
 const response = await KaxiosInstance.get(`Timesheets/get_employee_attandance?fromDate=${fromDate}&toDate=${toDate}`);
 return response.data;
}


// get notifications 

export const getNotifications=async(isUnredOnly)=>{
 const response = await KaxiosInstance.get(`Notifications?isUnredOnly=${isUnredOnly}`);
 return response.data;
}

// read notification

export const readNotificationsApi=async(caseId)=>{
  const response = await KaxiosInstance.post(`Notifications/${caseId}`);
  return response.data;
}