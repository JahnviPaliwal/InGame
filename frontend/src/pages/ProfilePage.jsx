import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ProfileHeader from "../components/profile/ProfileHeader";
import GamesSection from "../components/profile/GamesSection";
import SkillsSection from "../components/profile/SkillsSection";
import ProfilePostsSection from "../components/profile/ProfilePostsSection";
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
    // key: replays the entrance for every profile that is opened
    <div key={profile._id} className="grid gap-4 lg:h-full lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
      <div className="profile-info flex min-w-0 flex-col gap-4 lg:min-h-0 lg:overflow-y-auto lg:pb-4">
        {[
          <ProfileHeader key="h" profile={profile} isOwnProfile={isOwnProfile} onUpdated={refresh} />,
          <GamesSection key="g" games={profile.games} editable={isOwnProfile} onRefresh={refresh} />,
          <SkillsSection key="s" skills={profile.skills} editable={isOwnProfile} onRefresh={refresh} />,
          <LanguagesSection key="l" languages={profile.languages} editable={isOwnProfile} onRefresh={refresh} />,
          <CertificationsSection key="c" certifications={profile.certifications} editable={isOwnProfile} onRefresh={refresh} />,
        ].map((section) => (
          <div key={section.key} className="shrink-0">{section}</div>
        ))}
      </div>
      <div className="profile-posts min-w-0 lg:min-h-0 lg:overflow-y-auto lg:pb-4">
        <ProfilePostsSection profileId={profile._id} isOwnProfile={isOwnProfile} />
      </div>
    </div>
  );
}
