import { Injectable } from '@nestjs/common';

@Injectable()
export class RoomsService {
  private rooms = new Map<string, Set<string>>(); // roomId -> Set<userId>

  validateJoin(roomId: string, userId: string): boolean {
    // In a real app, check if room exists, is full, etc.
    // For now, just return true.
    return true;
  }

  addUserToRoom(roomId: string, userId: string) {
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, new Set());
    }
    const room = this.rooms.get(roomId);
    if (room) {
      room.add(userId);
    }
  }

  removeUserFromRoom(roomId: string, userId: string) {
    const room = this.rooms.get(roomId);
    if (room) {
      room.delete(userId);
      if (room.size === 0) {
        this.rooms.delete(roomId);
      }
    }
  }
}
