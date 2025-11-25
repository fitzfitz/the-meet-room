export class OfferDto {
  target: string;
  offer: RTCSessionDescriptionInit;
  userId: string;
  username?: string;
}

export class AnswerDto {
  target: string;
  answer: RTCSessionDescriptionInit;
  userId: string;
}

export class IceCandidateDto {
  target: string;
  candidate: RTCIceCandidateInit;
  userId: string;
}

export class SendMessageDto {
  roomId: string;
  message: {
    userId: string;
    username: string;
    text: string;
    timestamp: number;
  };
}
