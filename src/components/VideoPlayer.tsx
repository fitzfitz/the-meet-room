import React, { useEffect, useRef } from "react";
import { MicOff } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface VideoPlayerProps {
  stream?: MediaStream;
  muted?: boolean;
  isLocal?: boolean;
  username?: string;
  isAudioEnabled?: boolean;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({
  stream,
  muted = false,
  isLocal = false,
  username = "User",
  isAudioEnabled = true,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      console.log(
        `VideoPlayer: Attaching stream to video element (isLocal: ${isLocal})`,
        stream.id
      );
      videoRef.current.srcObject = stream;
    } else if (!stream) {
      console.log(`VideoPlayer: No stream provided (isLocal: ${isLocal})`);
    }
  }, [stream, isLocal]);

  return (
    <div className="relative w-full h-full bg-card rounded-xl overflow-hidden border border-border shadow-lg group">
      {stream ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={muted || isLocal} // Always mute local video to prevent feedback
          className={cn(
            "w-full h-full object-cover",
            isLocal && "scale-x-[-1]"
          )}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-muted">
          <Avatar className="h-20 w-20">
            <AvatarFallback className="text-2xl bg-primary/10 text-primary">
              {username?.slice(0, 2).toUpperCase() || "US"}
            </AvatarFallback>
          </Avatar>
        </div>
      )}

      {/* Overlay Info */}
      <div className="absolute bottom-4 left-4 bg-background/80 backdrop-blur-md px-3 py-1.5 rounded-lg flex items-center gap-2 text-foreground text-sm font-medium border border-border/50">
        <span>
          {username} {isLocal && "(You)"}
        </span>
        {!isAudioEnabled && <MicOff className="w-4 h-4 text-destructive" />}
      </div>

      {/* Active Speaker Indicator */}
      {isAudioEnabled && !isLocal && (
        <div className="absolute top-4 right-4 w-3 h-3 bg-green-500 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.5)] ring-2 ring-background" />
      )}
    </div>
  );
};

export default VideoPlayer;
