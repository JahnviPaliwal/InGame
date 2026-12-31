import { Navigate, Route, Routes } from "react-router-dom";
import AuthGate from "./components/auth/AuthGate";
import MainLayout from "./layouts/MainLayout";
import FeedPage from "./pages/FeedPage";
import EventsPage from "./pages/EventsPage";
import EventDetailsPage from "./pages/EventDetailsPage";
import ProfilePage from "./pages/ProfilePage";
import ChatPage from "./pages/ChatPage";
import PeoplePage from "./pages/PeoplePage";
import AvatarStudioPage from "./pages/AvatarStudioPage";
import SettingsPage from "./pages/SettingsPage";
import NotFoundPage from "./pages/NotFoundPage";
import { OwnProfileProvider } from "./context/OwnProfileContext";
import { BondsProvider } from "./context/BondsContext";
import { ThemeProvider } from "./context/ThemeContext";

export default function App() {
  return (
    <ThemeProvider>
      <AuthGate>
        <OwnProfileProvider>
          <BondsProvider>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<FeedPage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/events/:id" element={<EventDetailsPage />} />
              <Route path="/jobs/*" element={<Navigate to="/events" replace />} />
              <Route path="/profile" element={<ProfilePage isOwnProfile />} />
              <Route path="/profile/:id" element={<ProfilePage isOwnProfile={false} />} />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/chat/:id" element={<ChatPage />} />
              <Route path="/people" element={<PeoplePage />} />
              <Route path="/avatar" element={<AvatarStudioPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
          </BondsProvider>
        </OwnProfileProvider>
      </AuthGate>
    </ThemeProvider>
  );
}
