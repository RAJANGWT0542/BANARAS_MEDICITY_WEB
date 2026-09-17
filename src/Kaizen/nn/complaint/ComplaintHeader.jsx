import { FiCalendar } from "react-icons/fi";

const ComplaintHeader = () => {
  return (
    <div className="mb-4 flex items-center justify-between">
      {/* Left Content */}
      <div>
        <h2 className="text-lg font-bold text-[#123A70]">
          Client Complaint Status
        </h2>

        <p className="mt-1 text-xs text-[#6B829B]">
          Real-time overview of all client complaints and resolution status
        </p>
      </div>

 
    </div>
  );
};

export default ComplaintHeader;