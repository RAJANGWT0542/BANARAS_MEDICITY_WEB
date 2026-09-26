import InterviewMasterHeader from "./InterviewMasterHeader";
import InterviewSummaryCards from "./InterviewSummaryCards";
// import InterviewMasterTabs from "../components/InterviewMasterTabs";
import InterviewFilters from "./InterviewFilters";
import InterviewTable from "./InterviewTable";
import QuickAddEditInterview from "./QuickAddEditInterview";
import { useEffect,useState} from "react";
import { getInterviewCandidateApi } from "../../../../Api/hrms";
import { useAuth } from "../../../../hook/AuthContext";

const InterviewMaster = () => {
  const [candidates, setCandidates] = useState([]);
  const {user} = useAuth()
  const companyId = user?.CompanyId
  const branchId = user?.BranchId

  const fetchInterviewCandidate = async () => {
    try {
      const response = await getInterviewCandidateApi(companyId, branchId);

      console.log("API RESPONSE:", response);
      console.log("ALL CANDIDATES:", response?.data?.candidate);

      setCandidates(response?.data?.candidate || []);
    } catch (error) {
      console.error("API ERROR:", error);
    }
  };

  useEffect(() => {
    fetchInterviewCandidate();
  }, [companyId, branchId]);


  console.log(
  "DEPARTMENT DATA:",
  candidates.map((candidate) => ({
    id: candidate.DepartmentId,
    name: candidate.DepartmentName,
  }))
);

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-[1500px]">
        {/* <InterviewMasterHeader /> */}
        <InterviewSummaryCards candidates={candidates}/>
        {/* <InterviewMasterTabs /> */}
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1fr)_320px]">
          {/* Left Side */}
          <div>
            {/* <InterviewFilters candidates={candidates} /> */}

           <InterviewTable candidates={candidates} onRefresh={fetchInterviewCandidate} />
          </div>

          {/* Right Side */}
          <QuickAddEditInterview />
        </div>
      </div>
    </div>
  );
};

export default InterviewMaster;
