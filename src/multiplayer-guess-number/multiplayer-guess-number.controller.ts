import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBody,
  ApiResponse,
} from '@nestjs/swagger';
import { MultiplayerGuessNumberService } from './multiplayer-guess-number.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { JoinToRoomDto } from './dto/join-to-room.dto';
import { StartGameDto } from './dto/start-game.dto';
import { GuessDto } from './dto/guess.dto';
import { ResponseRoomDto } from './dto/response-room.dto';

@ApiTags('multiplayer-guess-number')
@Controller('multiplayer-guess-number')
export class MultiplayerGuessNumberController {
  constructor(
    private readonly multiplayerGuessNumberService: MultiplayerGuessNumberService,
  ) {}

  @Post('create-room')
  @ApiOperation({ summary: 'Create a room for the multiplayer game' })
  @ApiBody({ type: CreateRoomDto })
  @ApiResponse({
    status: 200,
    description: 'Room information',
    type: ResponseRoomDto,
  })
  async createRoom(@Body() createRoomDto: CreateRoomDto) {
    const room =
      await this.multiplayerGuessNumberService.createRoom(createRoomDto);
    return room;
  }

  @Get('room/:roomId')
  @ApiOperation({ summary: 'Get room information' })
  @ApiParam({ name: 'roomId', type: 'string', description: 'Room UUID' })
  @ApiResponse({
    status: 200,
    description: 'Room information',
    type: ResponseRoomDto,
  })
  async getRoom(
    @Param('roomId', new ParseUUIDPipe({ version: '4' })) roomId: string,
  ) {
    const room = await this.multiplayerGuessNumberService.getRoom(roomId);
    return room;
  }

  @Post('room/:roomId/join')
  @ApiOperation({
    summary: 'Join a room',
    deprecated: true,
    description: 'This endpoint is deprecated. Use WebSocket instead.',
  })
  @ApiParam({ name: 'roomId', type: 'string', description: 'Room UUID' })
  @ApiBody({ type: JoinToRoomDto })
  @ApiResponse({ status: 200, description: 'Player joined the room' })
  async joinRoom(
    @Body() joinToRoomDto: JoinToRoomDto,
    @Param('roomId', new ParseUUIDPipe({ version: '4' })) roomId: string,
  ) {
    return this.multiplayerGuessNumberService.joinRoom(
      joinToRoomDto.userId,
      roomId,
    );
  }

  @Post('room/:roomId/start')
  @ApiOperation({
    summary: 'Start the game in the room',
    deprecated: true,
    description: 'This endpoint is deprecated. Use WebSocket instead.',
  })
  @ApiParam({ name: 'roomId', type: 'string', description: 'Room UUID' })
  @ApiBody({ type: StartGameDto })
  @ApiResponse({ status: 200, description: 'Game started' })
  async startGame(
    @Body() startGameDto: StartGameDto,
    @Param('roomId', new ParseUUIDPipe({ version: '4' })) roomId: string,
  ) {
    return this.multiplayerGuessNumberService.startGame(roomId, startGameDto);
  }

  @Post('room/:roomId/guess')
  @ApiOperation({
    summary: 'Make an attempt to guess the number',
    deprecated: true,
    description: 'This endpoint is deprecated. Use WebSocket instead.',
  })
  @ApiParam({ name: 'roomId', type: 'string', description: 'Room UUID' })
  @ApiBody({ type: GuessDto })
  @ApiResponse({ status: 200, description: 'Attempt result' })
  async setGuess(
    @Body() guessDto: GuessDto,
    @Param('roomId', new ParseUUIDPipe({ version: '4' })) roomId: string,
  ) {
    return this.multiplayerGuessNumberService.setGuess({
      ...guessDto,
      roomId,
    });
  }
}
