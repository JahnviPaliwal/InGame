import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";

// The rest of the app is a padded, max-width column (MainLayout). Chat
// gets its own layout instead: full width, fixed height (viewport minus
// the fixed rail/bottom-bar), no page scroll — the conversation list and
// message pane scroll independently within it, like Discord/Slack.
export default function ChatLayout() {
  return (
    <div className="h-screen overflow-hidden bg-canvas pb-16 md:pb-0 md:pl-20">
      <Navbar />
      <main className="h-[calc(100vh-4rem)] md:h-screen">
        <Outlet />
      </main>
    </div>
  );
}
