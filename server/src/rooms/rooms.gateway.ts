import {
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { RoomsService } from './rooms.service';
import {
  OfferDto,
  AnswerDto,
  IceCandidateDto,
  SendMessageDto,
} from './dto/webrtc-signaling.dto';

@WebSocketGateway({
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
})
export class RoomsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(private readonly roomsService: RoomsService) {}

  // Mapping to track user -> room/id for disconnect handling
  private userRoomMap = new Map<string, { roomId: string; userId: string }>();

  handleConnection(client: Socket) {
    console.log('User connected:', client.id);
  }

  handleDisconnect(client: Socket) {
    const info = this.userRoomMap.get(client.id);
    if (info) {
      const { roomId, userId } = info;
      console.log(`User ${userId} disconnected from room ${roomId}`);
      client.to(roomId).emit('user-disconnected', userId);
      this.roomsService.removeUserFromRoom(roomId, userId);
      this.userRoomMap.delete(client.id);
    }
  }

  @SubscribeMessage('join-room')
  async handleJoinRoom(
    @MessageBody() data: { roomId: string; userId: string; username: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { roomId, userId, username } = data;

    // Check if user is already in a room (handle multi-tab)
    for (const [socketId, info] of this.userRoomMap.entries()) {
      if (info.userId === userId) {
        console.log(
          `User ${userId} already connected. Disconnecting old socket ${socketId}`,
        );
        const oldSocket = this.server.sockets.sockets.get(socketId);
        if (oldSocket) {
          oldSocket.emit('error', {
            message: 'You have opened the room in another tab.',
          });
          oldSocket.disconnect(true);
        }
        this.userRoomMap.delete(socketId);
        // We don't break here just in case there are multiple ghosts, though unlikely
      }
    }

    await client.join(roomId);
    await client.join(userId);
    console.log(`User ${userId} joined room ${roomId}`);

    this.roomsService.addUserToRoom(roomId, userId);
    this.userRoomMap.set(client.id, { roomId, userId });

    client.to(roomId).emit('user-connected', { userId, username });
  }

  @SubscribeMessage('offer')
  handleOffer(@MessageBody() payload: OfferDto) {
    this.server.to(payload.target).emit('offer', payload);
  }

  @SubscribeMessage('answer')
  handleAnswer(@MessageBody() payload: AnswerDto) {
    this.server.to(payload.target).emit('answer', payload);
  }

  @SubscribeMessage('ice-candidate')
  handleIceCandidate(@MessageBody() incoming: IceCandidateDto) {
    this.server.to(incoming.target).emit('ice-candidate', incoming);
  }

  @SubscribeMessage('send-message')
  handleSendMessage(
    @MessageBody() payload: SendMessageDto,
    @ConnectedSocket() client: Socket,
  ) {
    const { roomId, message } = payload;
    client.to(roomId).emit('chat-message', message);
  }
}
