"use client";

import React, { useState } from "react";
import Header from "./Header";
import SideBar from "./Sidebar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <>
      <Header />
      <div className="pt-16 min-h-screen flex">
        <SideBar open={sidebarOpen} setOpen={setSidebarOpen} />
        <main className="flex-1">
          {children}
        </main>
      </div>
    </>
  );
}
