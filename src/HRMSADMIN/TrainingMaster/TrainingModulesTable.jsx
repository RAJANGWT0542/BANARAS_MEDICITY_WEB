import { FiBookOpen, FiPlus, FiTrash2 } from "react-icons/fi";

function TrainingModulesTable({ modules, setModules }) {
  // Add a new empty module row.
  function handleAddModule() {
    const newModule = {
      moduleTopic: "",
      description: "",
      durationHours: "",
      trainerEmployeeId: "",
      trainerName: "",
      displayOrder: modules.length + 1,
    };

    setModules((previous) => [...previous, newModule]);
  }

  // Update a field in a particular module.
  function handleChange(index, field, value) {
    setModules((previous) =>
      previous.map((module, i) =>
        i === index ? { ...module, [field]: value } : module
      )
    );
  }

  // Remove a module row.
  function handleDelete(index) {
    setModules((previous) =>
      previous
        .filter((_, i) => i !== index)
        .map((module, i) => ({
          ...module,
          displayOrder: i + 1,
        }))
    );
  }

  const inputClass = "w-full min-w-0 rounded-md border border-gray-200 px-2 py-2 text-xs outline-none focus:border-[#042e41]";

  return (
    <section className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">

      {/* Section heading */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <FiBookOpen size={19} className="text-[#042e41]" />

          <h3 className="font-bold text-[#042e41]">
            Training Content / Modules
          </h3>

          <span className="rounded-full bg-[#e5eef2] px-2 py-0.5 text-xs text-[#042e41]">
            {modules.length}
          </span>
        </div>

        <button
          type="button"
          onClick={handleAddModule}
          className="flex items-center gap-2 rounded-md bg-[#042e41] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#06445e]"
        >
          <FiPlus size={16} />
          Add Module
        </button>
      </div>

      {/* Modules table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-xs">

          <thead className="bg-[#e5eef2] text-[#042e41]">
            <tr>
              <th className="w-12 px-3 py-3">#</th>
              <th className="min-w-48 px-3 py-3">Module / Topic</th>
              <th className="min-w-56 px-3 py-3">Description</th>
              <th className="w-32 px-3 py-3">Duration (Hours)</th>
              <th className="min-w-44 px-3 py-3">Trainer</th>
              <th className="w-16 px-3 py-3 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {modules.length > 0 ? (
              modules.map((module, index) => (
                <tr key={index} className="hover:bg-gray-50">

                  <td className="px-3 py-2 text-gray-600">
                    {index + 1}
                  </td>

                  <td className="px-2 py-2">
                    <input
                      value={module.moduleTopic}
                      onChange={(event) =>
                        handleChange(index, "moduleTopic", event.target.value)
                      }
                      placeholder="Enter module name"
                      className={inputClass}
                      aria-label={`Module ${index + 1} topic`}
                    />
                  </td>

                  <td className="px-2 py-2">
                    <input
                      value={module.description}
                      onChange={(event) =>
                        handleChange(index, "description", event.target.value)
                      }
                      placeholder="Enter description"
                      className={inputClass}
                      aria-label={`Module ${index + 1} description`}
                    />
                  </td>

                  <td className="px-2 py-2">
                    <input
                      type="number"
                      min="0"
                      value={module.durationHours}
                      onChange={(event) =>
                        handleChange(index, "durationHours", event.target.value)
                      }
                      placeholder="Hours"
                      className={inputClass}
                      aria-label={`Module ${index + 1} duration`}
                    />
                  </td>

                  <td className="px-2 py-2">
                    <input
                      value={module.trainerName}
                      onChange={(event) =>
                        handleChange(index, "trainerName", event.target.value)
                      }
                      placeholder="Enter trainer name"
                      className={inputClass}
                      aria-label={`Module ${index + 1} trainer`}
                    />
                  </td>

                  <td className="px-3 py-2 text-center">
                    <button
                      type="button"
                      onClick={() => handleDelete(index)}
                      title="Delete module"
                      className="rounded-md p-2 text-red-500 hover:bg-red-50"
                    >
                      <FiTrash2 size={16} />
                    </button>
                  </td>

                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-sm text-gray-500"
                >
                  No modules added yet. Click Add Module to get started.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>
    </section>
  );
}

export default TrainingModulesTable;
