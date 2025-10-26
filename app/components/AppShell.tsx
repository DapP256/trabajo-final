"use client";

"use client";

import React, { useState } from "react";
import Header from "./Header";
import SideBar from "./Sidebar";
import { usePathname } from "next/navigation";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const pathname = usePathname();

  // Hide header/sidebar on login page (root path)
  if (pathname === "/") {
    return <>{children}</>;
  }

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
