import NegociosDashboard from "./components/dashboard";

import SideBar from "@/app/components/Sidebar";
import NegociosDashboard from "./components/dashboard";

const NegociosPage = () => {
  return (
    <div className="min-h-screen flex bg-slate-50">
      <SideBar />
      <main className="flex-1">
        <NegociosDashboard />
      </main>
    </div>
  );
}

export default NegociosPage;
