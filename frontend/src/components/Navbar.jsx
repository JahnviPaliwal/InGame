import { Link, NavLink } from "react-router-dom";
import clsx from "clsx";
import { Gamepad2, Home, MessageCircle, Settings, User, Users } from "lucide-react";
import Avatar from "../components/common/Avatar";
import Button from "../components/common/Button";
import NotificationBell from "./notifications/NotificationBell";
import { useOwnProfile } from "../context/OwnProfileContext";

const NAV_ITEMS = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/events", label: "Matchmaking", icon: Gamepad2, end: false },
  { to: "/people", label: "Squads", icon: Users, end: false },
  { to: "/chat", label: "Chat", icon: MessageCircle, end: false },
  { to: "/profile", label: "Profile", icon: User, end: false },
];

// Angular folded-paper mark (no round shapes anywhere in the brand).
export function FoldLogo({ className = "h-7 w-7" }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M2 6 L14 2 L16 14Z" fill="#8B5CF6" />
      <path d="M30 6 L18 2 L16 14Z" fill="#B79CFB" />
      <path d="M2 6 L16 14 L10 28Z" fill="#5B3DB8" />
      <path d="M30 6 L16 14 L22 28Z" fill="#6D4CD6" />
      <path d="M10 28 L16 14 L22 28 L16 31Z" fill="#8B5CF6" />
    </svg>
  );
}

export default function Navbar() {
  const { profile } = useOwnProfile();

  return (
    <header className="sticky top-0 z-40 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4">
        <NavLink to="/" className="flex shrink-0 items-center gap-2">
          <FoldLogo />
          <span className="font-display text-2xl font-bold tracking-wide text-white">InGames</span>
        </NavLink>

        <nav className="flex flex-1 items-center justify-center gap-0.5 sm:gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                clsx(
                  "fold-tab flex items-center gap-1.5 px-3 py-3.5 font-display text-sm font-bold uppercase tracking-widest",
                  isActive && "!border-t-brand-500 !text-white bg-gradient-to-b from-brand-500/15 to-transparent"
                )
              }
            >
              <Icon size={16} strokeWidth={2} className="shrink-0" />
              <span className="hidden md:inline">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden items-center gap-2 xl:flex">
            <Link to="/events?create=live">
              <Button variant="secondary" size="sm">
                Create lobby
              </Button>
            </Link>
            <Link to="/events">
              <Button variant="cyan" size="sm">
                Find party
              </Button>
            </Link>
          </div>
          <NotificationBell />
          <NavLink to="/settings" className="text-ink/50 hover:text-brand-500" title="Settings">
            <Settings size={20} strokeWidth={1.75} />
          </NavLink>
          <Link to="/profile" title="Your profile">
            <Avatar src={profile?.photoUrl} name={profile?.name || "You"} size="sm" />
          </Link>
        </div>
      </div>
      <div className="neon-rule" />
    </header>
  );
}
