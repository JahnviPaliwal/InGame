import { useRef } from "react";

// Native <audio> player at a fixed width. Recordings made with the browser's
// MediaRecorder (WebM) report an infinite duration until the end is reached,
// which breaks the seek bar — seeking far past the end once forces the
// browser to work out the real length, then we jump back to the start.
export default function AudioPlayer({ src }) {
  const ref = useRef(null);

  function fixInfiniteDuration() {
    const audio = ref.current;
    if (!audio || audio.duration !== Infinity) return;
    const reset = () => {
      audio.removeEventListener("timeupdate", reset);
      audio.currentTime = 0;
    };
    audio.addEventListener("timeupdate", reset);
    audio.currentTime = 1e101;
  }

  return (
    <audio
      ref={ref}
      src={src}
      controls
      preload="metadata"
      onLoadedMetadata={fixInfiniteDuration}
      className="h-9 w-60 max-w-full"
    />
  );
}
