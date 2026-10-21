
import {
  Megaphone,
  HeartPulse,
  GraduationCap,
  Syringe,
  Users,
} from "lucide-react";
import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../../hook/AuthContext";
import { getAnnouncementApi } from "../../../Api/hrms";
import { formatDate } from "../../utils/dateUtils";

const iconMap = {
  megaphone: Megaphone,
  "heart-pulse": HeartPulse,
  "graduation-cap": GraduationCap,
  syringe: Syringe,
  users: Users,
};

const Announcements = () => {
  const { user } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;

  const { data: announcementList = [], isLoading: loading } = useQuery({
    queryKey: ['announcements', companyId, branchId],
    queryFn: async () => {
      const response = await getAnnouncementApi(companyId, branchId);
      console.log("Announcement list:", response);
      return response?.data || [];
    },
    enabled: !!(companyId && branchId),
  });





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
        {announcementList.slice(0,4).map((announcement) => {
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
                  {formatDate(announcement?.PublishDate)}
                </p>
                <p className="line-clamp-2 text-[9px] text-slate-500">
                  {announcement?.Description}
                </p>
              </div>
              <span className="shrink-0 whitespace-nowrap text-[9px] text-slate-500 bg-yellow-300  rounded-full px-2 py-1">
                {announcement?.AnnouncementType}
              </span>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default Announcements;
