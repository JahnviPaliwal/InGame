import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ProfileHeader from "../components/profile/ProfileHeader";
import GamesSection from "../components/profile/GamesSection";
import SkillsSection from "../components/profile/SkillsSection";
import NetworkGraphSection from "../components/profile/NetworkGraphSection";
import PostsSection from "../components/profile/PostsSection";
import CompetitionsSection from "../components/profile/CompetitionsSection";
import AchievementsSection from "../components/profile/AchievementsSection";
import ProjectsSection from "../components/profile/ProjectsSection";
import CertificationsSection from "../components/profile/CertificationsSection";
import LanguagesSection from "../components/profile/LanguagesSection";
import { profileApi } from "../api/profile";
import { useOwnProfile } from "../context/OwnProfileContext";

export default function ProfilePage({ isOwnProfile }) {
  const { id } = useParams();
  const ownProfileCtx = useOwnProfile();
  const [otherProfile, setOtherProfile] = useState(null);
  const [loading, setLoading] = useState(!isOwnProfile);

  const loadOther = useCallback(() => {
    if (isOwnProfile) return;
    setLoading(true);
    profileApi
      .getById(id)
      .then(setOtherProfile)
      .finally(() => setLoading(false));
  }, [isOwnProfile, id]);

  useEffect(() => {
    loadOther();
  }, [loadOther]);

  const profile = isOwnProfile ? ownProfileCtx.profile : otherProfile;
  const isLoading = isOwnProfile ? ownProfileCtx.loading : loading;
  const refresh = isOwnProfile ? ownProfileCtx.refresh : loadOther;

  if (isLoading || !profile) {
    return <p className="text-center text-sm text-ink/40">Loading profile...</p>;
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <ProfileHeader profile={profile} isOwnProfile={isOwnProfile} onUpdated={refresh} />
      <GamesSection games={profile.games} editable={isOwnProfile} onRefresh={refresh} />
      <SkillsSection skills={profile.skills} editable={isOwnProfile} onRefresh={refresh} />
      <NetworkGraphSection profileId={profile._id} />
      <PostsSection authorId={profile._id} title="Posts" />
      <CompetitionsSection competitions={profile.competitions} editable={isOwnProfile} onRefresh={refresh} />
      <AchievementsSection achievements={profile.achievements} editable={isOwnProfile} onRefresh={refresh} />
      <ProjectsSection projects={profile.projects} editable={isOwnProfile} onRefresh={refresh} />
      <CertificationsSection certifications={profile.certifications} editable={isOwnProfile} onRefresh={refresh} />
      <LanguagesSection languages={profile.languages} editable={isOwnProfile} onRefresh={refresh} />
    </div>
  );
}
