import Link from "next/link";
import DashboardScreen from "@/components/dashboard/DashboardScreen";
import LiveDashboard from "@/components/dashboard/LiveDashboard";

export const metadata = {
  title: "لوحة التحكم الحية — SolarWise",
  description: "قراءات ESP32 الحية، قرار النظام، توزيع الطاقة، سجل القرارات، والتحكم بالريليه.",
};

export default function DashboardPage() {
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>لوحة التحكم الحية</h1>
          <p>قراءات ESP32 لحظيًا، قرار النظام، التوزيع، والتحكم — بلا بيانات وهمية.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link className="button" href="/live">العرض المباشر</Link>
          <span className="badge">Live</span>
        </div>
      </div>
      <LiveDashboard />
      <div className="sim-divider"><span>وضع المحاكاة · Simulation mode</span></div>
      <DashboardScreen />
    </>
  );
}
