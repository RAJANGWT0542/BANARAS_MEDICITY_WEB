
import { useState } from "react";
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

const initialTrainings = [
  {
    id: 1,
    title: "Hospital Orientation",
    department: "All",
    type: "Induction",
    mode: "Offline",
    startDate: "2025-01-05",
    endDate: "2025-01-05",
    employees: 20,
    status: "Completed",
    trainer: "HR Team",
  },
  {
    id: 2,
    title: "HIMS Software Training",
    department: "IT",
    type: "Technical",
    mode: "Offline",
    startDate: "2025-01-10",
    endDate: "2025-01-12",
    employees: 10,
    status: "Ongoing",
    trainer: "IT Team",
  },
  {
    id: 3,
    title: "Patient Care & Safety",
    department: "Nursing",
    type: "Compliance",
    mode: "Offline",
    startDate: "2025-01-15",
    endDate: "2025-01-16",
    employees: 25,
    status: "Scheduled",
    trainer: "Nursing Head",
  },
  {
    id: 4,
    title: "Fire Safety & Emergency",
    department: "All",
    type: "Safety",
    mode: "Offline",
    startDate: "2025-01-20",
    endDate: "2025-01-22",
    employees: 50,
    status: "Scheduled",
    trainer: "Safety Officer",
  },
  {
    id: 5,
    title: "Communication Skills",
    department: "Front Office",
    type: "Soft Skills",
    mode: "Online",
    startDate: "2025-02-01",
    endDate: "2025-02-05",
    employees: 15,
    status: "Planned",
    trainer: "Training Team",
  },
  {
    id: 6,
    title: "Quality & NABH Standards",
    department: "All",
    type: "Compliance",
    mode: "Offline",
    startDate: "2025-02-10",
    endDate: "2025-02-12",
    employees: 30,
    status: "Planned",
    trainer: "Quality Team",
  },
  {
    id: 7,
    title: "Infection Control",
    department: "Nursing",
    type: "Compliance",
    mode: "Offline",
    startDate: "2025-02-18",
    endDate: "2025-02-19",
    employees: 25,
    status: "Planned",
    trainer: "Nursing Head",
  },
  {
    id: 8,
    title: "Leadership Development",
    department: "Management",
    type: "Management",
    mode: "Online",
    startDate: "2025-03-01",
    endDate: "2025-03-03",
    employees: 10,
    status: "Planned",
    trainer: "HR Team",
  },
];

function TrainingMaster() {
  const [trainings, setTrainings] = useState(initialTrainings);
  const [search, setSearch] = useState("");
  const [year, setYear] = useState("2025");
  const [department, setDepartment] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [trainer, setTrainer] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [selectedTraining, setSelectedTraining] = useState(null);

const [newEmployeeModalOpen, setNewEmployeeModalOpen] = useState(false);
const [existingEmployeeModalOpen, setExistingEmployeeModalOpen] = useState(false);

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

  // Open form for a new training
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
          />
        </div>

        <div className="min-w-0 2xl:col-span-5">
          <TrainingCalendar trainings={filteredTrainings} />
        </div>
      </div>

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



{/* <Modal
  isOpen={newEmployeeModalOpen}
  onClose={() => setNewEmployeeModalOpen(false)}
  title="New Employee Training"
  subtitle="Add a new employee and assign training."
  maxWidth="max-w-7xl"
>
  <NewEmployeeTrainingForm
    employeeType="new"
    onClose={() => setNewEmployeeModalOpen(false)}
    onSave={(data) => console.log("New employee:", data)}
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
    onSave={(data) => console.log("Existing employee:", data)}
  />
</Modal> */}
      
    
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
