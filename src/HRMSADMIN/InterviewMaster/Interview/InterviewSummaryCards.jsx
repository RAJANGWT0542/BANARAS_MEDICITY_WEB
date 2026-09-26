import {
  Users,
  CalendarCheck,
  UserCheck,
  UserRoundCheck,
  UserRound,
  UserRoundX,
} from "lucide-react";

const InterviewSummaryCards = ({ candidates }) => {
  // Total candidates
  const totalCandidates = candidates.length;

  // Interviewed
  const interviewed = candidates.filter(
    (candidate) => candidate.InterviewStatus === "Completed"
  ).length;

  // Interview Scheduled
  const interviewScheduled = candidates.filter(
    (candidate) => candidate.FinalRecommendation === "Scheduled"
  ).length;

  // Selected
  const selected = candidates.filter(
    (candidate) => candidate.FinalRecommendation === "Selected"
  ).length;

  // Waiting List
  const waitingList = candidates.filter(
    (candidate) => candidate.FinalRecommendation === "Waitlisted"
  ).length;

  // Not Selected
  const notSelected = candidates.filter(
    (candidate) => candidate.FinalRecommendation === "Not Selected"
  ).length;

  const summaryCards = [
    {
      title: "Total Candidates",
      count: totalCandidates,
      subtitle: "Total",
      icon: Users,
      theme: {
        bg: "bg-slate-50",
        iconBg: "bg-slate-100",
        iconColor: "text-slate-600",
        accent: "bg-slate-400",
        countColor: "text-slate-800",
      },
    },
    {
      title: "Interview Scheduled",
      count: interviewScheduled,
      subtitle: "Upcoming",
      icon: CalendarCheck,
      theme: {
        bg: "bg-blue-50/60",
        iconBg: "bg-blue-100",
        iconColor: "text-blue-600",
        accent: "bg-blue-500",
        countColor: "text-blue-700",
      },
    },
    {
      title: "Interviewed",
      count: interviewed,
      subtitle: "Completed",
      icon: UserCheck,
      theme: {
        bg: "bg-indigo-50/60",
        iconBg: "bg-indigo-100",
        iconColor: "text-indigo-600",
        accent: "bg-indigo-500",
        countColor: "text-indigo-700",
      },
    },
    {
      title: "Selected",
      count: selected,
      subtitle: "Final Decision",
      icon: UserRoundCheck,
      theme: {
        bg: "bg-emerald-50/60",
        iconBg: "bg-emerald-100",
        iconColor: "text-emerald-600",
        accent: "bg-emerald-500",
        countColor: "text-emerald-700",
      },
    },
    {
      title: "Waiting List",
      count: waitingList,
      subtitle: "Final Decision",
      icon: UserRound,
      theme: {
        bg: "bg-amber-50/60",
        iconBg: "bg-amber-100",
        iconColor: "text-amber-600",
        accent: "bg-amber-500",
        countColor: "text-amber-700",
      },
    },
    {
      title: "Not Selected",
      count: notSelected,
      subtitle: "Final Decision",
      icon: UserRoundX,
      theme: {
        bg: "bg-rose-50/60",
        iconBg: "bg-rose-100",
        iconColor: "text-rose-600",
        accent: "bg-rose-500",
        countColor: "text-rose-700",
      },
    },
  ];

  return (
    <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {summaryCards.map((card) => {
        const Icon = card.icon;
        const { bg, iconBg, iconColor, accent, countColor } = card.theme;

        return (
          <div
            key={card.title}
            className={`group relative flex items-center gap-3 overflow-hidden rounded-xl border border-slate-200 ${bg} p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md`}
          >
        
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${iconBg} transition-transform duration-200 group-hover:scale-105`}
            >
              <Icon size={16} className={iconColor} strokeWidth={2} />
            </div>

            {/* Content */}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[8px] font-semibold uppercase tracking-wide text-slate-500">
                {card.title}
              </p>

              <h2 className={`mt-0.5 text-md font-bold leading-tight ${countColor}`}>
                <div className="flex flex-row justify-start items-center gap-2">
                  <span className="text-md">{card.count}</span>
                  <span>
                     {card.subtitle && (
                      <p className="mt-2 truncate text-[10px] font-medium text-slate-400">
                        {card.subtitle}
                      </p>
                    )}
                  </span>
                </div>
              </h2>

             
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default InterviewSummaryCards;