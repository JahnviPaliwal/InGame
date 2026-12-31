import { useCallback, useEffect, useRef, useState } from "react";

function pickMime() {
  if (typeof MediaRecorder === "undefined") return "";
  return ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find((t) => MediaRecorder.isTypeSupported(t)) || "";
}

/**
 * In-browser voice recording (MediaRecorder). start() asks for the microphone;
 * stop(true) hands the finished clip to onFile(File), stop(false) throws it
 * away. Stops itself at maxSeconds and releases the microphone on unmount.
 */
export function useVoiceRecorder({ maxSeconds = 180, onFile, onError }) {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const discardRef = useRef(false);
  const cbRef = useRef({ onFile, onError });
  cbRef.current = { onFile, onError };

  const stop = useCallback((save = true) => {
    discardRef.current = !save;
    if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
  }, []);

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      cbRef.current.onError?.("Voice recording isn't supported in this browser (it also needs https or localhost)");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = pickMime();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      recorderRef.current = recorder;
      chunksRef.current = [];
      discardRef.current = false;

      recorder.ondataavailable = (e) => e.data?.size > 0 && chunksRef.current.push(e.data);
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        clearInterval(timerRef.current);
        setRecording(false);
        if (discardRef.current || chunksRef.current.length === 0) return;
        const type = (recorder.mimeType || mimeType || "audio/webm").split(";")[0];
        const ext = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm";
        cbRef.current.onFile?.(new File([new Blob(chunksRef.current, { type })], `voice-${Date.now()}.${ext}`, { type }));
      };

      recorder.start();
      setElapsed(0);
      setRecording(true);
      timerRef.current = setInterval(() => setElapsed((s) => s + 1), 1000);
    } catch (err) {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      cbRef.current.onError?.(
        err?.name === "NotAllowedError"
          ? "Microphone access was blocked — allow it in your browser's site settings"
          : err?.name === "NotFoundError"
          ? "No microphone was found"
          : "Couldn't start recording"
      );
    }
  }, []);

  useEffect(() => {
    if (recording && elapsed >= maxSeconds) stop(true);
  }, [elapsed, recording, maxSeconds, stop]);

  useEffect(
    () => () => {
      discardRef.current = true;
      clearInterval(timerRef.current);
      if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
      streamRef.current?.getTracks().forEach((t) => t.stop());
    },
    []
  );

  return { recording, elapsed, start, stop };
}
