import { Send } from "lucide-react";

const InterviewHeader = ({ saving}) => {
  return (
    <>
    <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-1.5 rounded-md px-5 py-2 text-xs font-medium addButton !text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send size={14} />
          {saving ? "Saving..." : "Submit"}
        </button>
    </>
  );
};

export default InterviewHeader;
