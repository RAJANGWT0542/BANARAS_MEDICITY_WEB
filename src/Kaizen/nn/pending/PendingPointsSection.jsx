import ClientPendingPoints from "./ClientPendingPoints";
import EmployeePendingPoints from "./EmployeePendingPoints";

const PendingPointsSection = () => {
  return (
    <section className="mt-5 w-full">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Client Pending Points */}
        <ClientPendingPoints />

        {/* Employee Pending Points */}
        <EmployeePendingPoints />
      </div>
    </section>
  );
};

export default PendingPointsSection;