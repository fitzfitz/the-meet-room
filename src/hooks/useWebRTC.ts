import { useEffect, useRef, useState, useCallback } from "react";
import { socket } from "../services/socket";
import type {
  Peer,
  RemoteStream,
  SignalingPayload,
  IceCandidatePayload,
} from "../types/room";

const ICE_SERVERS = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:global.stun.twilio.com:3478" },
  ],
};

interface UseWebRTCProps {
  userId: string;
  username: string;
  localStream: MediaStream | null;
}

export const useWebRTC = ({
  userId,
  username,
  localStream,
}: UseWebRTCProps) => {
  const [remoteStreams, setRemoteStreams] = useState<RemoteStream[]>([]);
  const peersRef = useRef<Peer[]>([]);
  const localStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    localStreamRef.current = localStream;
  }, [localStream]);

  const replaceTrack = useCallback((newTrack: MediaStreamTrack) => {
    peersRef.current.forEach((peer) => {
      const sender = peer.connection
        .getSenders()
        .find((s) => s.track?.kind === "video");
      if (sender) {
        sender.replaceTrack(newTrack);
      }
    });
  }, []);

  const createPeer = useCallback(
    (targetId: string, targetUsername?: string) => {
      const peer = new RTCPeerConnection(ICE_SERVERS);

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          peer.addTrack(track, localStreamRef.current!);
        });
      }

      peer.oniceconnectionstatechange = () => {
        console.log(
          `ICE Connection State (${targetId}):`,
          peer.iceConnectionState
        );
      };

      peer.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit("ice-candidate", {
            target: targetId,
            candidate: event.candidate,
            sender: userId,
          });
        }
      };

      peer.ontrack = (event) => {
        setRemoteStreams((prev) => {
          if (prev.some((s) => s.id === targetId)) return prev;
          return [
            ...prev,
            {
              id: targetId,
              stream: event.streams[0],
              username: targetUsername || `User ${targetId.slice(0, 4)}`,
            },
          ];
        });
      };

      peersRef.current.push({ connection: peer, id: targetId });
      return peer;
    },
    [userId]
  );

  const handleUserConnected = useCallback(
    async (payload: { userId: string; username: string } | string) => {
      const targetId = typeof payload === "string" ? payload : payload.userId;
      const targetUsername =
        typeof payload === "string" ? undefined : payload.username;

      console.log("User connected:", targetId, targetUsername);
      const peer = createPeer(targetId, targetUsername);

      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);

      socket.emit("offer", {
        target: targetId,
        sender: userId,
        senderUsername: username,
        sdp: offer,
      });
    },
    [createPeer, userId, username]
  );

  const handleOffer = useCallback(
    async (payload: SignalingPayload) => {
      console.log(
        "Received offer from:",
        payload.sender,
        payload.senderUsername
      );
      const peer = createPeer(payload.sender, payload.senderUsername);

      await peer.setRemoteDescription(new RTCSessionDescription(payload.sdp));
      const answer = await peer.createAnswer();
      await peer.setLocalDescription(answer);

      socket.emit("answer", {
        target: payload.sender,
        sender: userId,
        senderUsername: username,
        sdp: answer,
      });
    },
    [createPeer, userId, username]
  );

  const handleAnswer = useCallback(async (payload: SignalingPayload) => {
    console.log(
      "Received answer from:",
      payload.sender,
      payload.senderUsername
    );
    const peerObj = peersRef.current.find((p) => p.id === payload.sender);
    if (peerObj) {
      await peerObj.connection.setRemoteDescription(
        new RTCSessionDescription(payload.sdp)
      );

      // Update remote stream with username if we have it
      if (payload.senderUsername) {
        setRemoteStreams((prev) =>
          prev.map((s) =>
            s.id === payload.sender && s.username.startsWith("User")
              ? { ...s, username: payload.senderUsername! }
              : s
          )
        );
      }
    }
  }, []);

  const handleIceCandidate = useCallback(
    async (payload: IceCandidatePayload) => {
      const peerObj = peersRef.current.find((p) => p.id === payload.sender);
      if (peerObj && payload.candidate) {
        try {
          await peerObj.connection.addIceCandidate(
            new RTCIceCandidate(payload.candidate)
          );
        } catch (e) {
          console.error("Error adding ice candidate", e);
        }
      }
    },
    []
  );

  const handleUserDisconnected = useCallback((id: string) => {
    console.log("User disconnected:", id);
    const peerObj = peersRef.current.find((p) => p.id === id);
    if (peerObj) {
      peerObj.connection.close();
    }
    peersRef.current = peersRef.current.filter((p) => p.id !== id);
    setRemoteStreams((prev) => prev.filter((s) => s.id !== id));
  }, []);

  useEffect(() => {
    socket.on("user-connected", handleUserConnected);
    socket.on("offer", handleOffer);
    socket.on("answer", handleAnswer);
    socket.on("ice-candidate", handleIceCandidate);
    socket.on("user-disconnected", handleUserDisconnected);

    return () => {
      socket.off("user-connected", handleUserConnected);
      socket.off("offer", handleOffer);
      socket.off("answer", handleAnswer);
      socket.off("ice-candidate", handleIceCandidate);
      socket.off("user-disconnected", handleUserDisconnected);

      peersRef.current.forEach((p) => p.connection.close());
      peersRef.current = [];
    };
  }, [
    handleUserConnected,
    handleOffer,
    handleAnswer,
    handleIceCandidate,
    handleUserDisconnected,
  ]);

  return {
    remoteStreams,
    replaceTrack,
  };
};
