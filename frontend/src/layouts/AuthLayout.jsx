import { Outlet } from "react-router-dom";
import CyberBackground from "@/components/CyberBackground";

export default function AuthLayout() {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-background px-4 py-10 text-foreground">
      <CyberBackground fixed />
      <Outlet />
    </main>
  );
}