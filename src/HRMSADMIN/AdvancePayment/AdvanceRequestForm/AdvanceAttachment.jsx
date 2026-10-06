import {
  FileImage,
  FileText,
  Paperclip,
  Trash2,
  UploadCloud,
} from "lucide-react";

const AdvanceAttachment = () => {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-medium text-slate-700">
        Attachment (Proof / Documents)
      </label>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr]">
        {/* Upload Area */}
        <label className="flex min-h-[62px] cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-[#042e41]/30 bg-[#042e41]/5 px-3 py-2 text-center transition hover:bg-[#042e41]/10">
          <UploadCloud className="mb-1 h-5 w-5 text-[#042e41]" />

          <p className="text-[10px] font-medium text-[#042e41]">
            Drag & Drop files here or{" "}
            <span className="underline">Choose File</span>
          </p>

          <p className="mt-0.5 text-[9px] text-slate-400">
            (PDF, JPG, PNG - Max 5 MB each)
          </p>

          <input type="file" multiple className="hidden" />
        </label>

        {/* Selected Files */}
        <div className="space-y-1.5">
          {/* File 1 */}
          <div className="flex items-center gap-2 rounded-md border border-slate-200 px-2 py-1.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-blue-50">
              <FileText className="h-4 w-4 text-blue-600" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[10px] font-medium text-slate-700">
                Medical_Bill.pdf
              </p>

              <p className="text-[9px] text-slate-400">
                2.4 MB
              </p>
            </div>

            <button
              type="button"
              className="text-red-500 transition hover:text-red-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* File 2 */}
          <div className="flex items-center gap-2 rounded-md border border-slate-200 px-2 py-1.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-emerald-50">
              <FileImage className="h-4 w-4 text-emerald-600" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[10px] font-medium text-slate-700">
                Prescription.jpg
              </p>

              <p className="text-[9px] text-slate-400">
                1.1 MB
              </p>
            </div>

            <button
              type="button"
              className="text-red-500 transition hover:text-red-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvanceAttachment;