const API_URL =
  import.meta.env.VITE_SERVER_URL || `https://${window.location.hostname}:3000`;

export const api = {
  connectRoom: async (roomId: string, userId: string, username: string) => {
    const response = await fetch(`${API_URL}/api/v1/rooms/connect`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ roomId, userId, username }),
    });

    if (!response.ok) {
      throw new Error("Failed to connect to room");
    }

    return response.json();
  },
};
