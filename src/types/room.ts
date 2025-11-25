export interface Peer {
  connection: RTCPeerConnection;
  id: string;
}

export interface RemoteStream {
  id: string;
  stream: MediaStream;
  username: string;
}

export interface SignalingPayload {
  sender: string;
  senderUsername?: string;
  sdp: RTCSessionDescriptionInit;
}

export interface IceCandidatePayload {
  sender: string;
  candidate: RTCIceCandidateInit;
}

export type LayoutMode = "auto" | "sidebar";
