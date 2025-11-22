import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';
import {
  forwardRef,
  Inject,
  Logger,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { MultiplayerGuessNumberService } from './multiplayer-guess-number.service';
import { JoinToRoomDto } from './dto/join-to-room.dto';
import { StartGameDto } from './dto/start-game.dto';
import { GuessDto } from './dto/guess.dto';

type StartGamePayload = StartGameDto & { roomId: string };
type GuessPayload = GuessDto & { roomId: string };

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: 'multiplayer-guess-number',
})
export class MultiplayerGuessNumberGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  private readonly server: Server;

  private readonly logger = new Logger(MultiplayerGuessNumberGateway.name);

  constructor(
    @Inject(forwardRef(() => MultiplayerGuessNumberService))
    private readonly multiplayerGuessNumberService: MultiplayerGuessNumberService,
  ) {}

  handleConnection(client: Socket) {
    this.logger.debug(`Client connected ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.debug(`Client disconnected ${client.id}`);
  }

  broadcastGuess(payload: {
    roomId: string;
    userId: string;
    result: string;
    guess: number;
  }) {
    this.server.to(payload.roomId).emit('guessResult', payload);
  }

  @SubscribeMessage('joinRoom')
  @UsePipes(
    new ValidationPipe({
      exceptionFactory: (errors) => new WsException(errors),
    }),
  )
  async handleJoinRoom(
    @MessageBody() payload: JoinToRoomDto,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const room = await this.multiplayerGuessNumberService.joinRoom(
        payload.userId,
        payload.roomId,
      );
      await client.join(room.id);
      this.server.to(room.id).emit('roomUpdated', room);
      return room;
    } catch (error) {
      client.emit('roomError', {
        message: error instanceof Error ? error.message : 'Unexpected error',
        type: error instanceof Error ? error.name : 'Error',
        context: { action: 'joinRoom' },
      });
    }
  }

  @SubscribeMessage('startGame')
  @UsePipes(
    new ValidationPipe({
      exceptionFactory: (errors) => new WsException(errors),
    }),
  )
  async handleStartGame(
    @MessageBody() payload: StartGamePayload,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const gameState = await this.multiplayerGuessNumberService.startGame(
        payload.roomId,
        payload,
      );
      this.server
        .to(payload.roomId)
        .emit('gameStarted', { roomId: payload.roomId, state: gameState });
      return gameState;
    } catch (error) {
      client.emit('roomError', {
        message: error instanceof Error ? error.message : 'Unexpected error',
        type: error instanceof Error ? error.name : 'Error',
        context: { action: 'startGame' },
      });
      throw error;
    }
  }

  @SubscribeMessage('guess')
  @UsePipes(
    new ValidationPipe({
      exceptionFactory: (errors) => new WsException(errors),
    }),
  )
  async handleGuess(
    @MessageBody() payload: GuessPayload,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const response =
        await this.multiplayerGuessNumberService.setGuess(payload);
      this.server.to(payload.roomId).emit('guessResult', {
        roomId: payload.roomId,
        userId: payload.userId,
        result: response.result,
        guess: response.guess,
      });
      return response;
    } catch (error) {
      client.emit('roomError', {
        message: error instanceof Error ? error.message : 'Unexpected error',
        type: error instanceof Error ? error.name : 'Error',
        context: { action: 'guess', userId: payload.userId },
      });
      throw error;
    }
  }
}
