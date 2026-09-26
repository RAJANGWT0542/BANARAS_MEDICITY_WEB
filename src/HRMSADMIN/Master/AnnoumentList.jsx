import {
  Megaphone,
  HeartPulse,
  GraduationCap,
  Syringe,
  Users,
  Edit,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../../../hook/AuthContext";
import { getAnnouncementApi } from "../../../Api/hrms";
import { formatDate } from "../../utils/dateUtils";
import Modal from "../../components/Modal";
import AddAnnouncement from "./AddAnnouncement";

const iconMap = {
  megaphone: Megaphone,
  "heart-pulse": HeartPulse,
  "graduation-cap": GraduationCap,
  syringe: Syringe,
  users: Users,
};

const AnnouncementList = () => {
  const { user } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;
  const [announcementList, setAnnouncementList] = useState([]);
  const[announcementModal,setAnnouncementModal] = useState(false);
  const[selectedAnnouncement,setSelectedAnnouncement] = useState(null);

  useEffect(() => {
    getDataAnnoucement();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getDataAnnoucement = async () => {
    try {
      const response = await getAnnouncementApi(companyId, branchId);
      console.log("Announcement list:", response);
      setAnnouncementList(response?.data || []);
    } catch (error) {
      console.log(error);
    }
  };


  const handleModal=(data)=>{
    setSelectedAnnouncement(data)
    setAnnouncementModal(true)

  }

  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-800">Announcements</h3>
        <div>
            <button
            onClick={()=>handleModal(null)}
            className="addButton px-2 py-1 ">Create New Announcement</button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full text-left text-xs">
          <thead className="bg-gray-50 text-[11px] uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-3 py-2 font-semibold w-10"></th>
              <th className="px-3 py-2 font-semibold whitespace-nowrap">
                Publish Date
              </th>
              <th className="px-3 py-2 font-semibold">Description</th>
              <th className="px-3 py-2 font-semibold whitespace-nowrap">
                Type
              </th>
              <th className="px-3 py-2 font-semibold whitespace-nowrap">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {announcementList?.map((announcement) => {
              const Icon = iconMap[announcement.icon] || Megaphone;
              return (
                <tr
                  key={announcement.id}
                  className="border-t border-gray-100 hover:bg-gray-50 transition"
                >
                  <td className="px-3 py-2 align-top">
                    <div className={`mt-0.5 ${announcement.color}`}>
                      <Icon size={16} />
                    </div>
                  </td>
                  <td className="px-3 py-2 align-top whitespace-nowrap font-semibold text-slate-700">
                    <span>{announcement?.Title}</span><br/>
                    <span className="text-[11px]">{formatDate(announcement?.PublishDate)}</span>
                  </td>
                  <td className="px-3 py-2 align-top text-slate-500">
                    <p className="line-clamp-2">{announcement?.Description}</p>
                  </td>
                  <td className="px-3 py-2 align-top">
                    <span className="inline-block whitespace-nowrap rounded-full bg-yellow-300 px-2 py-0.5 text-[10px] font-medium text-slate-700">
                      {announcement?.AnnouncementType}
                    </span>
                  </td>
                  <td className="px-3 py-2 align-top">
                    <button
                    onClick={()=>handleModal(announcement)}
                    className="addButton px-2 py-1 rounded">
                        <Edit size={14} color="white"/>
                    </button>
                  </td>
                </tr>
              );
            })}

            {announcementList.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="px-3 py-6 text-center text-xs text-gray-400"
                >
                  No announcements found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={announcementModal}
        title={selectedAnnouncement ? "Edit Announcement" : "Add Announcement"}
        onClose={() => setAnnouncementModal(false)}
        maxWidth="max-w-4xl"
      >
        <AddAnnouncement 
          selectedAnnouncement={selectedAnnouncement}
          onClose={() => setAnnouncementModal(false)}
          onSuccess={getDataAnnoucement}
        />
      </Modal>

    </section>
  );
};

export default AnnouncementList;