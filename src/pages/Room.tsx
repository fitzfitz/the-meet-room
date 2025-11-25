import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useParams, useNavigate } from "react-router-dom";
import { socket } from "../services/socket";
import VideoPlayer from "../components/VideoPlayer";
import Controls from "../components/Controls";
import ChatPanel from "../components/Chat/ChatPanel";
import { useAuthStore } from "../stores/authStore";
import { useConnectRoom } from "../hooks/useRoom";
import { useMediaStream } from "../hooks/useMediaStream";
import { useWebRTC } from "../hooks/useWebRTC";
import { useChat } from "../hooks/useChat";
import { X } from "lucide-react";
import type { LayoutMode } from "../types/room";

const Room: React.FC = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { userId, username } = useAuthStore();
  const { mutateAsync: connectRoom } = useConnectRoom();
  const [isConnected, setIsConnected] = useState(socket.connected);
  const [layout, setLayout] = useState<LayoutMode>("auto");
  const [fullScreenStream, setFullScreenStream] = useState<{
    stream: MediaStream;
    username: string;
  } | null>(null);

  const {
    localStream,
    isAudioEnabled,
    isVideoEnabled,
    isScreenSharing,
    initStream,
    toggleAudio,
    toggleVideo,
    startScreenShare,
    stopScreenShare,
  } = useMediaStream();

  const { remoteStreams, replaceTrack } = useWebRTC({
    userId,
    username,
    localStream,
  });

  const {
    messages,
    sendMessage,
    isOpen: isChatOpen,
    toggleChat,
    hasUnread,
  } = useChat({
    roomId: roomId!,
    userId,
    username,
  });

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        await initStream();

        if (!mounted) return;

        await connectRoom({ roomId: roomId!, userId, username });

        if (!mounted) return;

        if (!socket.connected) {
          socket.connect();
          socket.emit("join-room", { roomId, userId, username });
        }
      } catch (err) {
        console.error("Error connecting to room:", err);
      }
    };

    init();

    return () => {
      mounted = false;
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, userId, username]);

  useEffect(() => {
    const onConnect = () => setIsConnected(true);
    const onDisconnect = () => setIsConnected(false);

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, []);

  const handleScreenShare = () => {
    if (isScreenSharing) {
      stopScreenShare((track) => replaceTrack(track));
    } else {
      startScreenShare((track) => replaceTrack(track));
    }
  };

  const leaveRoom = () => {
    navigate("/");
  };

  const toggleLayout = () => {
    setLayout((prev) => (prev === "auto" ? "sidebar" : "auto"));
  };

  const handleDoubleClick = (stream: MediaStream, username: string) => {
    if (fullScreenStream) {
      setFullScreenStream(null);
    } else {
      setFullScreenStream({ stream, username });
    }
  };

  const allStreams = [
    ...(localStream
      ? [
          {
            id: "local",
            stream: localStream,
            username: username || "User",
            isLocal: true,
          },
        ]
      : []),
    ...remoteStreams.map((s) => ({ ...s, isLocal: false })),
  ];

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      {/* Connection Status Bar */}
      {!isConnected && (
        <div className="bg-destructive/10 text-destructive text-center py-2 text-sm font-medium border-b border-destructive/20 shrink-0">
          ⚠️ Disconnected from signaling server.
        </div>
      )}
      {/* Full Screen Overlay */}
      {fullScreenStream && (
        <div className="fixed inset-0 z-[60] bg-background flex items-center justify-center">
          <div className="absolute top-4 right-4 z-[70]">
            <button
              onClick={() => setFullScreenStream(null)}
              className="p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="w-full h-full p-4">
            <VideoPlayer
              stream={fullScreenStream.stream}
              username={fullScreenStream.username}
              isLocal={fullScreenStream.username.includes("(You)")}
            />
          </div>
        </div>
      )}

      {/* Middle Section (Videos + Chat) */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Video Area */}
        <motion.div
          layout
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="flex-1 flex flex-col relative overflow-hidden"
        >
          <div className="flex-1 p-4 overflow-y-auto">
            {allStreams.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center animate-pulse">
                  <span className="text-4xl">👋</span>
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold tracking-tight">
                    Waiting for others...
                  </h2>
                  <p className="text-muted-foreground max-w-xs mx-auto">
                    Share the room ID: {roomId}
                  </p>
                </div>
              </div>
            ) : layout === "auto" ? (
              // Auto Grid Layout
              <motion.div
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={`grid gap-4 h-full w-full place-content-center ${
                  allStreams.length === 1
                    ? "grid-cols-1"
                    : allStreams.length <= 4
                    ? "grid-cols-2"
                    : "grid-cols-3"
                }`}
              >
                <AnimatePresence mode="popLayout">
                  {allStreams.map((s) => (
                    <motion.div
                      layout
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      key={s.id}
                      className="aspect-video w-full max-h-full shadow-lg rounded-xl overflow-hidden border border-border/50 bg-card relative group"
                      onDoubleClick={() =>
                        handleDoubleClick(s.stream, s.username)
                      }
                    >
                      <VideoPlayer
                        stream={s.stream}
                        username={s.username}
                        isLocal={s.isLocal}
                        muted={s.isLocal}
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors pointer-events-none" />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            ) : (
              // Sidebar Layout
              <motion.div
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex h-full gap-4"
              >
                {/* Featured Video */}
                <div className="flex-1 h-full shadow-2xl rounded-2xl overflow-hidden border border-border/50 bg-card relative group">
                  {remoteStreams.length > 0 ? (
                    <div
                      className="w-full h-full"
                      onDoubleClick={() =>
                        handleDoubleClick(
                          remoteStreams[0].stream,
                          remoteStreams[0].username
                        )
                      }
                    >
                      <VideoPlayer
                        stream={remoteStreams[0].stream}
                        username={remoteStreams[0].username}
                      />
                    </div>
                  ) : (
                    <div
                      className="w-full h-full"
                      onDoubleClick={() =>
                        localStream &&
                        handleDoubleClick(localStream, username || "User")
                      }
                    >
                      <VideoPlayer
                        stream={localStream || undefined}
                        username={username || "User"}
                        isLocal={true}
                        muted={true}
                      />
                    </div>
                  )}
                </div>

                {/* Sidebar List */}
                <div className="w-64 flex flex-col gap-4 overflow-y-auto pr-2">
                  <AnimatePresence mode="popLayout">
                    {allStreams
                      .filter(
                        (s) =>
                          remoteStreams.length === 0 ||
                          s.id !== remoteStreams[0].id
                      )
                      .map((s) => (
                        <motion.div
                          layout
                          initial={{ x: 20, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          exit={{ x: 20, opacity: 0 }}
                          key={s.id}
                          className="aspect-video w-full shrink-0 shadow-md rounded-lg overflow-hidden border border-border/50 bg-card cursor-pointer hover:ring-2 ring-primary/50 transition-all"
                          onClick={() => {
                            // Optional: Click to swap to featured
                          }}
                          onDoubleClick={() =>
                            handleDoubleClick(s.stream, s.username)
                          }
                        >
                          <VideoPlayer
                            stream={s.stream}
                            username={s.username}
                            isLocal={s.isLocal}
                            muted={s.isLocal}
                          />
                        </motion.div>
                      ))}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Chat Panel (Pushes content) */}
        <AnimatePresence mode="wait">
          {isChatOpen && (
            <ChatPanel
              isOpen={isChatOpen}
              onClose={toggleChat}
              messages={messages}
              onSendMessage={sendMessage}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Controls Bar (Footer) */}
      <div className="h-20 shrink-0 border-t border-border bg-background z-50 relative">
        <Controls
          isAudioEnabled={isAudioEnabled}
          isVideoEnabled={isVideoEnabled}
          isScreenSharing={isScreenSharing}
          isChatOpen={isChatOpen}
          hasUnreadMessages={hasUnread}
          layout={layout}
          onToggleAudio={toggleAudio}
          onToggleVideo={toggleVideo}
          onToggleScreenShare={handleScreenShare}
          onToggleChat={toggleChat}
          onToggleLayout={toggleLayout}
          onLeave={leaveRoom}
          roomId={roomId || ""}
        />
      </div>
    </div>
  );
};

export default Room;
