import {
  FiSmile,
  FiMeh,
  FiFrown,
} from "react-icons/fi";

const ClientSatisfaction = () => {
  const feedbackData = [
    {
      label: "Excellent",
      count: 28,
      percentage: 62,
      icon: FiSmile,
      color: "#20B486",
      bgColor: "bg-[#20B486]",
    },
    {
      label: "Good",
      count: 10,
      percentage: 22,
      icon: FiSmile,
      color: "#D9B51F",
      bgColor: "bg-[#D9B51F]",
    },
    {
      label: "Average",
      count: 5,
      percentage: 11,
      icon: FiMeh,
      color: "#F6A623",
      bgColor: "bg-[#F6A623]",
    },
    {
      label: "Poor",
      count: 2,
      percentage: 5,
      icon: FiFrown,
      color: "#F04455",
      bgColor: "bg-[#F04455]",
    },
  ];

  return (
    <div className="rounded-lg border border-blue-100 bg-white px-4 py-3 shadow-sm">
      {/* Title */}
      <h3 className="text-sm font-bold text-[#123A70]">
        Client Satisfaction Score
      </h3>

      {/* Gauge */}
      <div className="relative mx-auto mt-2 h-[145px] w-[250px] max-w-full overflow-hidden">
        <svg
          viewBox="0 0 300 170"
          className="h-full w-full"
        >
          {/* Red section */}
          <path
            d="M 35 145 A 115 115 0 0 1 70 55"
            fill="none"
            stroke="#F04455"
            strokeWidth="24"
          />

          {/* Yellow / Orange section */}
          <path
            d="M 70 55 A 115 115 0 0 1 150 30"
            fill="none"
            stroke="#F6A623"
            strokeWidth="24"
          />

          {/* Green section */}
          <path
            d="M 150 30 A 115 115 0 0 1 230 55"
            fill="none"
            stroke="#20B486"
            strokeWidth="24"
          />

          {/* Dark Green section */}
          <path
            d="M 230 55 A 115 115 0 0 1 265 145"
            fill="none"
            stroke="#168F70"
            strokeWidth="24"
          />

          {/* Inner white border */}
          <path
            d="M 35 145 A 115 115 0 0 1 265 145"
            fill="none"
            stroke="white"
            strokeWidth="3"
          />
        </svg>

        {/* Score */}
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 text-center">
          <p className="text-3xl font-bold leading-none text-[#123A70]">
            4.2
          </p>

          <p className="mt-1 text-xs text-[#52729A]">
            out of 5
          </p>
        </div>
      </div>

      {/* Feedback Text */}
      <p className="-mt-1 text-center text-[11px] text-[#52729A]">
        Based on 45 client feedbacks
      </p>

      {/* Feedback List */}
      <div className="mt-3 space-y-2">
        {feedbackData.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex items-center"
            >
              {/* Icon */}
              <div
                className={`flex h-5 w-5 items-center justify-center rounded-full ${item.bgColor} text-white`}
              >
                <Icon size={13} />
              </div>

              {/* Label */}
              <span className="ml-2 flex-1 text-xs font-medium text-[#123A70]">
                {item.label}
              </span>

              {/* Value */}
              <span className="text-xs font-bold text-[#123A70]">
                {item.count}
              </span>

              {/* Percentage */}
              <span className="ml-1 text-xs font-medium text-[#123A70]">
                ({item.percentage}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ClientSatisfaction;