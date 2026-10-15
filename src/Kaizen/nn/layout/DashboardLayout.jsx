import Sidebar from "./Sidebar";

const DashboardLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#F4F8FC]">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="ml-56 min-h-screen ">
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;