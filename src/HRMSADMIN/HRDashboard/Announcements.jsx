
import {
  Megaphone,
  HeartPulse,
  GraduationCap,
  Syringe,
  Users,
} from "lucide-react";
import { announcements } from "./dummy";

const iconMap = {
  megaphone: Megaphone,
  "heart-pulse": HeartPulse,
  "graduation-cap": GraduationCap,
  syringe: Syringe,
  users: Users,
};

const Announcements = () => {
  return (
    <section className="min-w-0 rounded-lg border border-slate-200 bg-white p-3 shadow-sm min-h-full scrollbar-hide overflow-y-auto">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-800">Announcements</h3>

        <button
          type="button"
          className="text-xs font-medium text-sky-600 hover:text-sky-800"
        >
          View All
        </button>
      </div>

      <div className="space-y-2">
        {announcements.map((announcement) => {
          const Icon = iconMap[announcement.icon] || Megaphone;

          return (
            <article
              key={announcement.id}
              className="flex items-start gap-2"
            >
              <div className={`mt-0.5 shrink-0 ${announcement.color}`}>
                <Icon size={17} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-semibold text-slate-700">
                  {announcement.title}
                </p>

                <p className="line-clamp-2 text-[9px] text-slate-500">
                  {announcement.description}
                </p>
              </div>

              <span className="shrink-0 whitespace-nowrap text-[9px] text-slate-500">
                {announcement.date}
              </span>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default Announcements;
