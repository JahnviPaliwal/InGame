import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "../common/Avatar";
import Card from "../common/Card";
import { peopleApi } from "../../api/people";

const TRENDING_TOPICS = [
  { tag: "#RemoteWork", posts: "12,904" },
  { tag: "#ArtificialIntelligence", posts: "48,221" },
  { tag: "#CareerGrowth", posts: "9,532" },
  { tag: "#Hiring", posts: "31,110" },
];

export default function RightSidebar() {
  const [people, setPeople] = useState([]);

  useEffect(() => {
    peopleApi.suggested(4).then(setPeople);
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <Card className="p-4">
        <h3 className="mb-3 text-sm font-semibold text-ink/80">Trending topics</h3>
        <ul className="flex flex-col gap-3">
          {TRENDING_TOPICS.map((topic) => (
            <li key={topic.tag} className="flex flex-col">
              <span className="text-sm font-medium text-ink/90">{topic.tag}</span>
              <span className="text-xs text-ink/50">{topic.posts} posts</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-ink/80">People you may know</h3>
          <Link to="/people" className="text-xs font-medium text-brand-500 hover:underline">
            See all
          </Link>
        </div>
        {people.length === 0 ? (
          <p className="text-xs text-ink/40">No suggestions right now.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {people.map((person) => (
              <li key={person._id}>
                <Link to={`/profile/${person._id}`} className="flex items-center gap-2">
                  <Avatar src={person.photoUrl} name={person.name} size="sm" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-ink/90">{person.name}</span>
                    <span className="block truncate text-xs text-ink/50">{person.headline}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
