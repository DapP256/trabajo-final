import SideBar from "@/app/components/Sidebar";
import NegociosDashboardView from "./components/dashboard";

const NegociosPage = () => {
  return (
    <div className="min-h-screen flex bg-slate-50">
      <SideBar />
      <main className="flex-1">
        <NegociosDashboardView />
      </main>
    </div>
  );
}

export default NegociosPage;
