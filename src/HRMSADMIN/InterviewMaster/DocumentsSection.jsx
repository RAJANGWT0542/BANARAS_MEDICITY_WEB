import InterviewSectionCard from "./InterviewSectionCard";

const DocumentsSection = ({
  documents,
  documentOptions,
  handleDocumentChange,
  documentLoading,
}) => {
  return (
    <InterviewSectionCard title="5. Documents Verified (Yes / No)">
      {documentLoading ? (
        <p className="text-xs text-slate-500">
          Loading documents...
        </p>
      ) : documentOptions.length === 0 ? (
        <p className="text-xs text-slate-500">
          No active documents found.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
          {documentOptions
            .filter((document) => document.IsActive)
            .map((document) => {
              const documentId = document.DocumentId;

              const currentDocument = documents.find(
                (item) => item.documentId === documentId
              );

              const isChecked =
                currentDocument?.isVerified || false;

              return (
                <label
                  key={documentId}
                  className="flex cursor-pointer items-center gap-2 text-xs text-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) =>
                      handleDocumentChange(
                        document,
                        e.target.checked
                      )
                    }
                    className="h-3.5 w-3.5 accent-[#042e41]"
                  />

                  <span>{document.DocumentName}</span>
                </label>
              );
            })}
        </div>
      )}
    </InterviewSectionCard>
  );
};

export default DocumentsSection;