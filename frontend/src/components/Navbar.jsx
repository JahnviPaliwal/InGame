import { NavLink } from "react-router-dom";
import clsx from "clsx";
import { Briefcase, Gamepad2, Home, MessageCircle, Settings, Users, User } from "lucide-react";
import Avatar from "../components/common/Avatar";
import { useOwnProfile } from "../context/OwnProfileContext";

const NAV_ITEMS = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/jobs", label: "Jobs", icon: Briefcase, end: false },
  { to: "/people", label: "People", icon: Users, end: false },
  { to: "/chat", label: "Chat", icon: MessageCircle, end: false },
  { to: "/profile", label: "Profile", icon: User, end: false },
];

// A persistent icon dock instead of a LinkedIn-style top bar — a left
// rail on desktop, a bottom tab bar on mobile (both fixed, both the
// same width/height everywhere else in the app reads off of: see
// MainLayout/ChatLayout's rail-width / bar-height padding).
export default function Navbar() {
  const { profile } = useOwnProfile();

  return (
    <>
      {/* Desktop rail */}
      <header className="fixed inset-y-0 left-0 z-40 hidden w-20 flex-col items-center border-r-4 border-r-brand-500 bg-paper py-4 md:flex">
        <NavLink to="/" className="mb-6 flex h-11 w-11 items-center justify-center rounded-sm bg-brand-500 text-white">
          <Gamepad2 size={22} />
        </NavLink>

        <nav className="flex flex-1 flex-col items-center gap-2">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                clsx(
                  "flex w-16 flex-col items-center gap-1 rounded-sm py-2.5 text-ink/50 hover:bg-ink/5 hover:text-ink",
                  isActive && "bg-brand-500 text-white shadow-md hover:bg-brand-500 hover:text-white"
                )
              }
            >
              <Icon size={20} strokeWidth={1.75} />
              <span className="font-mono text-[9px] uppercase tracking-wide">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="flex flex-col items-center gap-4">
          <NavLink to="/settings" className="text-ink/40 hover:text-ink" title="Settings">
            <Settings size={20} strokeWidth={1.75} />
          </NavLink>
          <NavLink to="/profile">
            <Avatar src={profile?.photoUrl} name={profile?.name || "You"} size="sm" />
          </NavLink>
        </div>
      </header>

      {/* Mobile bottom bar */}
      <header className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-center justify-around border-t-4 border-t-brand-500 bg-paper md:hidden">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              clsx(
                "flex flex-col items-center gap-0.5 rounded-sm px-2 py-1 text-ink/50",
                isActive && "bg-brand-500 text-white"
              )
            }
          >
            <Icon size={20} strokeWidth={1.75} />
            <span className="font-mono text-[9px] uppercase tracking-wide">{label}</span>
          </NavLink>
        ))}
        <NavLink to="/settings" className="flex flex-col items-center gap-0.5 text-ink/50">
          <Settings size={20} strokeWidth={1.75} />
          <span className="font-mono text-[9px] uppercase tracking-wide">Settings</span>
        </NavLink>
      </header>
    </>
  );
}
