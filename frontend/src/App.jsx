import { Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import ChatLayout from "./layouts/ChatLayout";
import FeedPage from "./pages/FeedPage";
import JobsPage from "./pages/JobsPage";
import JobDetailsPage from "./pages/JobDetailsPage";
import ProfilePage from "./pages/ProfilePage";
import ChatPage from "./pages/ChatPage";
import PeoplePage from "./pages/PeoplePage";
import SettingsPage from "./pages/SettingsPage";
import NotFoundPage from "./pages/NotFoundPage";
import { OwnProfileProvider } from "./context/OwnProfileContext";
import { ThemeProvider } from "./context/ThemeContext";

export default function App() {
  return (
    <ThemeProvider>
      <OwnProfileProvider>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<FeedPage />} />
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/jobs/:id" element={<JobDetailsPage />} />
            <Route path="/profile" element={<ProfilePage isOwnProfile />} />
            <Route path="/profile/:id" element={<ProfilePage isOwnProfile={false} />} />
            <Route path="/people" element={<PeoplePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Chat gets its own full-bleed, full-height layout (see ChatLayout). */}
          <Route element={<ChatLayout />}>
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/chat/:id" element={<ChatPage />} />
          </Route>
        </Routes>
      </OwnProfileProvider>
    </ThemeProvider>
  );
}
