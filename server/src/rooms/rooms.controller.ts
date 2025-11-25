import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { RoomsService } from './rooms.service';
import { JoinRoomDto } from './dto/join-room.dto';

@Controller('rooms')
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Post('connect')
  @HttpCode(HttpStatus.OK)
  connect(@Body() joinRoomDto: JoinRoomDto) {
    const { roomId, userId, username } = joinRoomDto;
    const isValid = this.roomsService.validateJoin(roomId, userId);
    return { success: isValid, roomId, userId, username };
  }
}
