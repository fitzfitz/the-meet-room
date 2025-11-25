import { useState, useEffect, useCallback } from "react";
import { socket } from "../services/socket";
import type { ChatMessage } from "../types/chat";
import { v4 as uuidv4 } from "uuid";

interface UseChatProps {
  roomId: string;
  userId: string;
  username: string;
}

export const useChat = ({ roomId, userId, username }: UseChatProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);

  const sendMessage = useCallback(
    (content: string) => {
      const message: ChatMessage = {
        id: uuidv4(),
        senderId: userId,
        senderName: username,
        content,
        timestamp: Date.now(),
        isLocal: true,
      };

      // Optimistic update
      setMessages((prev) => [...prev, message]);

      socket.emit("send-message", { roomId, message });
    },
    [roomId, userId, username]
  );

  const handleReceiveMessage = useCallback(
    (message: ChatMessage) => {
      // Avoid duplicating local messages if the server broadcasts back to sender
      if (message.senderId !== userId) {
        setMessages((prev) => [...prev, { ...message, isLocal: false }]);
        if (!isOpen) {
          setHasUnread(true);
        }
      }
    },
    [userId, isOpen]
  );

  useEffect(() => {
    socket.on("chat-message", handleReceiveMessage);

    return () => {
      socket.off("chat-message", handleReceiveMessage);
    };
  }, [handleReceiveMessage]);

  const toggleChat = useCallback(() => {
    setIsOpen((prev) => {
      if (!prev) setHasUnread(false);
      return !prev;
    });
  }, []);

  return {
    messages,
    sendMessage,
    isOpen,
    toggleChat,
    hasUnread,
  };
};
