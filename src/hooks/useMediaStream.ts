import { useState, useRef, useEffect, useCallback } from "react";

interface UseMediaStreamProps {
  onStreamReady?: (stream: MediaStream) => void;
  onError?: (error: Error) => void;
}

export const useMediaStream = ({
  onStreamReady,
  onError,
}: UseMediaStreamProps = {}) => {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);

  const localStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);

  const initStream = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      // Disable tracks by default
      stream.getAudioTracks().forEach((track) => (track.enabled = false));
      stream.getVideoTracks().forEach((track) => (track.enabled = false));

      setLocalStream(stream);
      localStreamRef.current = stream;
      if (onStreamReady) onStreamReady(stream);
    } catch (err) {
      console.error("Error accessing media devices:", err);
      if (onError) onError(err as Error);
    }
  }, [onStreamReady, onError]);

  const toggleAudio = useCallback(() => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioEnabled(audioTrack.enabled);
      }
    }
  }, []);

  const toggleVideo = useCallback(() => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoEnabled(videoTrack.enabled);
      }
    }
  }, []);

  const stopScreenShare = useCallback(
    (onTrackChange?: (track: MediaStreamTrack) => void) => {
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((t) => t.stop());
        screenStreamRef.current = null;
      }

      if (localStreamRef.current) {
        const videoTrack = localStreamRef.current.getVideoTracks()[0];
        if (onTrackChange) onTrackChange(videoTrack);
        // Restore local preview
        setLocalStream(
          new MediaStream([
            videoTrack,
            ...localStreamRef.current.getAudioTracks(),
          ])
        );
      }
      setIsScreenSharing(false);
    },
    []
  );

  const startScreenShare = useCallback(
    async (onTrackChange: (track: MediaStreamTrack) => void) => {
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
        });
        screenStreamRef.current = stream;
        const videoTrack = stream.getVideoTracks()[0];

        videoTrack.onended = () => {
          stopScreenShare(onTrackChange);
        };

        onTrackChange(videoTrack);
        setIsScreenSharing(true);

        // Update local stream for preview
        if (localStreamRef.current) {
          const newStream = new MediaStream([
            videoTrack,
            ...localStreamRef.current.getAudioTracks(),
          ]);
          setLocalStream(newStream);
        }
      } catch (err) {
        console.error("Error sharing screen:", err);
      }
    },
    [stopScreenShare]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      localStreamRef.current?.getTracks().forEach((track) => track.stop());
      screenStreamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  return {
    localStream,
    isAudioEnabled,
    isVideoEnabled,
    isScreenSharing,
    initStream,
    toggleAudio,
    toggleVideo,
    startScreenShare,
    stopScreenShare,
  };
};
