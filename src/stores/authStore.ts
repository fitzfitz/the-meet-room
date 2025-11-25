import { create } from "zustand";
import { persist } from "zustand/middleware";
import { v4 as uuidv4 } from "uuid";

interface AuthState {
  userId: string;
  username: string;
  setUsername: (name: string) => void;
  login: (name: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      userId: "",
      username: "",
      setUsername: (name) => set({ username: name }),
      login: (name: string) => set({ username: name, userId: uuidv4() }),
    }),
    {
      name: "auth-storage",
    }
  )
);
