import { useState, useEffect } from "react";
import CandidateInformation from "./CandidateInformation";
import EducationSection from "./EducationSection";
import ExperienceSection from "./ExperienceSection";
import SkillsSection from "./SkillsSection";
import DocumentsSection from "./DocumentsSection";
import AssessmentSection from "./AssessmentSection";
import RecommendationSection from "./RecommendationSection";
import InterviewHeader from "./InterviewHeader";
import { buildCandidateInterviewPayload } from "./candidateInterviewPayload";
import { getCandidateDocumentsApi, saveCandidateInterviewApi } from "../../../Api/hrms";
import { toast } from "react-toastify";
import { calculateExperienceDuration } from "../../utils/dateUtils";

const initialFormState = {
  candidateName: "",
  gender: "",
  dateOfBirth: "",
  mobileNumber: "",
  email: "",
  positionAppliedFor: "",

  companyId: 1,
  branchId: 1,
  departmentId: 5,
  designationId: 14,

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

  // NEW
  skills: [],

  // NEW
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

const NewInterview = () => {
  // ================= FORM DATA =================

  const [formData, setFormData] = useState(initialFormState);

  const [otherDocument, setOtherDocument] = useState("");
  const [saving, setSaving] = useState(false);
  const [documentOptions, setDocumentOptions] = useState([]);
  const [documentLoading, setDocumentLoading] = useState(false);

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



  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = buildCandidateInterviewPayload(formData);
      
      console.log("API PAYLOAD:", payload);
      const response = await saveCandidateInterviewApi(payload);
      console.log("API RESPONSE:", response);
      if (response?.Status === 1) {
        toast.success(response?.Message || "Interview alligned successfully.");
        setFormData(initialFormState);
        setOtherDocument("");
      } else {
        toast.error(response?.Message || "Failed to allign");
      }
    } catch (error) {
      console.error("API ERROR:", error);

      alert(
        error?.response?.data?.message ||
          "Something went wrong while saving interview.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen  ">
      <div className="mx-auto max-w-[1500px] ">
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
              <InterviewHeader  onSave={handleSubmit} />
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
