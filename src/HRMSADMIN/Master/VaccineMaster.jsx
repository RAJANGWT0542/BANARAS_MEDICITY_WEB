import{ useEffect, useState } from 'react';
import { Plus, Search, Syringe } from 'lucide-react';
import { saveVaccineApi, getAllVaccinesApi } from '../../../Api/hrms.js';

const VaccineMaster = () => {
  const [vaccines, setVaccines] = useState([]);
  const [vaccineName, setVaccineName] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const resetForm = () => {
    setVaccineName('');
    setDescription('');
    setIsActive(true);
    setError('');
    setSuccess('');
  };

  const fetchVaccines = async () => {
    try {
      setErrorMessage('');

      const response = await getAllVaccinesApi();

      const status = response?.Status ?? response?.status;
      const records = response?.data ?? response?.Data;

      if (status === 1 && Array.isArray(records)) {
        setVaccines(records);
      } else if (Array.isArray(response)) {
        setVaccines(response);
      } else {
        setVaccines([]);
        setErrorMessage(response?.Message ?? response?.message ?? 'Unable to load vaccines.');
      }
    } catch (error) {
      console.error('GET VACCINES ERROR:', error.response?.data ?? error);

      setErrorMessage('Unable to load vaccines. Please try again.');
    }
  };

  useEffect(() => {
    fetchVaccines();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!vaccineName.trim()) {
      setError('Please enter the vaccine name.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const payload = {
        vaccineId: 0,
        vaccineName: vaccineName.trim(),
        description: description.trim(),
        isActive,
        createdBy: 0,
      };

      const response = await saveVaccineApi(payload);

      if (response?.Status === 1) {
        setSuccess(response?.message || 'Vaccine saved successfully.');
        resetForm();
        setSuccess(response?.message || 'Vaccine saved successfully.');
        await fetchVaccines();
      } else {
        setError(response?.message || 'Unable to save vaccine.');
      }
    } catch (err) {
      console.error('Save vaccine error:', err);
      setError(err?.response?.data?.message || 'Unable to save vaccine. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const filteredVaccines = vaccines.filter((vaccine) =>
    `${vaccine.VaccineName || ''} ${vaccine.Description || ''}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen ">
      <div className="mx-auto max-w-none space-y-5">
        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-sky-100 p-3 text-sky-800">
              <Syringe size={24} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-800">Vaccine Master</h1>
              <p className="mt-1 text-sm text-slate-500">Create and manage vaccine records</p>
            </div>
          </div>
        </div>

        {/* Vaccine Form */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-800">Add New Vaccine</h2>
            <p className="mt-1 text-xs text-slate-500">Enter the vaccine details below.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 p-5">
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
              >
                {success}
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label
                  htmlFor="vaccineName"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Vaccine Name <span className="text-red-500">*</span>
                </label>

                <input
                  id="vaccineName"
                  type="text"
                  value={vaccineName}
                  onChange={(event) => setVaccineName(event.target.value)}
                  placeholder="Enter vaccine name"
                  maxLength={150}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
                />
              </div>

              <div>
                <label htmlFor="isActive" className="mb-2 block text-sm font-medium text-slate-700">
                  Status
                </label>

                <select
                  id="isActive"
                  value={String(isActive)}
                  onChange={(event) => setIsActive(event.target.value === 'true')}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Description
                </label>

                <textarea
                  id="description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Enter vaccine description"
                  rows={3}
                  maxLength={500}
                  className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={resetForm}
                className="addButton rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Reset
              </button>

              <button
                type="submit"
                disabled={saving}
                className="addButton inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm"
              >
                <Plus size={17} />
                {saving ? 'Saving...' : 'Save Vaccine'}
              </button>
            </div>
          </form>
        </div>

        {/* Vaccine List */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="font-semibold text-slate-800">Vaccine Records</h2>
              <p className="mt-1 text-xs text-slate-500">
                {filteredVaccines.length} record(s) displayed
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search vaccine..."
                className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
              />
            </div>
          </div>

          <div className="overflow-auto max-h-[285px]">
            <table className="w-full min-w-[650px] border-collapse text-left text-sm">
              <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                <tr>
                  <th className="border-b border-slate-200 px-4 py-3">S.No.</th>
                  <th className="border-b border-slate-200 px-4 py-3">Vaccine Name</th>
                  <th className="border-b border-slate-200 px-4 py-3">Description</th>
                  <th className="border-b border-slate-200 px-4 py-3">Status</th>
                  <th className="border-b border-slate-200 px-4 py-3">Created By</th>
                  <th className="border-b border-slate-200 px-4 py-3">Created Date</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                      Loading vaccine records...
                    </td>
                  </tr>
                ) : filteredVaccines.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                      No vaccine records found.
                    </td>
                  </tr>
                ) : (
                  filteredVaccines.map((vaccine, index) => (
                    <tr key={vaccine.VaccineId ?? index} className="transition hover:bg-slate-50">
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">{index + 1}</td>

                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-800">
                        {vaccine.VaccineName || '-'}
                      </td>

                      <td className="max-w-xs px-4 py-3 text-slate-600">
                        {vaccine.Description || '-'}
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            vaccine.IsActive
                              ? 'bg-green-100 text-green-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {vaccine.IsActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {vaccine.CreatedByEmployeeName || vaccine.CreatedByName || '-'}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {vaccine.CreatedDate
                          ? new Date(vaccine.CreatedDate).toLocaleDateString('en-IN')
                          : '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VaccineMaster;
