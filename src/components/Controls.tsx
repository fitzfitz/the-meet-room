import React from "react";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Monitor,
  PhoneOff,
  Copy,
  LayoutGrid,
  Sidebar,
  MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ThemeToggle } from "./ThemeToggle";
import { cn } from "@/lib/utils";
import type { LayoutMode } from "@/types/room";

interface ControlsProps {
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
  isScreenSharing: boolean;
  isChatOpen: boolean;
  hasUnreadMessages: boolean;
  layout: LayoutMode;
  onToggleAudio: () => void;
  onToggleVideo: () => void;
  onToggleScreenShare: () => void;
  onToggleChat: () => void;
  onToggleLayout: () => void;
  onLeave: () => void;
  roomId: string;
}

const Controls: React.FC<ControlsProps> = ({
  isAudioEnabled,
  isVideoEnabled,
  isScreenSharing,
  isChatOpen,
  hasUnreadMessages,
  layout,
  onToggleAudio,
  onToggleVideo,
  onToggleScreenShare,
  onToggleChat,
  onToggleLayout,
  onLeave,
  roomId,
}) => {
  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
  };

  return (
    <TooltipProvider>
      <div className="fixed bottom-0 left-0 right-0 h-20 bg-background/80 backdrop-blur-xl border-t border-border flex items-center justify-center gap-4 px-4 z-50">
        <div className="absolute left-6 text-muted-foreground text-sm hidden md:flex items-center gap-2">
          <span>{roomId}</span>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={copyLink}
                className="h-8 w-8"
              >
                <Copy className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Copy Link</TooltipContent>
          </Tooltip>
        </div>

        <ControlBtn
          onClick={onToggleAudio}
          isActive={isAudioEnabled}
          activeIcon={<Mic className="w-5 h-5" />}
          inactiveIcon={<MicOff className="w-5 h-5" />}
          label={isAudioEnabled ? "Mute" : "Unmute"}
          danger={!isAudioEnabled}
        />

        <ControlBtn
          onClick={onToggleVideo}
          isActive={isVideoEnabled}
          activeIcon={<Video className="w-5 h-5" />}
          inactiveIcon={<VideoOff className="w-5 h-5" />}
          label={isVideoEnabled ? "Stop Video" : "Start Video"}
          danger={!isVideoEnabled}
        />

        <ControlBtn
          onClick={onToggleScreenShare}
          isActive={isScreenSharing}
          activeIcon={<Monitor className="w-5 h-5 text-primary" />}
          inactiveIcon={<Monitor className="w-5 h-5" />}
          label="Share Screen"
          activeClass="bg-primary/10 text-primary hover:bg-primary/20"
        />

        <ControlBtn
          onClick={onToggleChat}
          isActive={isChatOpen}
          activeIcon={
            <div className="relative">
              <MessageSquare className="w-5 h-5 text-primary" />
              {hasUnreadMessages && !isChatOpen && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-background" />
              )}
            </div>
          }
          inactiveIcon={
            <div className="relative">
              <MessageSquare className="w-5 h-5" />
              {hasUnreadMessages && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-background" />
              )}
            </div>
          }
          label={isChatOpen ? "Close Chat" : "Open Chat"}
          activeClass="bg-primary/10 text-primary hover:bg-primary/20"
        />

        <ControlBtn
          onClick={onToggleLayout}
          isActive={layout === "sidebar"}
          activeIcon={<Sidebar className="w-5 h-5" />}
          inactiveIcon={<LayoutGrid className="w-5 h-5" />}
          label={
            layout === "sidebar"
              ? "Switch to Grid View"
              : "Switch to Sidebar View"
          }
        />

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={onLeave}
                variant="destructive"
                size="icon"
                className="h-12 w-12 rounded-2xl shadow-lg shadow-destructive/25"
              >
                <PhoneOff className="w-6 h-6" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>End Call</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </TooltipProvider>
  );
};

interface ControlBtnProps {
  onClick: () => void;
  isActive: boolean;
  activeIcon: React.ReactNode;
  inactiveIcon: React.ReactNode;
  label: string;
  danger?: boolean;
  activeClass?: string;
}

const ControlBtn: React.FC<ControlBtnProps> = ({
  onClick,
  isActive,
  activeIcon,
  inactiveIcon,
  label,
  danger,
  activeClass,
}) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <Button
        onClick={onClick}
        variant={danger ? "secondary" : "secondary"}
        size="icon"
        className={cn(
          "h-12 w-12 rounded-2xl transition-all duration-200",
          danger &&
            "bg-destructive/10 text-destructive hover:bg-destructive/20",
          activeClass
        )}
      >
        {isActive ? activeIcon : inactiveIcon}
      </Button>
    </TooltipTrigger>
    <TooltipContent>{label}</TooltipContent>
  </Tooltip>
);

export default Controls;
