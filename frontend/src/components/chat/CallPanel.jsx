import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, PhoneOff } from "lucide-react";
import Avatar from "../common/Avatar";
import { callsApi } from "../../api/calls";

// A public STUN server is enough to discover most peers' reachable
// addresses. There's no TURN server here, so calls between two very
// restrictive/symmetric NATs (common on some corporate or mobile
// networks) may fail to connect — a real deployment would add a TURN
// server for that. Signaling (who's calling whom, offers/answers/ICE
// candidates) goes through our own REST API via polling, not a
// websocket, same as the rest of this app's "near real-time" features.
const ICE_SERVERS = [{ urls: "stun:stun.l.google.com:19302" }];

export default function CallPanel({ conversationId, myUserId, onLeave }) {
  const [participants, setParticipants] = useState([]);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState("");

  const localStreamRef = useRef(null);
  const peersRef = useRef(new Map()); // userId -> RTCPeerConnection
  const audioElsRef = useRef(new Map()); // userId -> <audio> element

  function ensurePeerConnection(remoteUserId) {
    let pc = peersRef.current.get(remoteUserId);
    if (pc) return pc;

    pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    peersRef.current.set(remoteUserId, pc);

    localStreamRef.current?.getTracks().forEach((track) => pc.addTrack(track, localStreamRef.current));

    pc.onicecandidate = (e) => {
      if (e.candidate) {
        callsApi.sendSignal(conversationId, { to: remoteUserId, type: "candidate", payload: e.candidate });
      }
    };

    pc.ontrack = (e) => {
      let audioEl = audioElsRef.current.get(remoteUserId);
      if (!audioEl) {
        audioEl = new Audio();
        audioEl.autoplay = true;
        audioElsRef.current.set(remoteUserId, audioEl);
      }
      audioEl.srcObject = e.streams[0];
    };

    return pc;
  }

  async function callPeer(remoteUserId) {
    const pc = ensurePeerConnection(remoteUserId);
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    await callsApi.sendSignal(conversationId, { to: remoteUserId, type: "offer", payload: offer });
  }

  async function handleSignal(signal) {
    const pc = ensurePeerConnection(signal.from);

    if (signal.type === "offer") {
      await pc.setRemoteDescription(new RTCSessionDescription(signal.payload));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      await callsApi.sendSignal(conversationId, { to: signal.from, type: "answer", payload: answer });
    } else if (signal.type === "answer") {
      await pc.setRemoteDescription(new RTCSessionDescription(signal.payload));
    } else if (signal.type === "candidate") {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(signal.payload));
      } catch {
        // Late/duplicate candidates can safely be ignored.
      }
    }
  }

  useEffect(() => {
    let stopped = false;
    let signalInterval;
    let statusInterval;

    async function start() {
      try {
        localStreamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch {
        setError("Couldn't access your microphone. Check your browser's permission settings.");
        return;
      }

      const call = await callsApi.join(conversationId);
      if (stopped) return;
      setParticipants(call.participants);

      // I'm the one joining, so I initiate an offer to everyone already here.
      const others = call.participants.filter((p) => p._id !== myUserId);
      for (const other of others) {
        callPeer(other._id);
      }

      signalInterval = setInterval(async () => {
        const signals = await callsApi.pollSignals(conversationId);
        for (const signal of signals) {
          await handleSignal(signal);
        }
      }, 1200);

      statusInterval = setInterval(async () => {
        const status = await callsApi.getStatus(conversationId);
        setParticipants(status.participants);
      }, 3000);
    }

    start();

    return () => {
      stopped = true;
      clearInterval(signalInterval);
      clearInterval(statusInterval);
      peersRef.current.forEach((pc) => pc.close());
      peersRef.current.clear();
      audioElsRef.current.forEach((el) => {
        el.srcObject = null;
      });
      audioElsRef.current.clear();
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      callsApi.leave(conversationId).catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  function toggleMute() {
    const track = localStreamRef.current?.getAudioTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setMuted(!track.enabled);
  }

  if (error) {
    return (
      <div className="flex items-center justify-between gap-3 border-t border-ink/10 bg-red-500/10 px-4 py-3 text-sm text-red-400">
        {error}
        <button onClick={onLeave} className="font-medium underline">
          Close
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-3 border-t border-ink/10 bg-brand-50 px-4 py-3">
      <div className="flex items-center gap-2">
        {participants.map((p) => (
          <div key={p._id} className="flex flex-col items-center gap-1">
            <Avatar userId={p._id} src={p.photoUrl} name={p.name} size="sm" />
            <span className="max-w-[64px] truncate text-[10px] text-ink/60">
              {p._id === myUserId ? "You" : p.name}
            </span>
          </div>
        ))}
        <span className="ml-2 text-xs text-ink/50">
          {participants.length} in call — voice only, best-effort NAT traversal
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={toggleMute}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-paper text-ink/70 shadow"
        >
          {muted ? <MicOff size={16} /> : <Mic size={16} />}
        </button>
        <button
          onClick={onLeave}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-red-600 text-white shadow"
        >
          <PhoneOff size={16} />
        </button>
      </div>
    </div>
  );
}
