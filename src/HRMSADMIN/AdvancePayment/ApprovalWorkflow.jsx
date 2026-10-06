import {
  UserRound,
  CheckCircle2,
  UsersRound,
  IndianRupee,
} from "lucide-react";

const workflowData = [
  {
    number: "1",
    title: "Employee",
    status: "Request Submitted",
    date: "26-09-2026 10:30 AM",
    icon: UserRound,
    type: "done",
  },
  {
    number: "2",
    title: "Reporting Manager",
    status: "Approved",
    date: "26-09-2026 11:15 AM",
    icon: CheckCircle2,
    type: "done",
  },
  {
    number: "3",
    title: "HR Department",
    status: "Pending",
    date: "",
    icon: UsersRound,
    type: "pending",
  },
  {
    number: "4",
    title: "Accounts",
    status: "Pending",
    date: "",
    icon: IndianRupee,
    type: "waiting",
  },
];

const ApprovalWorkflow = () => {
  return (
    <section className="rounded-lg border border-slate-200 bg-white shadow-sm">

      {/* Header */}
      <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2.5">
        <UsersRound className="h-4 w-4 text-[#042e41]" />

        <h2 className="text-sm font-bold text-[#042e41]">
          Approval Workflow
        </h2>
      </div>

      <div className="overflow-x-auto p-4">
        <div className="relative min-w-[600px]">

          {/* Connecting line */}
          <div className="absolute left-[10%] right-[10%] top-5 h-0.5 bg-slate-200" />

          <div className="grid grid-cols-4 gap-4">
            {workflowData.map((item) => {
              const Icon = item.icon;

              const isDone = item.type === "done";
              const isPending = item.type === "pending";

              return (
                <div
                  key={item.number}
                  className="relative z-10 flex flex-col items-center text-center"
                >
                  {/* Icon */}
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full border-4 border-white shadow-sm ${
                      isDone
                        ? "bg-emerald-500"
                        : isPending
                        ? "bg-orange-500"
                        : "bg-slate-500"
                    }`}
                  >
                    <Icon className="h-4 w-4 text-white" />
                  </div>

                  {/* Title */}
                  <p className="mt-2 text-[10px] font-bold text-slate-700">
                    {item.number}. {item.title}
                  </p>

                  {/* Status */}
                  <p
                    className={`mt-0.5 text-[9px] font-medium ${
                      isDone
                        ? "text-emerald-600"
                        : isPending
                        ? "text-orange-600"
                        : "text-slate-500"
                    }`}
                  >
                    {item.status}
                  </p>

                  {/* Date */}
                  {item.date && (
                    <p className="mt-0.5 text-[8px] text-slate-400">
                      {item.date}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ApprovalWorkflow;