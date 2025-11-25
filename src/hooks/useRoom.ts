import { useMutation } from "@tanstack/react-query";
import { api } from "../services/api";

export const useConnectRoom = () => {
  return useMutation({
    mutationFn: ({
      roomId,
      userId,
      username,
    }: {
      roomId: string;
      userId: string;
      username: string;
    }) => api.connectRoom(roomId, userId, username),
  });
};
