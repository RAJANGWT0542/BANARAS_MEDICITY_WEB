import KaxiosInstance from "../interceptor/KaxiosInstance";

export const loginApi = async (payload) => {
  const response = await KaxiosInstance.post(`users/login`, payload);
  return response?.data;
};

// get login user

export const getLoginUserApi = async () => {
  const response = await KaxiosInstance.get(`users/loginuser`);
  return response?.data;
};

// get case deatis user

export const getCaseDetailsApi = async () => {
  const response = await KaxiosInstance.get(`cases/get_employee_case_count`);
  return response?.data;
};

// get login user time

export const getLogiTimeDetailsApi = async () => {
  const response = await KaxiosInstance.get(
    `timesheets/get_today_login_session`
  );
  return response?.data;
};

// recent user activity by user id

export const getUserrecentActivityApi = async (userId) => {
  const response = await KaxiosInstance.get(`history?userId=${userId}`);
  return response?.data;
};

// get all clinet api

export const getAllClientApi = async (userId = 0, isAll = 1) => {
  const response = await KaxiosInstance.get(
    `account?userId=${userId}&isAll=${isAll}`
  );
  return response?.data;
};

// get projects by client id

export const getclientsProject = async (accountId = null) => {
  const url =
    accountId !== null && accountId !== undefined
      ? `projects?accountId=${accountId}`
      : "projects";

  const response = await KaxiosInstance.get(url);

  return response?.data;
};

// get all active users

export const getAllActiveUsresApi = async () => {
  const response = await KaxiosInstance.get(`users?roleName=all`);
  return response?.data;
};

export const getAllUsersApi = async (roleName) => {
  const url = roleName
    ? `users?roleName=${encodeURIComponent(roleName)}`
    : `users`;

  const response = await KaxiosInstance.get(url);

  return response?.data;
};

// create case

