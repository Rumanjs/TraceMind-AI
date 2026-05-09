import { Outlet } from "react-router-dom";
import CyberBackground from "@/components/CyberBackground";

export default function RootLayout() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <CyberBackground fixed />
      <Outlet />
    </div>
  );
}