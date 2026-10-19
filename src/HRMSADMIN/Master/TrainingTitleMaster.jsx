import { useState, useEffect } from 'react';
import { Plus, GraduationCap } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { getTrainingTitles } from '../../app/features/trainingTitleSlice';
import { useAuth } from '../../../hook/AuthContext';
import { InsertUpdateTrainingTileMasterAPi } from '../../../Api/hrms.js';
import Modal from '../../components/Modal';

const TrainingTitleMaster = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
        tileName: '',
        description: '',
    });
  const [message, setMessage] = useState({
        type: '',
        text: '',
    });

  const dispatch = useDispatch();
  const { user } = useAuth();

  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;
  const createdBy = user?.UserId;

  const { data: trainingTitles, loading, error } = useSelector((state) => state.trainingTitle);

  useEffect(() => {
    if (!companyId || !branchId) return;

    dispatch(
      getTrainingTitles({
        companyId: Number(companyId),
        branchId: Number(branchId),
      })
    );
  }, [dispatch, companyId, branchId]);


  const handleOpenModal = () => {
    setFormData({
      tileName: '',
      description: '',
    });
    setMessage({ type: '', text: '' });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormData({
      tileName: '',
      description: '',
    });
    setMessage({ type: '', text: '' });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (message.type === 'error') {
      setMessage({ type: '', text: '' });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!formData.tileName.trim()) {
      setMessage({
        type: 'error',
        text: 'Please enter the training title.',
      });
      return;
    }

    const payload = {
      tileId: 0,
      tileName: formData.tileName.trim(),
      description: formData.description.trim(),
      companyId: Number(companyId),
      branchId: Number(branchId),
      createdBy: Number(createdBy),
    };

    try {
      setIsSaving(true);
      setMessage({ type: '', text: '' });

      const response = await InsertUpdateTrainingTileMasterAPi(payload);
      await dispatch(
        getTrainingTitles({
          companyId: Number(companyId),
          branchId: Number(branchId),
        })
      ).unwrap();

      if (response?.status === 0 || response?.status === false) {
        setMessage({
          type: 'error',
          text: response?.message || 'Failed to save training title.',
        });
        return;
      }

      setMessage({
        type: 'success',
        text: response?.message || 'Training title saved successfully!',
      });

      handleCloseModal();
    } catch (error) {
      console.error('Save Training Title Error:', error);

      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to save training title. Please try again.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-full bg-slate-50 ">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-[#042e41]/10 p-2">
              <GraduationCap className="h-5 w-5 text-[#042e41]" />
            </div>

            <h2 className="text-xl font-bold text-slate-800">Training Title Master</h2>
          </div>

          <p className="mt-2 text-sm text-slate-500">
            Create and manage training titles for your organization.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenModal}
          className="addButton inline-flex items-center justify-center gap-2 rounded-lg
                   bg-[#042e41] px-4 py-2.5 text-sm font-semibold text-white
                   shadow-sm transition hover:bg-[#06435c]"
        >
          <Plus size={18} />
          Add Training Title
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold text-[#042e41]">Training Titles</h3>
            <p className="mt-1 text-sm text-slate-500">
              Total Training Titles: {trainingTitles.length}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              dispatch(
                getTrainingTitles({
                  companyId: Number(companyId),
                  branchId: Number(branchId),
                })
              )
            }
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg
                     border border-slate-300 px-4 py-2 text-sm font-medium
                     text-[#042e41] transition hover:bg-slate-50
                     disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className={loading ? 'animate-spin' : ''}>↻</span>
            Refresh
          </button>
        </div>

        {error && (
          <div className="m-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {typeof error === 'string' ? error : 'Failed to load training titles.'}
          </div>
        )}

        {loading && trainingTitles.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading training titles...</div>
        ) : trainingTitles.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="px-5 py-4">#</th>
                    <th className="px-5 py-4">Training Title</th>
                    <th className="px-5 py-4">Description</th>
                  </tr>
                </thead>

                <tbody>
                  {trainingTitles.map((item, index) => (
                    <tr
                      key={item.TileId ?? item.tileId ?? index}
                      className="border-t border-slate-100 transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 text-slate-500">{index + 1}</td>

                      <td className="px-5 py-4 font-medium text-slate-800">
                        {item.TileName ?? item.tileName ?? '-'}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {item.Description ?? item.description ?? '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-slate-100 px-5 py-3 text-sm text-slate-500">
              Showing {trainingTitles.length} of {trainingTitles.length} training titles
            </div>
          </>
        ) : (
          <div className="flex min-h-64 flex-col items-center justify-center p-8 text-center">
            <div className="mb-3 rounded-full bg-slate-100 p-4">
              <GraduationCap className="h-8 w-8 text-slate-500" />
            </div>

            <h3 className="text-base font-semibold text-slate-700">No Training Titles Found</h3>

            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Create your first training title to get started.
            </p>

            <button
              type="button"
              onClick={handleOpenModal}
              className="mt-4 inline-flex items-center gap-2 rounded-lg
                       border border-[#042e41] px-4 py-2 text-sm font-medium
                       text-[#042e41] transition hover:bg-slate-50"
            >
              <Plus size={16} />
              Create First Title
            </button>
          </div>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title="Add Training Title"
        subtitle="Create a new reusable training title"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label htmlFor="tileName" className="mb-1.5 block text-sm font-medium text-slate-700">
              Training Title <span className="text-red-500">*</span>
            </label>

            <input
              id="tileName"
              name="tileName"
              type="text"
              value={formData.tileName}
              onChange={handleChange}
              placeholder="Enter training title"
              maxLength={150}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5
                       text-sm outline-none transition
                       focus:border-[#042e41] focus:ring-2
                       focus:ring-[#042e41]/10"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Description
            </label>

            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter training description"
              rows={3}
              maxLength={1000}
              className="w-full resize-y rounded-lg border border-slate-300
                       px-3 py-2.5 text-sm outline-none transition
                       focus:border-[#042e41] focus:ring-2
                       focus:ring-[#042e41]/10"
            />
          </div>

          {message.text && (
            <div
              role="alert"
              className={`rounded-lg border px-4 py-3 text-sm ${
                message.type === 'success'
                  ? 'border-green-200 bg-green-50 text-green-700'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              {message.type === 'success' ? '✓ ' : '⚠ '}
              {message.text}
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={handleCloseModal}
              disabled={isSaving}
              className="rounded-lg border border-slate-300 px-4 py-2.5
                       text-sm font-medium text-slate-700
                       transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center addButton gap-2 rounded-lg
                       bg-[#042e41] px-5 py-2.5 text-sm font-semibold
                       text-white transition hover:bg-[#06435c]
                       disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? (
                'Saving...'
              ) : (
                <>
                  <Plus size={16} />
                  Save Title
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TrainingTitleMaster;
