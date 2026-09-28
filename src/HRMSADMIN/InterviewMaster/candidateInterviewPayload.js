

const toNumberOrZero = (value) => {
  if (value === "" || value === null || value === undefined) {
    return 0;
  }

  const number = Number(value);

  return Number.isNaN(number) ? 0 : number;
};

const toNullableNumber = (value) => {
  if (value === "" || value === null || value === undefined) {
    return null;
  }

  const number = Number(value);

  return Number.isNaN(number) ? null : number;
};

const formatTime = (time) => {
  if (!time) {
    return "";
  }

  // HTML time input gives HH:mm
  // API expects HH:mm:ss
  if (time.length === 5) {
    return `${time}:00`;
  }

  return time;
};

export const buildCandidateInterviewPayload = (formData) => {
  const payload = {
    candidateInterviewId: toNumberOrZero(formData.candidateInterviewId),
    // ================= BASIC INFORMATION =================
    candidateName: formData.candidateName,
    gender: formData.gender,
    dateOfBirth: formData.dateOfBirth,
    mobileNumber: formData.mobileNumber,
    email: formData.email,
    positionAppliedFor: formData.positionAppliedFor,

    // ================= COMPANY / ORGANIZATION =================
    companyId: toNumberOrZero(formData.companyId),
    branchId: toNumberOrZero(formData.branchId),
    departmentId: toNumberOrZero(formData.departmentId),
    designationId: toNumberOrZero(formData.designationId),
    // ================= INTERVIEW DETAILS =================
    applicationDate: formData.applicationDate,
    interviewDate: formData.interviewDate,
    interviewTime: formatTime(formData.interviewTime),

    // ================= APPLICATION DETAILS =================
    sourceOfApplication: formData.sourceOfApplication,
    currentLocation: formData.currentLocation,

    expectedCTC: toNumberOrZero(formData.expectedCTC),
    currentCTC: toNumberOrZero(formData.currentCTC),
    noticePeriod: formData.noticePeriod,
    totalExperienceYears: toNumberOrZero(
      formData.totalExperienceYears
    ),

    totalExperienceMonths: toNumberOrZero(
      formData.totalExperienceMonths
    ),

    // ================= PHOTO =================

    profilePhoto: formData.profilePhoto,

    // ================= SKILLS =================

    skillNames: formData.skills.join(", "),

    // ================= RECOMMENDATION =================

    finalRecommendation: formData.finalRecommendation,

    otherRecommendation:
      formData.finalRecommendation === "Other"
        ? formData.otherRecommendation || null
        : null,

    rejectionReason:
      formData.finalRecommendation === "Not Selected"
        ? formData.rejectionReason || null
        : null,

    // ================= EDUCATION =================

   education:
  formData.education?.filter(
    (i) => i.courseDegree?.trim() || i.boardUniversity?.trim() || i.yearOfPassing
  ).length > 0
    ? formData.education
        .filter(
          (i) =>
            i.courseDegree?.trim() ||
            i.boardUniversity?.trim() ||
            i.yearOfPassing
        )
        .map((item) => ({
          courseDegree: item.courseDegree,
          boardUniversity: item.boardUniversity,
          yearOfPassing: toNumberOrZero(item.yearOfPassing),
          percentageCGPA: toNumberOrZero(item.percentageCGPA),
        }))
    : null,

    // ================= EXPERIENCE =================

  experience:
  formData.experience?.filter(
    (i) => i.organizationName?.trim() || i.designation?.trim()
  ).length > 0
    ? formData.experience
        .filter((i) => i.organizationName?.trim() || i.designation?.trim())
        .map((item) => ({
          organizationName: item.organizationName,
          designation: item.designation,
          fromDate: item.fromDate,
          toDate: item.toDate,
          totalDuration: item.totalDuration,
        }))
    : null,
    // ================= DOCUMENTS =================



  documents:
  formData.documents?.filter(
    (i) => i.documentId || i.otherDocument?.trim() || i.remarks?.trim()
  ).length > 0
    ? formData.documents
        .filter(
          (i) => i.documentId || i.otherDocument?.trim() || i.remarks?.trim()
        )
        .map((item) => ({
          documentId: item.documentId,
          isVerified: Boolean(item.isVerified),
          otherDocument: item.otherDocument || null,
          remarks: item.remarks || '',
          verifiedBy: Number(item.verifiedBy),
          verifiedDate: item.verifiedDate || null,
        }))
    : null,

    // ================= ASSESSMENTS =================

    assessments: formData.assessments.map((item) => ({
      parameterName: item.parameterName,
      rating: toNullableNumber(item.rating),
      remarks: item.remarks || "",
    })),

    // ================= CREATED BY =================

    createdBy: 1,
  };

  return payload;
};
