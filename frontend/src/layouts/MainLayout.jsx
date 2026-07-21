import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";

// Navbar is a fixed rail (desktop, 5rem wide) / bottom bar (mobile, 4rem
// tall) — this padding just keeps content clear of it on each side.
export default function MainLayout() {
  return (
    <div className="min-h-screen bg-canvas pb-16 md:pb-0 md:pl-20">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
