import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Network } from "lucide-react";
import Card from "../common/Card";
import { profileApi } from "../../api/profile";

const RELATION_STYLES = {
  mutual: { stroke: "rgb(var(--brand-600))", strokeWidth: 2.5, dash: "" },
  following: { stroke: "rgb(var(--brand-500))", strokeWidth: 1.5, dash: "" },
  follower: { stroke: "rgb(var(--color-ink) / 0.35)", strokeWidth: 1.5, dash: "4 3" },
};

const RELATION_LABELS = {
  mutual: "Follows each other",
  following: "They follow",
  follower: "Follows them",
};

function initials(name = "") {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

export default function NetworkGraphSection({ profileId }) {
  const navigate = useNavigate();
  const [graph, setGraph] = useState(null);
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    if (!profileId) return;
    profileApi.getNetworkGraph(profileId).then(setGraph);
  }, [profileId]);

  if (!graph) {
    return (
      <Card className="p-6">
        <h2 className="flex items-center gap-2 font-semibold">
          <Network size={18} /> Network
        </h2>
        <p className="mt-3 text-sm text-ink/40">Loading connections...</p>
      </Card>
    );
  }

  const size = 460;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.36;
  const nodeR = 22;
  const centerR = 30;

  const positioned = graph.nodes.map((node, i) => {
    const angle = (i / Math.max(graph.nodes.length, 1)) * 2 * Math.PI - Math.PI / 2;
    return { ...node, x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) };
  });

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-semibold">
          <Network size={18} /> Network
        </h2>
        <span className="text-xs text-ink/40">{graph.totalConnections} connections</span>
      </div>

      {graph.nodes.length === 0 ? (
        <p className="mt-3 text-sm text-ink/40">No followers or following yet — this graph fills in as connections grow.</p>
      ) : (
        <>
          <div className="mt-3 flex justify-center">
            <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-md">
              {positioned.map((node) => {
                const style = RELATION_STYLES[node.relation];
                return (
                  <line
                    key={`edge-${node.id}`}
                    x1={cx}
                    y1={cy}
                    x2={node.x}
                    y2={node.y}
                    stroke={style.stroke}
                    strokeWidth={style.strokeWidth}
                    strokeDasharray={style.dash}
                    opacity={hovered && hovered !== node.id ? 0.15 : 1}
                  />
                );
              })}

              {/* Center node — the profile owner */}
              <g onClick={() => navigate(`/profile/${graph.center.id}`)} className="cursor-pointer">
                <circle cx={cx} cy={cy} r={centerR} fill="rgb(var(--brand-500))" />
                {graph.center.photoUrl ? (
                  <>
                    <clipPath id="center-clip">
                      <circle cx={cx} cy={cy} r={centerR - 2} />
                    </clipPath>
                    <image
                      href={graph.center.photoUrl}
                      x={cx - centerR + 2}
                      y={cy - centerR + 2}
                      width={(centerR - 2) * 2}
                      height={(centerR - 2) * 2}
                      clipPath="url(#center-clip)"
                      preserveAspectRatio="xMidYMid slice"
                    />
                  </>
                ) : (
                  <text x={cx} y={cy + 5} textAnchor="middle" fontSize="14" fill="white" fontWeight="600">
                    {initials(graph.center.name)}
                  </text>
                )}
              </g>

              {positioned.map((node) => (
                <g
                  key={node.id}
                  onClick={() => navigate(`/profile/${node.id}`)}
                  onMouseEnter={() => setHovered(node.id)}
                  onMouseLeave={() => setHovered(null)}
                  className="cursor-pointer"
                  opacity={hovered && hovered !== node.id ? 0.35 : 1}
                >
                  <circle cx={node.x} cy={node.y} r={nodeR} fill="rgb(var(--brand-100))" />
                  {node.photoUrl ? (
                    <>
                      <clipPath id={`clip-${node.id}`}>
                        <circle cx={node.x} cy={node.y} r={nodeR - 2} />
                      </clipPath>
                      <image
                        href={node.photoUrl}
                        x={node.x - nodeR + 2}
                        y={node.y - nodeR + 2}
                        width={(nodeR - 2) * 2}
                        height={(nodeR - 2) * 2}
                        clipPath={`url(#clip-${node.id})`}
                        preserveAspectRatio="xMidYMid slice"
                      />
                    </>
                  ) : (
                    <text x={node.x} y={node.y + 4} textAnchor="middle" fontSize="11" fill="rgb(var(--brand-600))" fontWeight="600">
                      {initials(node.name)}
                    </text>
                  )}
                  <title>{`${node.name} — ${RELATION_LABELS[node.relation]}`}</title>
                </g>
              ))}
            </svg>
          </div>

          {hovered && (
            <p className="mt-1 text-center text-sm font-medium">
              {positioned.find((n) => n.id === hovered)?.name}{" "}
              <span className="font-normal text-ink/50">
                — {RELATION_LABELS[positioned.find((n) => n.id === hovered)?.relation]}
              </span>
            </p>
          )}

          <div className="mt-4 flex flex-wrap justify-center gap-4 text-xs text-ink/50">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-4 bg-brand-600" /> Mutual
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-4 bg-brand-500" /> They follow
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-ink/35" /> Follows them
            </span>
          </div>
        </>
      )}
    </Card>
  );
}
