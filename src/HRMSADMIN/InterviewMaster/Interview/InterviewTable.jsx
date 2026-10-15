import { Eye, Pencil, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Modal from "../../../components/Modal";
import UpdateINterViewStatus from "./UpdateINterViewStatus";
import ConvertCandidateModal from "./ConvertCandidateModal";
import { candidateDeactiveApi, updateInterViewStatusApi } from "../../../../Api/hrms";
import { useAuth } from "../../../../hook/AuthContext";
import Swal from 'sweetalert2';
import ViewDetailsCandidateInterView from "../ViewDetailsCandidateInterView";


const InterviewTable = ({ candidates, onRefresh }) => {
  const navigate = useNavigate();
  const { user,refreshApp } = useAuth();
  const [interviewStatusModal, setInterViewStatusModal] = useState(false);
  const [convertModalOpen, setConvertModalOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [candidateForConvert, setCandidateForConvert] = useState(null);
  const [activeDropdown, setActiveDropdown] = useState(null); // { type: 'stage'|'status'|'recommendation', candidateId: number }
  const [viewCandidateDetails,setViewCandidateDetails]=useState(false)


  useEffect(() => {
    const handleDocumentClick = () => {
      setActiveDropdown(null);
    };
    document.addEventListener("click", handleDocumentClick);
    return () => {
      document.removeEventListener("click", handleDocumentClick);
    };
  }, []);

  const formatInterviewDate = (date) => {
    if (!date) return "-";
    const [year, month, day] = date.split("T")[0].split("-");
    return `${day}-${month}-${year}`;
  };

  const toggleDropdown = (type, candidateId, e) => {
    e.stopPropagation();
    if (
      activeDropdown &&
      activeDropdown.type === type &&
      activeDropdown.candidateId === candidateId
    ) {
      setActiveDropdown(null);
    } else {
      setActiveDropdown({ type, candidateId });
    }
  };

  const handleQuickUpdate = async (candidate, updatedFields) => {
    const nextFinalRec =
      updatedFields.finalRecommendation !== undefined
        ? updatedFields.finalRecommendation
        : candidate.FinalRecommendation || "";

    const isOther = nextFinalRec === "Other";
    const isRejected = nextFinalRec === "Rejected";

    const payload = {
      candidateInterviewId: candidate.CandidateInterviewId,
      currentStage:
        updatedFields.currentStage !== undefined
          ? updatedFields.currentStage
          : candidate.CurrentStage || "HR Round",
      interviewStatus:
        updatedFields.interviewStatus !== undefined
          ? updatedFields.interviewStatus
          : candidate.InterviewStatus || "Pending",
      finalRecommendation: nextFinalRec,
      otherRecommendation: isOther
        ? updatedFields.otherRecommendation ?? candidate.OtherRecommendation ?? ""
        : "",
      rejectionReason: isRejected
        ? updatedFields.rejectionReason ?? candidate.RejectionReason ?? ""
        : "",
      interviewPanelRemark:
        updatedFields.interviewPanelRemark ??
        candidate.InterviewPanelRemark ??
        candidate.PanelRemark ??
        "",
      modifiedBy: Number(user?.UserId) || 0,
    };

    try {
      const res = await updateInterViewStatusApi(payload);
      if (
        res?.Status === 1 ||
        res?.status === 1 ||
        res?.success ||
        res?.isSuccess ||
        res?.Message?.toLowerCase().includes("success")
      ) {
        toast.success(
          res?.Message || res?.message || "Status updated successfully."
        );
        if (onRefresh) onRefresh();
      } else {
        toast.error(res?.Message || res?.message || "Failed to update status.");
      }
    } catch (err) {
      console.error("Error updating status:", err);
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.Message ||
          "Something went wrong while updating status."
      );
    }
  };

  const handleSelectStage = async (candidate, stage) => {
    setActiveDropdown(null);
    await handleQuickUpdate(candidate, { currentStage: stage });
  };

  const handleSelectStatus = async (candidate, status) => {
    setActiveDropdown(null);
    await handleQuickUpdate(candidate, { interviewStatus: status });
  };

  const handleSelectRecommendation = async (candidate, recommendation) => {
    setActiveDropdown(null);
    if (recommendation === "Rejected") {
      setSelectedCandidate({
        ...candidate,
        FinalRecommendation: "Rejected",
      });
      setInterViewStatusModal(true);
    } else if (recommendation === "Selected") {
      setCandidateForConvert(candidate);
      setConvertModalOpen(true);
    } else {
      await handleQuickUpdate(candidate, { finalRecommendation: recommendation });
    }
  };

  const handleOpenStatusModal = (candidate) => {
    setSelectedCandidate(candidate);
    setInterViewStatusModal(true);
  };

  const handleView = (candidate) => {
    setSelectedCandidate(candidate)
    setViewCandidateDetails(true)
    
  };

  const handleEdit = (candidate) => {
    console.log("edit candidate 1 :",candidate)
    navigate("/interview-master", { state: { candidate } });
  };

 const handleDelete = async (candidate) => {
  const result = await Swal.fire({
    title: 'Are you sure?',
    text: `You want to delete this candidate? This action cannot be undone.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Yes, delete it!',
    cancelButtonText: 'Cancel',
    reverseButtons: true,
  });

  // ❌ User cancelled
  if (!result.isConfirmed) return;

  try {
    const res = await candidateDeactiveApi(
      candidate.CandidateInterviewId,
      Number(user?.UserId) || 0
    );
    console.log('candidate delete:', res);

    if (res?.status === 1) {
      toast.success(res?.message);

      // Optional: success popup
      Swal.fire({
        title: 'Deleted!',
        text: res?.message || 'Candidate deleted successfully.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
      });

      refreshApp();
    } else {
      toast.error(res?.message);
    }
  } catch (error) {
    console.log('delete error', error);
    toast.error('Something went wrong');
    Swal.fire({
      title: 'Error!',
      text: 'Failed to delete candidate.',
      icon: 'error',
    });
  }
};

  const stageColors = {
    "HR Round": "bg-blue-100 text-blue-800 border-blue-300",
    "Coding / Technical Round": "bg-purple-100 text-purple-800 border-purple-300",
    "Salary Discussion": "bg-amber-100 text-amber-800 border-amber-300",
    "Final Decision": "bg-green-100 text-green-800 border-green-300",
  };

  if (candidates.length === 0) {
    return (
      <div className="text-center min-h-[70vh] flex justify-center items-center  text-sm text-slate-500 py-4">
        <div className="flex flex-col items-center gap-2">
          <Trash2 className="w-10 h-10" />
          <span> No candidates found.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg bg-white shadow-sm ">
      <div className="overflow-x-auto ">
        <table className="w-full min-w-[950px] border-collapse text-sm">
          {/* Table Header */}
          <thead>
            <tr className="bg-slate-100 text-left text-xs text-slate-700">
              <th className="border border-slate-200 px-3 py-3">S.No.</th>
              <th className="border border-slate-200 px-3 py-3 whitespace-nowrap">
                Candidate Name
              </th>
              <th className="border border-slate-200 px-3 py-3 whitespace-nowrap">
                Applied For
              </th>
              <th className="border border-slate-200 px-3 py-3">Department</th>
              <th className="border border-slate-200 px-3 py-3 whitespace-nowrap">
                Interview Date
              </th>
              <th className="border border-slate-200 px-3 py-3 whitespace-nowrap">
                Current Stage
              </th>
              <th className="border border-slate-200 px-3 py-3 whitespace-nowrap">
                Interview Status
              </th>
              <th className="border border-slate-200 px-3 py-3 whitespace-nowrap">
                Other Recommendation
              </th>
              <th className="border border-slate-200 px-3 py-3 whitespace-nowrap">
                Rejection Reason
              </th>
              <th className="border border-slate-200 px-3 py-3 whitespace-nowrap">
                F Recommendation
              </th>
              <th className="border border-slate-200 px-3 py-3 text-center">
                Action
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody>
            {candidates.map((candidate, index) => (
              <tr
                key={candidate.CandidateInterviewId}
                className="hover:bg-slate-50"
              >
                {/* S.No. */}
                <td className="border border-slate-200 px-3 py-2">
                  {index + 1}
                </td>

                {/* Candidate Name */}
                <td className="border border-slate-200 px-3 py-2 font-medium">
                  {candidate.CandidateName}
                </td>

                {/* Applied For */}
                <td className="border border-slate-200 px-3 py-2 whitespace-nowrap">
                  {candidate.PositionAppliedFor}
                </td>

                {/* Department */}
                <td className="border border-slate-200 px-3 py-2 whitespace-nowrap">
                  {candidate.DepartmentName}
                </td>

                {/* Interview Date */}
                <td className="border border-slate-200 px-3 py-2 whitespace-nowrap">
                  {formatInterviewDate(candidate.InterviewDate)}
                </td>

                {/* Current Stage */}
                <td className="border border-slate-200 px-3 py-2 relative">
                  <span
                    onClick={(e) =>
                      toggleDropdown("stage", candidate.CandidateInterviewId, e)
                    }
                    className={`cursor-pointer inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[10px] font-medium hover:opacity-80 transition-opacity ${
                      stageColors[candidate.CurrentStage] ||
                      "bg-slate-100 text-slate-700 border-slate-300"
                    }`}
                  >
                    {candidate.CurrentStage || "-"}
                  </span>

                  {activeDropdown?.type === "stage" &&
                    activeDropdown?.candidateId === candidate.CandidateInterviewId && (
                      <div className="absolute left-0 mt-1 w-44 rounded-md bg-white shadow-lg ring-1 ring-black/10 z-30 py-1">
                        {[
                          "HR Round",
                          "Coding / Technical Round",
                          "Salary Discussion",
                          "Final Decision",
                        ].map((stage) => (
                          <button
                            key={stage}
                            type="button"
                            onClick={() => handleSelectStage(candidate, stage)}
                            className={`w-full text-left px-3 py-1.5 text-xs hover:bg-slate-100 ${
                              candidate.CurrentStage === stage
                                ? "bg-slate-100 font-semibold text-blue-600"
                                : "text-slate-700"
                            }`}
                          >
                            {stage}
                          </button>
                        ))}
                      </div>
                    )}
                </td>

                {/* Interview Status */}
                <td className="border border-slate-200 px-3 py-2 relative">
                  <span
                    onClick={(e) =>
                      toggleDropdown("status", candidate.CandidateInterviewId, e)
                    }
                    className={`cursor-pointer px-2 py-1 rounded-full text-[10px] font-medium ${
                      candidate.InterviewStatus === "Pending"
                        ? "bg-amber-500/20 text-amber-600"
                        : "bg-green-500/20 text-green-700"
                    } text-slate-700 hover:text-blue-600 hover:underline`}
                  >
                    {candidate.InterviewStatus || "-"}
                  </span>

                  {activeDropdown?.type === "status" &&
                    activeDropdown?.candidateId === candidate.CandidateInterviewId && (
                      <div className="absolute left-0 mt-1 w-32 rounded-md bg-white shadow-lg ring-1 ring-black/10 z-30 py-1">
                        {["Pending", "Completed"].map((status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => handleSelectStatus(candidate, status)}
                            className={`w-full text-left px-3 py-1.5 text-xs hover:bg-slate-100 ${
                              candidate.InterviewStatus === status
                                ? "bg-slate-100 font-semibold text-blue-600"
                                : "text-slate-700"
                            }`}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    )}
                </td>

                {/* Other Recommendation */}
                <td className="border border-slate-200 px-3 py-2">
                  {candidate.OtherRecommendation || ""}
                </td>

                {/* Rejection Reason */}
                <td className="border border-slate-200 px-3 py-2">
                  {candidate.RejectionReason || "-"}
                </td>

                {/* Final Recommendation */}
                <td className="border border-slate-200 px-3 py-2 relative">
                  <span
                    onClick={(e) =>
                      toggleDropdown(
                        "recommendation",
                        candidate.CandidateInterviewId,
                        e
                      )
                    }
                    className={`cursor-pointer rounded-full text-[10px] px-3 py-1 font-medium ${candidate.FinalRecommendation === "Selected" && "text-green-600 bg-green-600/20" || candidate.FinalRecommendation === "Rejected" && "text-red-600 bg-red-600/20" || candidate.FinalRecommendation === "Waitlisted" && "text-yellow-600 bg-yellow-600/20" || candidate.FinalRecommendation === "Scheduled" && "text-violet-600 bg-violet-600/20" } hover:bg-blue-200 transition-colors inline-block`}
                  >
                    {candidate.FinalRecommendation || "-"}
                  </span>

                  {activeDropdown?.type === "recommendation" &&
                    activeDropdown?.candidateId === candidate.CandidateInterviewId && (
                      <div className="absolute right-0 mt-1 w-36 rounded-md bg-white shadow-lg ring-1 ring-black/10 z-30 py-1">
                        {["Selected", "Rejected", "Waitlisted", "Scheduled"].map(
                          (rec) => (
                            <button
                              key={rec}
                              type="button"
                              onClick={() =>
                                handleSelectRecommendation(candidate, rec)
                              }
                              className={`w-full text-left px-3 py-1.5 text-xs hover:bg-slate-100 ${
                                candidate.FinalRecommendation === rec
                                  ? "bg-slate-100 font-semibold text-blue-600"
                                  : "text-slate-700"
                              }`}
                            >
                              {rec}
                            </button>
                          )
                        )}
                      </div>
                    )}
                </td>

                {/* Action */}
                <td className="border border-slate-200 px-3 py-2">
                  <div className="flex items-center justify-center gap-5">
                    <button
                      type="button"
                      onClick={() => handleView(candidate)}
                      className="addButton p-2"
                      title="View Details"
                    >
                      <Eye size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEdit(candidate)}
                      className="addButton pointer p-2"
                      title="Edit / Update Status"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(candidate)}
                      className="bg-red-500 pointer p-2 rounded-lg text-white "
                      title="Delete Candidate"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={interviewStatusModal}
        onClose={() => {
          setInterViewStatusModal(false);
          setSelectedCandidate(null);
        }}
        title="Update Candidate Interview Status"
        maxWidth="max-w-2xl"
      >
        {selectedCandidate && (
          <UpdateINterViewStatus
            candidate={selectedCandidate}
            onClose={() => {
              setInterViewStatusModal(false);
              setSelectedCandidate(null);
            }}
            onSuccess={(updatedRec) => {
              if (onRefresh) onRefresh();
              if (updatedRec === "Selected" && selectedCandidate) {
                setCandidateForConvert(selectedCandidate);
                setConvertModalOpen(true);
              }
            }}
          />
        )}
      </Modal>

      {/* Modal for Converting Selected Candidate to Employee */}
      <Modal
        isOpen={convertModalOpen}
        onClose={() => {
          setConvertModalOpen(false);
          setCandidateForConvert(null);
        }}
        title="Convert Selected Candidate to Employee"
        maxWidth="max-w-lg"
      >
        {candidateForConvert && (
          <ConvertCandidateModal
            candidate={candidateForConvert}
            onClose={() => {
              setConvertModalOpen(false);
              setCandidateForConvert(null);
            }}
            onSuccess={() => {
              if (onRefresh) onRefresh();
            }}
          />
        )}
      </Modal>

      <Modal
      isOpen={viewCandidateDetails}
      onClose={()=>{setViewCandidateDetails(false);setSelectedCandidate(null)}}
      title="View Candidate Details"
      maxWidth="max-w-5xl"
      >
        {selectedCandidate && (
          <ViewDetailsCandidateInterView candidate={selectedCandidate} />
        )}
      </Modal>
    </div>
  );
};

export default InterviewTable;
