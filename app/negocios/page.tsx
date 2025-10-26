"use client";

import React, { useState } from "react";
import SideBar from "@/app/components/Sidebar";
import NegociosDashboardView from "./components/dashboard";

const NegociosPage = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-slate-50">
      <SideBar open={sidebarOpen} setOpen={setSidebarOpen} />
      <main className="flex-1">
        <NegociosDashboardView onToggleSidebar={() => setSidebarOpen(true)} />
      </main>
    </div>
  );
}

export default NegociosPage;
