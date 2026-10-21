
import { useState, useEffect, useCallback } from "react";
import {
  FiPlus,
  FiUserPlus,
  FiUsers
} from "react-icons/fi";

import TrainingSummaryCards from "./TrainingSummaryCards";
import TrainingFilters from "./TrainingFilters";
import TrainingPlanTable from "./TrainingPlanTable";
import TrainingCharts from "./TrainingCharts";
import TrainingForm from "./TrainingForm";
import Modal from "../../components/Modal";
import NewEmployeeTrainingForm from "./NewEmployeeTrainingForm";
import {
  getTrainingPlansApi,
  handleSignaturesApi,
  updateTrainingPlanApprovalApi,
  getTraingMasterDashboardData,
} from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";
import TrainingCertificate from "./TrainingCertificate/TrainingCertificate";
import { useQuery } from "@tanstack/react-query";

function TrainingMaster() {
  const [trainings, setTrainings] = useState([]);
  const [search, setSearch] = useState("");
  const [year, setYear] = useState("");
  const [department, setDepartment] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [trainer, setTrainer] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [selectedTraining, setSelectedTraining] = useState(null);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [allTrainingData, setAllTrainingData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isLoadingPlans, setIsLoadingPlans] = useState(false);
  const [newEmployeeModalOpen, setNewEmployeeModalOpen] = useState(false);
  const [existingEmployeeModalOpen, setExistingEmployeeModalOpen] = useState(false);
  const [employees, setEmployees] = useState([]);
  const {user}= useAuth()
  const comapanyId= user?.CompanyId
  const branchId = user?.BranchId


  const userId = Number(user?.UserId)
  // Filter training records
  const filteredTrainings = trainings.filter((item) => {
    const matchesSearch = item.title
      .toLowerCase()
      .includes(search.toLowerCase().trim());

    const matchesYear =
      !year || item.startDate.startsWith(year);

    const matchesDepartment =
      !department || item.department === department;

    const matchesType = !type || item.type === type;
    const matchesStatus = !status || item.status === status;
    const matchesTrainer = !trainer || item.trainer === trainer;

    return (
      matchesSearch &&
      matchesYear &&
      matchesDepartment &&
      matchesType &&
      matchesStatus &&
      matchesTrainer
    );
  });

  const filteredAllTrainingData = (allTrainingData || []).filter((item) => {
    const title = item.TrainingTitle || item.title || "";
    const matchesSearch =
      !search || title.toLowerCase().includes(search.toLowerCase().trim());

    const startDate = item.StartDate || item.startDate || "";
    const matchesYear = !year || startDate.startsWith(year);

    const dept = item.DepartmentName || item.department || "";
    const matchesDepartment = !department || dept === department;

    const trType = item.TrainingType || item.type || "";
    const matchesType = !type || trType === type;

    const trStatus = item.Status || item.status || "";
    const matchesStatus = !status || trStatus === status;

    const trTrainer = item.TrainerEmployeeName || item.trainer || "";
    const matchesTrainer = !trainer || trTrainer === trainer;

    return (
      matchesSearch &&
      matchesYear &&
      matchesDepartment &&
      matchesType &&
      matchesStatus &&
      matchesTrainer
    );
  });


const {
  data: signatures = [],
  isLoading: signaturesLoading,
  error: signaturesError,
  refetch: refetchSignatures,
} = useQuery({
  queryKey: ["signatures", comapanyId, branchId],

  queryFn: async () => {
    const response = await handleSignaturesApi(
      comapanyId,
      branchId
    );
    console.log("Signatures response:", response);
    return response?.data ?? [];
  },

  enabled: !!(comapanyId && branchId),
});

// Training Master Dashboard Query
const {
  data: dashboardData,
  isLoading: isDashboardLoading,
  refetch: refetchDashboard,
} = useQuery({
  queryKey: ["trainingDashboard", comapanyId, branchId],
  queryFn: async () => {
    const response = await getTraingMasterDashboardData(comapanyId, branchId);
    console.log("Training Dashboard response:", response);
    return response?.data ?? null;
  },
  enabled: !!(comapanyId && branchId),
});

  // Calculate summary values from API dashboardData with fallbacks
  const dashboardSummary = dashboardData?.summary || dashboardData?.Summary;

  const totalEmployees =
    dashboardSummary?.TotalEmployees ??
    dashboardSummary?.totalEmployees ??
    124;

  const plannedFromStatus = dashboardData?.statusOverview?.find(
    (s) => (s.StatusName || s.statusName)?.trim().toLowerCase() === "planned"
  )?.TotalTrainings;

  const plannedTrainings =
    dashboardSummary?.PlannedTrainings ??
    dashboardSummary?.plannedTrainings ??
    plannedFromStatus ??
    totalRecords ??
    trainings.length;

  const ongoingTrainings =
    dashboardSummary?.OngoingTrainings ??
    dashboardSummary?.ongoingTrainings ??
    trainings.filter((item) => (item.status || item.Status) === "Ongoing").length;

  const completedTrainings =
    dashboardSummary?.CompletedTrainings ??
    dashboardSummary?.completedTrainings ??
    trainings.filter((item) => (item.status || item.Status) === "Completed").length;

  const completionRate =
    dashboardSummary?.CompletionRate ??
    dashboardSummary?.completionRate ??
    (plannedTrainings
      ? Math.round((completedTrainings / plannedTrainings) * 100)
      : 0);

 
  function handleAddTraining() {
    setSelectedTraining(null);
    setFormOpen(true);
  }

  // Open form with existing training details
  function handleEditTraining(training) {
    setSelectedTraining(training);
    setFormOpen(true);
  }

  // Save or update a training
  function handleSaveTraining(formData) {
    if (selectedTraining) {
      setTrainings((previous) =>
        previous.map((item) =>
          item.id === selectedTraining.id
            ? { ...item, ...formData }
            : item
        )
      );
    } else {
      setTrainings((previous) => [
        ...previous,
        { ...formData, id: Date.now() },
      ]);
    }

    setFormOpen(false);
    setSelectedTraining(null);
    refetchDashboard();
  }

  // Delete a training
  function handleDeleteTraining(id) {
    if (!window.confirm("Delete this training plan?")) return;

    setTrainings((previous) =>
      previous.filter((item) => item.id !== id)
    );
    refetchDashboard();
  }

  function handleResetFilters() {
    setSearch("");
    setYear("");
    setDepartment("");
    setType("");
    setStatus("");
    setTrainer("");
  }

  useEffect(() => {
    setCurrentPage(1);
  }, [search, year, department, type, status, trainer]);

  const fetchTrainingPlans = async (page = currentPage, size = pageSize) => {
    setIsLoadingPlans(true);
    try {
      const response = await getTrainingPlansApi({
        pageNumber: page,
        pageSize: size,
      });

      if (response?.status !== 1 && response?.status !== "1") {
        setTrainings([]);
        setAllTrainingData([]);
        setTotalRecords(0);
        return;
      }

      const rawData = response?.data || [];
      const total =
        response?.totalRecords ??
        response?.totalCount ??
        response?.total ??
        response?.TotalRecords ??
        response?.TotalCount ??
        rawData.length;
      setTotalRecords(total);

      const formattedData = rawData.map((item) => ({
        id: item.PlanId,
        title: item.TrainingTitle,
        department: item.DepartmentName || item.DepartmentId,
        type: item.TrainingType,
        mode: item.TrainingMode,
        startDate: item.StartDate?.split("T")[0] || "",
        endDate: item.EndDate?.split("T")[0] || "",
        employees: item.TrainedToEmployeeId ? 1 : 0,
        status: item.Status,
        trainer: item.TrainerEmployeeName,
      }));

      setTrainings(formattedData);
      setAllTrainingData(rawData);
    } catch (error) {
      console.error("Training Plans API Error:", error);
      setTrainings([]);
      setAllTrainingData([]);
      setTotalRecords(0);
    } finally {
      setIsLoadingPlans(false);
    }
  };

  useEffect(() => {
    fetchTrainingPlans(currentPage, pageSize);
  }, [currentPage, pageSize]);


const handleStatusChange = async (planId, status) => {
  try {
    const payload = {
      planId: planId,
      status: status,
      approvedBy: userId,
    };

    const response = await updateTrainingPlanApprovalApi(payload);

    console.log("API Response:", response);

    await fetchTrainingPlans(currentPage, pageSize);
    refetchDashboard();
  } catch (error) {
    console.error("Status Update Error:", error);
    alert("Failed to update status.");
  }
};

const handlePrintCertificate = (training) => {
    console.log("Selected training:", training);
  setSelectedCertificate(training);
};

const handleCertificateDownloaded = useCallback(() => {
  setSelectedCertificate(null);
}, []);

  return (
    <div className="min-h-screen bg-[#f4f7f9] p-1 sm:p-0">

      {/* Page heading */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-md font-bold text-[#042e41]">
            Employee Training Master Plan
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Plan, schedule and track employee training programs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">

       <button
            type="button"
            onClick={() => setNewEmployeeModalOpen(true)}
            className="flex items-center gap-2 addButton px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#06445e]"
          >
            <FiUserPlus size={17} />
            New Employee
          </button>

          <button
            type="button"
            onClick={() => setExistingEmployeeModalOpen(true)}
            className="flex items-center gap-2 addButton px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#06445e]"
          >
            <FiUsers size={17} />
            Existing Employee
          </button>


          <button
            type="button"
            onClick={handleAddTraining}
            className="flex items-center gap-2 addButton px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#06445e]"
          >
            <FiPlus size={17} />
            Add Training Plan
          </button>

          <button
            type="button"
            onClick={handleAddTraining}
            className="flex items-center gap-2 rounded-lg border border-[#042e41] px-4 py-2.5 text-sm font-semibold text-[#042e41] hover:bg-[#e5eef2]"
          >
            <FiUserPlus size={17} />
            Assign Training
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <TrainingSummaryCards
        totalEmployees={totalEmployees}
        plannedTrainings={plannedTrainings}
        ongoingTrainings={ongoingTrainings}
        completedTrainings={completedTrainings}
        completionRate={completionRate}
        isLoading={isDashboardLoading && !dashboardData}
      />

      {/* Filters */}
      <TrainingFilters
        search={search}
        setSearch={setSearch}
        year={year}
        setYear={setYear}
        department={department}
        setDepartment={setDepartment}
        type={type}
        setType={setType}
        status={status}
        setStatus={setStatus}
        trainer={trainer}
        setTrainer={setTrainer}
        onReset={handleResetFilters}
      />

      {/* Training table and calendar */}
      <div className="mt-4 grid grid-cols-1 gap-4 2xl:grid-cols-12">
        <div className="min-w-0 2xl:col-span-13">
          <TrainingPlanTable
            trainings={filteredAllTrainingData}
            downloadingCertificate={selectedCertificate}
            onEdit={handleEditTraining}
            onDelete={handleDeleteTraining}
            onStatusChange={handleStatusChange}
            onDownloadCertificate={handlePrintCertificate}
            currentPage={currentPage}
            pageSize={pageSize}
            totalRecords={totalRecords}
            onPageChange={(newPage) => setCurrentPage(newPage)}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize);
              setCurrentPage(1);
            }}
            isLoading={isLoadingPlans}
          />

        </div>

        {/* <div className="min-w-0 2xl:col-span-5">
          <TrainingCalendar trainings={filteredTrainings} />
        </div> */}
      </div>

  {selectedCertificate && (
      <TrainingCertificate
        certificateData={selectedCertificate}
        onDownloaded={handleCertificateDownloaded}
        signatures={signatures}
      />
    )}

      {/* Charts */}
      <div className="mt-4">
        <TrainingCharts
          trainings={filteredTrainings}
          dashboardData={dashboardData}
          isLoading={isDashboardLoading && !dashboardData}
        />
      </div>

      {/* New Employee Modal */}
      <Modal
        isOpen={newEmployeeModalOpen}
        onClose={() => setNewEmployeeModalOpen(false)}
        title="New Employee Training"
        subtitle="Add a new employee and assign training."
        maxWidth="max-w-7xl"
      >
        <NewEmployeeTrainingForm
          employeeType="new"
          onClose={() => setNewEmployeeModalOpen(false)}
          onSave={() => {
            fetchTrainingPlans();
            refetchDashboard();
          }}
        />
      </Modal>

      {/* Existing Employee Modal */}
      <Modal
        isOpen={existingEmployeeModalOpen}
        onClose={() => setExistingEmployeeModalOpen(false)}
        title="Existing Employee Training"
        subtitle="Select an existing employee and assign training."
        maxWidth="max-w-7xl"
      >
        <NewEmployeeTrainingForm
          employeeType="existing"
          employees={employees}
          onClose={() => setExistingEmployeeModalOpen(false)}
          onSave={() => {
            fetchTrainingPlans();
            refetchDashboard();
          }}
        />
      </Modal>
      
    
    {/* Add / Edit Training Modal */}
    <Modal
      isOpen={formOpen}
      onClose={() => {
        setFormOpen(false);
        setSelectedTraining(null);
      }}
      title={selectedTraining ? "Edit Training Plan" : "Add Training Plan"}
      subtitle="Enter training details and schedule employee training programs."
      maxWidth="max-w-3xl"
    >
      <TrainingForm
        training={selectedTraining}
        onSave={handleSaveTraining}
        onClose={() => {
          setFormOpen(false);
          setSelectedTraining(null);
        }}
      />
    </Modal>

    </div>
  );
}

export default TrainingMaster;
