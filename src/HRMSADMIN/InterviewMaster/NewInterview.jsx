import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import CandidateInformation from "./CandidateInformation";
import EducationSection from "./EducationSection";
import ExperienceSection from "./ExperienceSection";
import SkillsSection from "./SkillsSection";
import DocumentsSection from "./DocumentsSection";
import AssessmentSection from "./AssessmentSection";
import RecommendationSection from "./RecommendationSection";
import InterviewHeader from "./InterviewHeader";
import { buildCandidateInterviewPayload } from "./candidateInterviewPayload";
import { getCandidatedetailsApi, getCandidateDocumentsApi, saveCandidateInterviewApi } from "../../../Api/hrms";
import { toast } from "react-toastify";
import { calculateExperienceDuration } from "../../utils/dateUtils";
import { useAuth } from "../../../hook/AuthContext";

const NewInterview = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const editCandidate = location.state?.candidate;
  const { user, refreshApp } = useAuth();
  const [otherDocument, setOtherDocument] = useState("");
  const [saving, setSaving] = useState(false);
  const [documentOptions, setDocumentOptions] = useState([]);
  const [documentLoading, setDocumentLoading] = useState(false);
  const [backId,setBackId] = useState(null)


  useEffect(()=>{
    window.scroll({
      top:0,
      behavior:'smooth'
    })
  },[])




  const initialFormState = {
  candidateInterviewId: 0,
  candidateName: "",
  gender: "",
  dateOfBirth: "",
  mobileNumber: "",
  email: "",
  positionAppliedFor: "",

  companyId: user?.CompanyId,
  branchId: user?.BranchId,
  departmentId: "",
  designationId: "",

  applicationDate: "",
  interviewDate: "",
  interviewTime: "",

  sourceOfApplication: "",
  currentLocation: "",

  expectedCTC: "",
  currentCTC: "",
  noticePeriod: "",

  totalExperienceYears: "",
  totalExperienceMonths: "",

  profilePhoto: null,

  education: [
    {
      courseDegree: "",
      boardUniversity: "",
      yearOfPassing: "",
      percentageCGPA: "",
    },
  ],

  // Experience
  experience: [
    {
      organizationName: "",
      designation: "",
      fromDate: "",
      toDate: "",
      totalDuration: "",
    },
  ],
  skills: [],
  documents: [],
  assessments: [
    {
      parameterName: "Professional Knowledge",
      rating: "",
      remarks: "",
    },
    {
      parameterName: "Communication Skills",
      rating: "",
      remarks: "",
    },
    {
      parameterName: "Practical Skills",
      rating: "",
      remarks: "",
    },
    {
      parameterName: "Attitude & Behavior",
      rating: "",
      remarks: "",
    },
    {
      parameterName: "Team Fit",
      rating: "",
      remarks: "",
    },
    {
      parameterName: "Overall Impression",
      rating: "",
      remarks: "",
    },
  ],

  panelRemark: "",

  finalRecommendation: "Selected",
  otherRecommendation: "",
  rejectionReason: "",

  signatures: {
    interviewedBy: "",
    interviewedByDate: "",
    hrRepresentative: "",
    hrRepresentativeDate: "",
    departmentHead: "",
    departmentHeadDate: "",
  },
};

  const [formData, setFormData] = useState(initialFormState);

  // Load candidate details when editing
  useEffect(() => {
    const candidateId = editCandidate?.CandidateInterviewId ?? editCandidate?.candidateInterviewId;
    setBackId(candidateId)
    if (!candidateId) return;
    const companyId = user?.CompanyId || editCandidate?.CompanyId;
    const branchId = user?.BranchId || editCandidate?.BranchId;
    getCandidatedetailsApi({
      companyId,
      branchId,
      candidateInterviewId: candidateId,
    })
      .then((response) => {
        console.log("Candidate full details response:", response);
        if (response?.status === 1 && response?.data) {
          const data = response.data;
          const cand = Array.isArray(data.candidate) ? data.candidate[0] : data.candidate || editCandidate;
          const eduList = data.education || [];
          const expList = data.experience || [];
          const docList = data.documents || [];
          const skillList = data.skills || [];
          const assList = data.assessments || [];

          setFormData({
            candidateInterviewId: cand?.CandidateInterviewId ?? cand?.candidateInterviewId ?? candidateId,
            candidateName: cand?.CandidateName ?? cand?.candidateName ?? "",
            gender: cand?.Gender ?? cand?.gender ?? "",
            dateOfBirth: cand?.DateOfBirth ? cand.DateOfBirth.split("T")[0] : cand?.dateOfBirth ? cand.dateOfBirth.split("T")[0] : "",
            mobileNumber: cand?.MobileNumber ?? cand?.mobileNumber ?? "",
            email: cand?.Email ?? cand?.email ?? "",
            positionAppliedFor: cand?.PositionAppliedFor ?? cand?.positionAppliedFor ?? "",
            companyId: cand?.CompanyId ?? cand?.companyId ?? companyId ?? 0,
            branchId: cand?.BranchId ?? cand?.branchId ?? branchId ?? 0,
            departmentId: cand?.DepartmentId ?? cand?.departmentId ?? "",
            designationId: cand?.DesignationId ?? cand?.designationId ?? "",
            applicationDate: cand?.ApplicationDate ? cand.ApplicationDate.split("T")[0] : cand?.applicationDate ? cand.applicationDate.split("T")[0] : "",
            interviewDate: cand?.InterviewDate ? cand.InterviewDate.split("T")[0] : cand?.interviewDate ? cand.interviewDate.split("T")[0] : "",
            interviewTime: cand?.InterviewTime ? cand.InterviewTime.slice(0, 5) : cand?.interviewTime ? cand.interviewTime.slice(0, 5) : "",
            sourceOfApplication: cand?.SourceOfApplication ?? cand?.sourceOfApplication ?? "",
            currentLocation: cand?.CurrentLocation ?? cand?.currentLocation ?? "",
            expectedCTC: cand?.ExpectedCTC ?? cand?.expectedCTC ?? "",
            currentCTC: cand?.CurrentCTC ?? cand?.currentCTC ?? "",
            noticePeriod: cand?.NoticePeriod ?? cand?.noticePeriod ?? "",
            totalExperienceYears: cand?.TotalExperienceYears ?? cand?.totalExperienceYears ?? "",
            totalExperienceMonths: cand?.TotalExperienceMonths ?? cand?.totalExperienceMonths ?? "",
            profilePhoto: cand?.ProfilePhoto ?? cand?.profilePhoto ?? null,

            education: eduList.length > 0
              ? eduList.map((item) => ({
                  courseDegree: item.CourseDegree ?? item.courseDegree ?? "",
                  boardUniversity: item.BoardUniversity ?? item.boardUniversity ?? "",
                  yearOfPassing: item.YearOfPassing ?? item.yearOfPassing ?? "",
                  percentageCGPA: item.PercentageCGPA ?? item.percentageCGPA ?? "",
                }))
              : initialFormState.education,

            experience: expList.length > 0
              ? expList.map((item) => ({
                  organizationName: item.OrganizationName ?? item.organizationName ?? "",
                  designation: item.Designation ?? item.designation ?? "",
                  fromDate: item.FromDate ? item.FromDate.split("T")[0] : item.fromDate ? item.fromDate.split("T")[0] : "",
                  toDate: item.ToDate ? item.ToDate.split("T")[0] : item.toDate ? item.toDate.split("T")[0] : "",
                  totalDuration: item.TotalDuration ?? item.totalDuration ?? "",
                }))
              : initialFormState.experience,

            skills: skillList.length > 0
              ? skillList.map((s) => (typeof s === "string" ? s : s.SkillName || s.skillName || ""))
              : cand?.SkillNames
              ? cand.SkillNames.split(",").map((s) => s.trim())
              : [],

            documents: docList.length > 0
              ? docList.map((item) => ({
                  documentId: item.DocumentId ?? item.documentId ?? "",
                  isVerified: Boolean(item.IsVerified ?? item.isVerified),
                  otherDocument: item.OtherDocument ?? item.otherDocument ?? "",
                  remarks: item.Remarks ?? item.remarks ?? "",
                  verifiedBy: item.VerifiedBy ?? item.verifiedBy ?? "",
                  verifiedDate: item.VerifiedDate ? item.VerifiedDate.split("T")[0] : item.verifiedDate ? item.verifiedDate.split("T")[0] : "",
                }))
              : [],

            assessments: assList.length > 0
              ? assList.map((item) => ({
                  parameterName: item.ParameterName ?? item.parameterName ?? "",
                  rating: item.Rating ?? item.rating ?? "",
                  remarks: item.Remarks ?? item.remarks ?? "",
                }))
              : initialFormState.assessments,

            panelRemark: cand?.PanelRemark ?? cand?.panelRemark ?? cand?.InterviewPanelRemark ?? "",
            finalRecommendation: cand?.FinalRecommendation ?? cand?.finalRecommendation ?? "Selected",
            otherRecommendation: cand?.OtherRecommendation ?? cand?.otherRecommendation ?? "",
            rejectionReason: cand?.RejectionReason ?? cand?.rejectionReason ?? "",
            signatures: initialFormState.signatures,
          });
        }
      })
      .catch((error) => {
        console.error("Error fetching candidate details:", error);
      });
  }, [editCandidate, user]);

  // ================= HANDLE INPUT CHANGE =================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ================= EDUCATION =================

  const handleEducationChange = (index, e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const updatedEducation = [...prev.education];

      updatedEducation[index] = {
        ...updatedEducation[index],
        [name]: value,
      };

      return {
        ...prev,
        education: updatedEducation,
      };
    });
  };

  const addEducation = () => {
    setFormData((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          courseDegree: "",
          boardUniversity: "",
          yearOfPassing: "",
          percentageCGPA: "",
        },
      ],
    }));
  };

  const removeEducation = (index) => {
    setFormData((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index),
    }));
  };

  // ================= EXPERIENCE =================

  const handleExperienceChange = (index, e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const updatedExperience = [...prev.experience];

      const currentItem = {
        ...updatedExperience[index],
        [name]: value,
      };

      if (name === "fromDate" || name === "toDate") {
        const fromDate = name === "fromDate" ? value : currentItem.fromDate;
        const toDate = name === "toDate" ? value : currentItem.toDate;

        if (fromDate && toDate) {
          currentItem.totalDuration = calculateExperienceDuration(fromDate, toDate);
        }
      }

      updatedExperience[index] = currentItem;

      return {
        ...prev,
        experience: updatedExperience,
      };
    });
  };

  // ================= SKILLS =================

  const handleSkillChange = (skillName) => {
    setFormData((prev) => {
      const alreadySelected = prev.skills.includes(skillName);

      if (alreadySelected) {
        return {
          ...prev,
          skills: prev.skills.filter((skill) => skill !== skillName),
        };
      }

      return {
        ...prev,
        skills: [...prev.skills, skillName],
      };
    });
  };

  // ================= DOCUMENTS =================
  const handleDocumentChange = (document, checked) => {
    setFormData((prev) => {
      if (checked) {
        const alreadyExists = prev.documents.some(
          (item) => item.documentId === document.DocumentId,
        );

        if (alreadyExists) {
          return prev;
        }

        return {
          ...prev,

          documents: [
            ...prev.documents,

            {
              documentId: document.DocumentId,
              isVerified: true,
              otherDocument: null,
              remarks: "",
              verifiedBy: 1,
              verifiedDate: null,
            },
          ],
        };
      }

      return {
        ...prev,

        documents: prev.documents.filter(
          (item) => item.documentId !== document.DocumentId,
        ),
      };
    });
  };
  // ================= ASSESSMENT =================

  const handleAssessmentChange = (index, field, value) => {
    setFormData((prev) => {
      const updatedAssessments = [...prev.assessments];

      updatedAssessments[index] = {
        ...updatedAssessments[index],
        [field]: value,
      };

      return {
        ...prev,
        assessments: updatedAssessments,
      };
    });
  };

  const handleRecommendationChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      finalRecommendation: value,
      otherRecommendation: value === "Other" ? prev.otherRecommendation : "",
    }));
  };

  const handleOtherRecommendationChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      otherRecommendation: e.target.value,
    }));
  };

  const handleSignatureChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      signatures: {
        ...prev.signatures,
        [field]: value,
      },
    }));
  };

  const addExperience = () => {
    setFormData((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        {
          organizationName: "",
          designation: "",
          fromDate: "",
          toDate: "",
          totalDuration: "",
        },
      ],
    }));
  };

  const removeExperience = (index) => {
    setFormData((prev) => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index),
    }));
  };

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        setDocumentLoading(true);
        const response = await getCandidateDocumentsApi();
        console.log("DOCUMENT API RESPONSE:", response);

        if (response?.status === 1) {
          setDocumentOptions(response.data || []);
        }
      } catch (error) {
        console.error("DOCUMENT API ERROR:", error);
      } finally {
        setDocumentLoading(false);
      }
    };

    fetchDocuments();
  }, []);


