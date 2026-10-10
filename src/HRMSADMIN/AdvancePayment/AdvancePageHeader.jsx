import { Plus,} from "lucide-react";
import { useNavigate } from "react-router-dom";

const AdvancePageHeader = ({ onNewRequest }) => {

  const navigate = useNavigate();
  
  return (
     <div className="flex justify-end -translate-y-2">
         <button
          type="button"
            onClick={() => navigate("/advance-request-form")}
          className="flex h-9 items-center gap-1.5 rounded-md bg-[#042e41] px-5 text-xs font-semibold !text-white transition hover:bg-[#063c53]"
        >
          <Plus className="h-4 w-4" />
          New Advance Request
        </button>

     </div>
  );
};

export default AdvancePageHeader;