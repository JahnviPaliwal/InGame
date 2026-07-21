import { useEffect, useRef, useState } from "react";
import { Camera, RotateCcw } from "lucide-react";
import Button from "../common/Button";
import Modal from "../common/Modal";

export default function CameraCaptureModal({ isOpen, onClose, onCapture }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [photo, setPhoto] = useState(null); // data URL preview
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    navigator.mediaDevices
      .getUserMedia({ video: true })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch(() => setError("Couldn't access your camera. Check your browser's permission settings."));

    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setPhoto(null);
      setError("");
    };
  }, [isOpen]);

  function takePhoto() {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    setPhoto(canvas.toDataURL("image/jpeg", 0.9));
  }

  function retake() {
    setPhoto(null);
  }

  function confirm() {
    // Convert the data URL back into a File so it goes through the same
    // upload path as any gallery-picked file.
    fetch(photo)
      .then((r) => r.blob())
      .then((blob) => {
        const file = new File([blob], `photo-${Date.now()}.jpg`, { type: "image/jpeg" });
        onCapture(file);
        onClose();
      });
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Take a photo" size="sm">
      {error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
            {photo ? (
              <img src={photo} alt="Captured" className="h-full w-full object-cover" />
            ) : (
              <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover" />
            )}
          </div>

          {photo ? (
            <div className="flex gap-2">
              <Button variant="outline" onClick={retake}>
                <RotateCcw size={16} /> Retake
              </Button>
              <Button onClick={confirm}>Send photo</Button>
            </div>
          ) : (
            <Button onClick={takePhoto}>
              <Camera size={16} /> Capture
            </Button>
          )}
        </div>
      )}
    </Modal>
  );
}