export const craeteCaseApi = async (payload) => {
  const response = await KaxiosInstance.post(`cases`, payload, {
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
    const response = await KaxiosInstance.get("cases", {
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
    return response?.data;
  } catch (error) {
    console.error("Active Cases API Error:", error);
    throw error;
  }
};

// update case id

export const updateCaseAssignApi = async (caseId, assignToId) => {
  const response = await KaxiosInstance.patch(
    `cases/assigntoupdate/${caseId}?assignToId=${assignToId}`
  );
  return response?.data;
};
// update status id

export const updateCaseAssignstatusApi = async (caseId, status) => {
  const response = await KaxiosInstance.patch(
    `cases/statusupdate/${caseId}?status=${status}`
  );
  return response?.data;
};
// update case details by case id

export const updateCaseDetailsByCaseIdApi = async (caseId, payload) => {
  const response = await KaxiosInstance.patch(`cases/${caseId}`, payload);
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
  const response = await KaxiosInstance.get(`discussion?caseId=${caseId}`);
  return response?.data;
};

// create discussion

export const createDiscussionApi = async (payload) => {
  const response = await KaxiosInstance.post(`discussion`, payload);
  return response?.data;
};

// get case history

export const getCaseHistoryApi = async (caseId) => {
  const response = await KaxiosInstance.get(`cases/casehistory/${caseId}`);
  return response?.data;
};

// get document type

export const getDocumentsTypeApi=async(relatedTo)=>{
  const response = await KaxiosInstance.get(`documentmasters?relatedTo=${relatedTo}`)
  return response?.data
}

export const uploadCaseDocumentApi = async (formData) => {
  const response = await KaxiosInstance.post("document/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response?.data;
};

// 

export const uploadimageOnServerApi = async (payload) => {
  const response = await KaxiosInstance.post(`document`,payload);
  return response?.data;
};

// get meetings 

export const getMeetingsApi=async()=>{
 const response = await KaxiosInstance.get(`meetings`);
 return response.data;
}


// create new mettings

export const createNewMeetingsApi=async(payload)=>{
 const response = await KaxiosInstance.post(`meetings`,payload);
 return response.data;
}

// update meeting

export const updateMeetingApi = async (id, payload) => {
  const response = await KaxiosInstance.patch(`Meetings/${id}`, payload);
  return response?.data;
};

// get active user by role name 

export const getActiveUserByRoleNameApi=async(roleName)=>{
  const response = await KaxiosInstance.get(`users/active?roleName=${roleName}`);
  return response.data;
} 

// add attedance 

export const addAttedanceApi=async(payload)=>{
  const response = await KaxiosInstance.post(`timesheets/addAttendance`,payload);
  return response.data;
}

// logout 

export const userLogoutApi=async(attandanceId)=>{
  const response = await KaxiosInstance.get(`timesheets/logout_work_session?attandanceId=${attandanceId}`);
  return response.data;
}


// get expansions

export const getExpensionsApi=async()=>{
  const response = await KaxiosInstance.get(`originationExpensions`);
  return response.data;
}


// create new expension 

export const createNewExpensionApi=async(payload)=>{
  const response = await KaxiosInstance.post(`originationExpensions`,payload);
  return response.data;
}


// categaory orgnazation

export const getOrgCategoryApi = async () => {
  const response = await KaxiosInstance.get(`originationExpensions/category`);
  return response.data;
};

// subcategory information

export const getOrgSubCategoryApi = async (categoryId) => {
  const response = await KaxiosInstance.get(`originationExpensions/subcategory/${categoryId}`);
  return response.data;
};

// add category

export const addCategoryApi = async (payload) => {
  const response = await KaxiosInstance.post(`originationExpensions/category`,payload);
  return response.data;
};

// add sub category

export const addSubCategoryApi = async (payload) => {
  const response = await KaxiosInstance.post(`originationExpensions/subcategory`,payload);
  return response.data;
};

// get aatendance

export const getAttendanceApi=async(fromDate,toDate)=>{
 const response = await KaxiosInstance.get(`timesheets/get_employee_attandance?fromDate=${fromDate}&toDate=${toDate}`);
 return response.data;
}


// get notifications 

export const getNotifications=async(isUnredOnly)=>{
 const response = await KaxiosInstance.get(`notifications?isUnredOnly=${isUnredOnly}`);
 return response.data;
}

// read notification

export const readNotificationsApi=async(caseId)=>{
  const response = await KaxiosInstance.post(`notifications/${caseId}`);
  return response.data;
}


// get route path
export const getRoutePathApi=async(userId)=>{
  const response = await KaxiosInstance.get(`routeMaster?userId=${userId}`)
  return response.data
}

// get data admin dashboard client details

export const getTotalClientForAdminDashboard=async()=>{
  const response = await KaxiosInstance.get(`dashboards/getclientCountwithtype`);
  return response.data;
}

// client overview

export const getClientOverviewApi=async()=>{
  const response= await KaxiosInstance.get(`dashboards/clientOverView`)
  return response.data;
}

// view all lis,his,ris client info
export const getAlldetailsAllClients=async(type)=>{
  const response = await KaxiosInstance.get(`dashboards?type=${type}`) 
  return response.data
}

// admin get employee attendance 

export const getEmployeeAttendanceApi=async(fromDate,toDate)=>{
  const response = await KaxiosInstance.get(`timesheets/get_employee_status?fromDate=${fromDate}&toDate=${toDate}`)
  return response.data
}

// get all client for admin 

export const getAllClientForAdminApi=async(userId=0,isAll=0)=>{
  const response = await KaxiosInstance.get(`account/allClient?userId=${userId}&isAll=${isAll}`);
  return response.data;
}


// get all branch master 
 export const getAllBranchMasterApi=async()=>{
  const response = await KaxiosInstance.get(`branchMasters`);
  return response.data;
}

// get locations 

export const  getAllLocationApi=async()=>{
  const response = await KaxiosInstance.get(`locations`);
  return response.data;
}

export const getFullLocationApi = async (id) => {
  // console.log("getFullLocationApi ID:", id);
  const response = await KaxiosInstance.get(`locations/${id}`);
  // console.log("Full Location Response:", response.data);
  return response.data;
};

// create new client 

export const createNewClientApi=async(payload)=>{
  const response = await KaxiosInstance.post(`account`,payload);
  return response.data;
}


// get roles 

export const getAllRolesApi=async()=>{
  const response=await KaxiosInstance.get(`roles`);
  return response.data;
}


export const getAllProfilesApi = async () => {
    const response = await KaxiosInstance.get(`profiles`);
    return response.data;
} 


// create new user 

export const createNewUserApi=async(payload)=>{
  const response=await KaxiosInstance.post(`users`,payload);
  return response.data;
}

// get projects for admin 
export const getAllProjectApi = async (accountId) => {
  const url = accountId
    ? `projects?accountId=${accountId}`
    : `projects`;

  const response = await KaxiosInstance.get(url);
  return response.data;
};


// get project document 

export const getProjectDocumentApi=async(relatedTo,recordId)=>{
  const response = await KaxiosInstance.get(`document?relatedTo=${relatedTo}&recordId=${recordId}`)
  return response.data
}

// get project purchase order details

export const getProjectPurchaseOrderApi=async(projectId,accountId)=>{
  const url = accountId
    ? `purchaseOrders?projectId=${projectId}&accountId=${accountId}`
    : `purchaseOrders?projectId=${projectId}`;
  const response = await KaxiosInstance.get(url)
  return response.data
}

// get project case

export const getCasesApi = async (
  accountId,
  closedDate,
  projectId,
  caseId,
  assignTo,
  client,
  project,
  type,
  status,
  fromDate,
  toDate
) => {
  const url = `cases?accountId=${accountId}&closedDate=${closedDate}&projectId=${projectId}&caseId=${caseId}&assignTo=${assignTo}&client=${client}&project=${project}&type=${type}&status=${status}&fromDate=${fromDate}&toDate=${toDate}`;

  const response = await KaxiosInstance.get(url);

  return response.data;
};

// case alert 

export const getCaseAlertApi=async()=>{
  const response = await KaxiosInstance.get(`caseCrticalAlert/pending`);
  return response.data;
}

// get new casemaste dashoard

export const getCaseDashobardApi=async(fromDate,toDate)=>{
  const response = await KaxiosInstance.get(`caseCrticalAlert/dashboard-summary?fromDate=${fromDate}&toDate=${toDate}`);
  return response.data
}

// get data by dashboard case

export const getDashoardCasesByTypeApi=async(caseType,fromDate,toDate)=>{
  const response = await KaxiosInstance.get(`caseCrticalAlert/dashboard-cases?caseType=${caseType}&fromDate=${fromDate}&toDate=${toDate}`);
  return response.data
}


// get route and tab 

export const getRoutesAndTabsApi=async()=>{
  const response = await KaxiosInstance.get(`routeMaster/by-user`);
  return response.data
}

// get machine integration data
export const getMachineIntegrationdataApi=async()=>{
const response = await KaxiosInstance.get(`machine`)
return response.data
}


// craete machine integration data
export const craeteMachineIntegrationdataApi=async(payload)=>{
const response = await KaxiosInstance.post(`machine`,payload)
return response.data
}


// get latest client case
export const  getLatestClientCasesApi=async()=>{
const response = await KaxiosInstance.get(`cases/latest`)
return response?.data;
}

export const getTopComplaintCategoriesApi = async (fromDate, toDate) => {
  const params = new URLSearchParams();
  if (fromDate) {
    params.append("fromDate", fromDate);
  }
  if (toDate) {
    params.append("toDate", toDate);
  }
  params.append("onlyActive", "true");
  const response = await KaxiosInstance.get(
    `cases/top-complaint-categories?${params.toString()}`
  );

  return response.data;
};

export const getComplaintsTrendApi = async (fromDate, toDate) => {
  const params = new URLSearchParams();
  if (fromDate) params.append('fromDate', fromDate);
  if (toDate) params.append('toDate', toDate);
  const query = params.toString();
  const url = query
    ? `cases/complaint-trend?${query}`
    : `cases/complaint-trend`;
  const response = await KaxiosInstance.get(url);
  return response.data;
};
  

