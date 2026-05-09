import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import CyberBackground from "@/components/CyberBackground";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import { useTraceStore } from "@/store/useTraceStore";

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { apiStatus, checkHealth } = useTraceStore();

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <CyberBackground fixed intensity="soft" />
      <div className="relative z-10 flex min-h-screen">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="min-w-0 flex-1">
          <Navbar apiStatus={apiStatus} onMenuClick={() => setSidebarOpen(true)} />
          <main className="mx-auto w-full max-w-[1600px] px-4 py-6 lg:px-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

