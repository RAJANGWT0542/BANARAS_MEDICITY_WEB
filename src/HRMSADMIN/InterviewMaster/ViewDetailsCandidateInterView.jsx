import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../hook/AuthContext';
import { getCandidatedetailsApi } from '../../../Api/hrms';

const TABS = [
  { key: 'candidate', label: 'Candidate' },
  { key: 'experience', label: 'Experience' },
  { key: 'education', label: 'Education' },
  { key: 'skills', label: 'Skills' },
  { key: 'documents', label: 'Documents' },
  { key: 'assessments', label: 'Assessments' },
];

function ViewDetailsCandidateInterView({ candidate }) {
  const { user } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;
  const candidateId = candidate?.CandidateInterviewId;

  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('candidate');

  useEffect(() => {
    if (candidateId) fetchCandidateDetails();
  }, [candidateId]);

  const fetchCandidateDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getCandidatedetailsApi({
        companyId,
        branchId,
        candidateInterviewId: candidateId,
      });

      console.log('candidate details:', response);

      if (response?.status === 1 && response?.data) {
        setDetails(response.data);
      } else {
        setDetails(null);
      }
    } catch (err) {
      console.log('fetchCandidateDetails error:', err);
      setError('Failed to load candidate details');
    } finally {
      setLoading(false);
    }
  };

  // ---------- UI states ----------
  if (loading) {
    return (
      <div className="flex justify-center items-center py-16">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#042e41]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center text-red-600 font-medium">{error}</div>
    );
  }

  if (!details) {
    return (
      <div className="p-6 text-center text-slate-500">No candidate details found</div>
    );
  }

  const candidateInfo = details?.candidate?.[0] ?? {};
  const experience = details?.experience ?? [];
  const education = details?.education ?? [];
  const skills = details?.skills ?? [];
  const documents = details?.documents ?? [];
  const assessments = details?.assessments ?? [];

  return (
    <div className=" overflow-hidden">
      {/* Header */}
      <div className=" border-b border-slate-200 bg-slate-50">
        <h2 className="text-lg font-bold text-slate-900 capitalize">
          {candidateInfo?.CandidateName ?? 'Candidate Details'}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          {candidateInfo?.Gender} • {candidateInfo?.MobileNumber} •{' '}
          {formatDate(candidateInfo?.DateOfBirth)}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto border-b border-slate-200 bg-white">
        {TABS.map((tab) => {
          const count = getTabCount(tab.key, details);
          const isActive = activeTab === tab.key;

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-3 pointer text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                isActive
                  ? 'border-[#042e41] text-[#042e41]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
              {count > 0 && (
                <span
                  className={`ml-2 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    isActive
                      ? 'bg-[#042e41] text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <div className="p-5">
        {activeTab === 'candidate' && <CandidateTab data={candidateInfo} />}
        {activeTab === 'experience' && <ExperienceTab data={experience} />}
        {activeTab === 'education' && <EducationTab data={education} />}
        {activeTab === 'skills' && <SkillsTab data={skills} />}
        {activeTab === 'documents' && <DocumentsTab data={documents} />}
        {activeTab === 'assessments' && <AssessmentsTab data={assessments} />}
      </div>
    </div>
  );
}

export default ViewDetailsCandidateInterView;

/* =====================================================
   TAB CONTENT COMPONENTS
===================================================== */

const CandidateTab = ({ data }) => {
  if (!data || Object.keys(data).length === 0) return <EmptyState label="candidate" />;

  const rows = [
    ['Candidate Name', data?.CandidateName],
    ['Gender', data?.Gender],
    ['Date of Birth', formatDate(data?.DateOfBirth)],
    ['Mobile Number', data?.MobileNumber],
    ['Email', data?.Email],
    ['Marital Status', data?.MaritalStatus],
    ['Blood Group', data?.BloodGroup],
    ['Address', data?.Address],
    ['City', data?.City],
    ['State', data?.State],
    ['Pincode', data?.Pincode],
  ].filter(([, v]) => v !== null && v !== undefined && v !== '');

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
      {rows.map(([label, value]) => (
        <InfoRow key={label} label={label} value={value} />
      ))}
    </div>
  );
};

const ExperienceTab = ({ data }) => {
  if (!data?.length) return <EmptyState label="experience" />;

  return (
    <div className="space-y-3">
      {data.map((item, idx) => (
        <div
          key={item?.CandidateExperienceId ?? idx}
          className="border border-slate-200 rounded-lg p-4 hover:border-[#042e41] transition-colors"
        >
          <div className="flex justify-between items-start">
            <div>
              <h4 className="font-semibold text-slate-900">
                {item?.Designation ?? '-'}
              </h4>
              <p className="text-sm text-slate-600">{item?.OrganizationName ?? '-'}</p>
            </div>
            <span className="text-xs px-2 py-1 bg-slate-100 rounded-md text-slate-600">
              {formatDate(item?.FromDate)} — {formatDate(item?.ToDate) || 'Present'}
            </span>
          </div>
          {item?.TotalDuration && (
            <p className="text-xs text-slate-500 mt-2">
              Duration: {item.TotalDuration}
            </p>
          )}
        </div>
      ))}
    </div>
  );
};

const EducationTab = ({ data }) => {
  if (!data?.length) return <EmptyState label="education" />;

  return (
    <div className="space-y-3">
      {data.map((item, idx) => (
        <div
          key={item?.CandidateEducationId ?? idx}
          className="border border-slate-200 rounded-lg p-4 hover:border-[#042e41] transition-colors"
        >
          <div className="flex justify-between items-start">
            <div>
              <h4 className="font-semibold text-slate-900">
                {item?.CourseDegree ?? '-'}
              </h4>
              <p className="text-sm text-slate-600">{item?.BoardUniversity ?? '-'}</p>
            </div>
            <div className="text-right">
              <span className="text-xs px-2 py-1 bg-slate-100 rounded-md text-slate-600">
                {item?.YearOfPassing ?? '-'}
              </span>
              {item?.PercentageCGPA && (
                <p className="text-xs text-slate-500 mt-1">
                  {item.PercentageCGPA}%
                </p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const SkillsTab = ({ data }) => {
  if (!data?.length) return <EmptyState label="skills" />;

  return (
    <div className="flex flex-wrap gap-2">
      {data.map((item, idx) => (
        <span
          key={item?.SkillId ?? idx}
          className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-full text-sm font-medium"
        >
          {item?.SkillName ?? item?.Name ?? '-'}
        </span>
      ))}
    </div>
  );
};

const DocumentsTab = ({ data }) => {
  if (!data?.length) return <EmptyState label="documents" />;

  return (
    <div className="space-y-2">
      {data.map((item, idx) => (
        <div
          key={item?.DocumentId ?? idx}
          className="flex items-center justify-between border border-slate-200 rounded-lg p-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-slate-100 flex items-center justify-center text-slate-500">
              📄
            </div>
            <div>
              <p className="text-sm font-medium text-slate-800">
                {item?.DocumentName ?? item?.OtherDocument ?? 'Document'}
              </p>
              <p className="text-xs text-slate-500">{item?.Remarks || '—'}</p>
            </div>
          </div>

          <span
            className={`text-[11px] px-2 py-1 rounded-full font-semibold ${
              item?.IsVerified
                ? 'bg-green-100 text-green-700'
                : 'bg-amber-100 text-amber-700'
            }`}
          >
            {item?.IsVerified ? 'Verified' : 'Pending'}
          </span>
        </div>
      ))}
    </div>
  );
};

const AssessmentsTab = ({ data }) => {
  if (!data?.length) return <EmptyState label="assessments" />;

  return (
    <div className="space-y-3">
      {data.map((item, idx) => {
        const rating = item?.Rating ?? 0;

        return (
          <div
            key={item?.AssessmentId ?? idx}
            className="border border-slate-200 rounded-lg p-4"
          >
            <div className="flex justify-between items-center mb-2">
              <h4 className="font-semibold text-slate-900 text-sm">
                {item?.ParameterName ?? '-'}
              </h4>
              <span className="text-xs text-slate-500 font-medium">
                {rating ? `${rating} / 5` : 'Not rated'}
              </span>
            </div>

            {/* Star rating */}
            <div className="flex gap-1 mb-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={`text-lg ${
                    star <= rating ? 'text-amber-400' : 'text-slate-300'
                  }`}
                >
                  ★
                </span>
              ))}
            </div>

            {item?.Remarks && (
              <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded-md">
                {item.Remarks}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
};

/* =====================================================
   SHARED HELPERS
===================================================== */

const InfoRow = ({ label, value }) => (
  <div className="flex flex-col py-1 border-b border-slate-100">
    <span className="text-xs text-slate-500 font-medium">{label}</span>
    <span className="text-sm text-slate-800 mt-0.5">{value ?? '-'}</span>
  </div>
);

const EmptyState = ({ label }) => (
  <div className="text-center py-10 text-slate-400 text-sm">
    No {label} added yet
  </div>
);

const formatDate = (value) => {
  if (!value) return '';
  try {
    const d = new Date(value);
    if (isNaN(d)) return value;
    return d.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return value;
  }
};

const getTabCount = (key, details) => {
  const map = {
    experience: details?.experience?.length ?? 0,
    education: details?.education?.length ?? 0,
    skills: details?.skills?.length ?? 0,
    documents: details?.documents?.length ?? 0,
    assessments: details?.assessments?.length ?? 0,
    candidate: 0, // don't show count on candidate
  };
  return map[key] ?? 0;
};