// const handleSave = () => {
//   console.log("Save button clicked");
// };



  const isEditMode = Boolean(formData.candidateInterviewId || editCandidate);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = buildCandidateInterviewPayload(formData);

      console.log("API PAYLOAD:", payload);
      const response = await saveCandidateInterviewApi(payload);
      console.log("API RESPONSE:", response);

      if (
        response?.Status === 1 ||
        response?.status === 1 ||
        response?.statusCode === 200 ||
        response?.Message?.toLowerCase().includes("success") ||
        response?.message?.toLowerCase().includes("success")
      ) {
        toast.success(
          response?.Message ||
            response?.message ||
            (isEditMode ? "Candidate updated successfully." : "Interview aligned successfully.")
        );
        refreshApp();
        if (isEditMode) {
          navigate("/interview");
        } else {
          setFormData(initialFormState);
          setOtherDocument("");
        }
      } else {
        toast.error(response?.Message || response?.message || "Failed to save/update candidate.");
      }
    } catch (error) {
      console.error("API ERROR:", error);
      toast.error(
        error?.response?.data?.message ||
          error?.response?.data?.Message ||
          "Something went wrong while saving/updating interview."
      );
    } finally {
      setSaving(false);
    }
  };

  // Listen for Keyboard Back (Escape or Backspace outside inputs) navigation
  useEffect(() => {
    if (!backId) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        navigate(-1);
        return;
      }

      if (e.key === "Backspace") {
        const target = e.target;
        const isInputElement =
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable;

        if (!isInputElement) {
          e.preventDefault();
          navigate(-1);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [backId, navigate]);

  return (
    
    <div className="min-h-screen ">
      <div className="mx-auto max-w-[1500px]">
        {/* Top Header Bar with Back Button */}
       { backId &&<button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
            title="Go Back (Press Esc)"
          >
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>}

        {/* Candidate Information */}
        <form onSubmit={handleSubmit}>
          <CandidateInformation
            formData={formData}
            handleChange={handleChange}
          />
          <div className="mt-3 grid grid-cols-1 items-stretch gap-3 xl:grid-cols-2">
            <EducationSection
              education={formData.education}
              handleEducationChange={handleEducationChange}
              addEducation={addEducation}
              removeEducation={removeEducation}
            />
            <ExperienceSection
              experience={formData.experience}
              handleExperienceChange={handleExperienceChange}
              addExperience={addExperience}
              removeExperience={removeExperience}
            />
          </div>
          <div className="mt-3 grid grid-cols-1 items-stretch gap-3 xl:grid-cols-2">
            {/* Skills */}
            <SkillsSection
              skills={formData.skills}
              handleSkillChange={handleSkillChange}
            />

            {/* Documents */}
            <DocumentsSection
              documents={formData.documents}
              documentOptions={documentOptions}
              handleDocumentChange={handleDocumentChange}
              documentLoading={documentLoading}
            />
          </div>

          <AssessmentSection
            assessments={formData.assessments}
            handleAssessmentChange={handleAssessmentChange}
          />

          <div className="mt-3 grid grid-cols-1 items-stretch gap-3 lg:grid-cols-1">
            {/* Section 7 */}
            {/* <InterviewPanelRemark
              value={formData.panelRemark}
              onChange={handleChange}
            /> */}

            {/* Section 8 */}
            <RecommendationSection
              finalRecommendation={formData.finalRecommendation}
              otherRecommendation={formData.otherRecommendation}
              onRecommendationChange={handleRecommendationChange}
              onOtherRecommendationChange={handleOtherRecommendationChange}
            />
            
            <div className="flex flex-row justify-end  ">
              <InterviewHeader saving={saving} isEdit={isEditMode} />
            </div>
        


            {/* Section 9 */}
            {/* <SignatureSection
              signatures={formData.signatures}
              handleSignatureChange={handleSignatureChange}
            /> */}
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewInterview;
