
import { useState, useEffect} from "react";
import {
  FiPlus,
  FiUserPlus,
  FiUsers
} from "react-icons/fi";

import TrainingSummaryCards from "./TrainingSummaryCards";
import TrainingFilters from "./TrainingFilters";
import TrainingPlanTable from "./TrainingPlanTable";
import TrainingCalendar from "./TrainingCalendar";
import TrainingCharts from "./TrainingCharts";
import TrainingForm from "./TrainingForm";
import Modal from "../../components/Modal";
import NewEmployeeTrainingForm from "./NewEmployeeTrainingForm";
import { getTrainingPlansApi, updateTrainingPlanApprovalApi } from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";
import TrainingCertificate from "./TrainingCertificate/TrainingCertificate";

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

  const [newEmployeeModalOpen, setNewEmployeeModalOpen] = useState(false);
  const [existingEmployeeModalOpen, setExistingEmployeeModalOpen] = useState(false);
  const [employees, setEmployees] = useState([]);
  const {user}= useAuth()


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

  // Calculate summary values
  const totalEmployees = 124;
  const plannedTrainings = trainings.length;

  const ongoingTrainings = trainings.filter(
    (item) => item.status === "Ongoing"
  ).length;

  const completedTrainings = trainings.filter(
    (item) => item.status === "Completed"
  ).length;

  const completionRate = plannedTrainings
    ? Math.round((completedTrainings / plannedTrainings) * 100)
    : 0;

 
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
  }

  // Delete a training
  function handleDeleteTraining(id) {
    if (!window.confirm("Delete this training plan?")) return;


    setTrainings((previous) =>
      previous.filter((item) => item.id !== id)
    );
  }

  function handleResetFilters() {
    setSearch("");
    setYear("");
    setDepartment("");
    setType("");
    setStatus("");
    setTrainer("");
  }

const fetchTrainingPlans = async () => {
  try {
    const response = await getTrainingPlansApi({
      pageNumber: 1,
      pageSize: 10,
    });

    if (response?.status !== 1 && response?.status !== "1") {
      setTrainings([]);
      return;
    }

    const formattedData = (response.data || []).map((item) => ({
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
  } catch (error) {
    console.error("Training Plans API Error:", error);
    setTrainings([]);
  }
};

useEffect(() => {
  fetchTrainingPlans();
}, []);


const handleStatusChange = async (planId, status) => {
  try {
    const payload = {
      planId: planId,
      status: status,
      approvedBy: userId,
    };

    const response = await updateTrainingPlanApprovalApi(payload);

    console.log("API Response:", response);

    await fetchTrainingPlans();
  } catch (error) {
    console.error("Status Update Error:", error);
    alert("Failed to update status.");
  }
};

const handlePrintCertificate = (training) => {
    console.log("Selected training:", training);
  setSelectedCertificate(training);
};

  return (
    <div className="min-h-screen bg-[#f4f7f9] p-1 sm:p-0">

      {/* Page heading */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#042e41]">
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
            className="flex items-center gap-2 rounded-lg bg-[#042e41] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#06445e]"
          >
            <FiUserPlus size={17} />
            New Employee
          </button>

          <button
            type="button"
            onClick={() => setExistingEmployeeModalOpen(true)}
            className="flex items-center gap-2 rounded-lg bg-[#042e41] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#06445e]"
          >
            <FiUsers size={17} />
            Existing Employee
          </button>


          <button
            type="button"
            onClick={handleAddTraining}
            className="flex items-center gap-2 rounded-lg bg-[#042e41] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#06445e]"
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
        <div className="min-w-0 2xl:col-span-7">
          <TrainingPlanTable
            trainings={filteredTrainings}
            onEdit={handleEditTraining}
            onDelete={handleDeleteTraining}
            onStatusChange={handleStatusChange}
            onDownloadCertificate={handlePrintCertificate}
          />

        </div>

        <div className="min-w-0 2xl:col-span-5">
          <TrainingCalendar trainings={filteredTrainings} />
        </div>
      </div>

  {selectedCertificate && (
      <TrainingCertificate
        certificateData={selectedCertificate}
        onDownloaded={() => setSelectedCertificate(null)}
      />
    )}

      {/* Charts */}
      <div className="mt-4">
        <TrainingCharts trainings={filteredTrainings} />
      </div>


   {/* New Employee Modal */}
    <Modal
      isOpen={newEmployeeModalOpen}
      onClose={() => setNewEmployeeModalOpen(false)}
      title="New Employee Training"
      subtitle="Add a new employee and assign training."
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          New employee training form will be added here.
        </p>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setNewEmployeeModalOpen(false)}
            className="rounded-lg bg-[#042e41] px-4 py-2 text-sm font-semibold text-white hover:bg-[#06445e]"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>

{/* Existing Employee Modal */}
<Modal
  isOpen={existingEmployeeModalOpen}
  onClose={() => setExistingEmployeeModalOpen(false)}
  title="Existing Employee Training"
  subtitle="Select an existing employee and assign training."
  maxWidth="max-w-2xl"
>
  <div className="space-y-4">
    <p className="text-sm text-gray-600">
      Existing employee selection form will be added here.
    </p>

    <div className="flex justify-end">
      <button
        type="button"
        onClick={() => setExistingEmployeeModalOpen(false)}
        className="rounded-lg bg-[#042e41] px-4 py-2 text-sm font-semibold text-white hover:bg-[#06445e]"
      >
        Close
      </button>
    </div>
  </div>
</Modal>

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
    onSave={() => fetchTrainingPlans()}
  />
</Modal>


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
    onSave={() => fetchTrainingPlans()}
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
