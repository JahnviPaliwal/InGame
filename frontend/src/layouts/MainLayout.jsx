import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function MainLayout() {
  const isChat = useLocation().pathname.startsWith("/chat");
  const isProfile = useLocation().pathname.startsWith("/profile");
  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />
      <main className={isChat ? "h-[calc(100dvh-3.5rem-1px)] overflow-hidden" : isProfile ? "mx-auto max-w-7xl px-4 pt-4 lg:h-[calc(100dvh-3.5rem-1px)] lg:overflow-hidden" : "mx-auto max-w-7xl px-4 py-6"}>
        <Outlet />
      </main>
    </div>
  );
}
