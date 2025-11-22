import { InjectRedis } from '@nestjs-modules/ioredis';
import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import Redis from 'ioredis';
import { Room, RoomGuessesPlay, RoomStatus } from './interfaces/room.interface';
import { CreateRoomDto } from './dto/create-room.dto';
import { GuessDto } from './dto/guess.dto';
import { StartGameDto } from './dto/start-game.dto';
import { MultiplayerGuessNumberGateway } from './multiplayer-guess-number.gateway';

@Injectable()
export class MultiplayerGuessNumberService {
  constructor(
    @InjectRedis() private readonly redis: Redis,
    @Inject(forwardRef(() => MultiplayerGuessNumberGateway))
    private readonly multiplayerGuessNumberGateway: MultiplayerGuessNumberGateway,
  ) {}

  async createRoom({ userId, maxPlayers, playWithBot }: CreateRoomDto) {
    const roomId = randomUUID();
    const players = playWithBot ? [userId, 'bot'] : [userId];

    const room = {
      id: roomId,
      players,
      ownerId: userId,
      maxPlayers,
      status: RoomStatus.WAITING,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Room;

    await this.redis.set(roomId, JSON.stringify(room));

    return room;
  }

  async getRoom(roomId: string) {
    const room = await this.redis.get(roomId);

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    return JSON.parse(room) as Room;
  }

  async joinRoom(userId: string, roomId: string) {
    const room = await this.getRoom(roomId);

    if (room.status !== RoomStatus.WAITING) {
      throw new BadRequestException('Room is started or finished');
    }

    if (room.players.length >= room.maxPlayers) {
      throw new BadRequestException('Room is full');
    }

    if (room.players.includes(userId)) {
      if (room.ownerId === userId) {
        return room;
      }
      throw new BadRequestException('You are already in the room');
    }

    room.players.push(userId);

    await this.redis.set(roomId, JSON.stringify(room));

    return room;
  }

  async startGame(roomId: string, startGameDto: StartGameDto) {
    const room = await this.getRoom(roomId);

    if (room.status !== RoomStatus.WAITING) {
      throw new BadRequestException('Room is not waiting');
    }

    if (room.ownerId !== startGameDto.userId) {
      throw new BadRequestException('You are not the owner of the room');
    }

    const numberToGuess = Math.floor(Math.random() * 100) + 1;

    const roomGuessesPlay: RoomGuessesPlay = {
      guesses: {},
      winnerId: '',
      numberToGuess,
      currentPlayerIndex: 0,
    };

    room.status = RoomStatus.STARTED;
    room.updatedAt = new Date();

    await this.redis
      .multi()
      .set(roomId, JSON.stringify(room))
      .set(`${roomId}:guesses`, JSON.stringify(roomGuessesPlay))
      .exec();

    return roomGuessesPlay;
  }

  async botStep(roomId: string) {
    const numberToGuess = Math.floor(Math.random() * 100) + 1;

    const result = await this.setGuess({
      userId: 'bot',
      guess: numberToGuess,
      roomId,
    });
    this.multiplayerGuessNumberGateway.broadcastGuess({
      roomId,
      userId: 'bot',
      result: result.result,
      guess: result.guess,
    });
    return result;
  }

  async setGuess({ userId, guess, roomId }: GuessDto & { roomId: string }) {
    const room = await this.getRoom(roomId);

    if (room.status !== RoomStatus.STARTED) {
      throw new BadRequestException('Room is not started');
    }

    if (!room.players.includes(userId)) {
      throw new BadRequestException('You are not in the room');
    }

    const roomGuessesPlay = await this.redis.get(`${roomId}:guesses`);

    if (!roomGuessesPlay) {
      throw new BadRequestException('Game not started in this room');
    }

    const roomGuessObj = JSON.parse(roomGuessesPlay) as RoomGuessesPlay;

    const currentPlayerIndex = roomGuessObj.currentPlayerIndex;
    const currentPlayer = room.players[currentPlayerIndex];

    if (currentPlayer !== userId) {
      throw new BadRequestException('It is not your turn');
    }

    if (!roomGuessObj.guesses[userId]) {
      roomGuessObj.guesses[userId] = [];
    }

    const response = { result: '', guess };

    if (guess < roomGuessObj.numberToGuess) {
      response.result = 'greater';
    } else if (guess > roomGuessObj.numberToGuess) {
      response.result = 'less';
    } else {
      response.result = 'equal';
      roomGuessObj.winnerId = userId;
      room.status = RoomStatus.FINISHED;
      room.updatedAt = new Date();
    }

    roomGuessObj.guesses[userId].push({
      userId,
      guess,
      createdAt: new Date(),
    });

    roomGuessObj.currentPlayerIndex =
      (currentPlayerIndex + 1) % room.players.length;

    await this.redis
      .multi()
      .set(roomId, JSON.stringify(room))
      .set(`${roomId}:guesses`, JSON.stringify(roomGuessObj))
      .exec();

    if (
      room.players[roomGuessObj.currentPlayerIndex] === 'bot' &&
      room.status === RoomStatus.STARTED
    ) {
      setTimeout(() => {
        void this.botStep(roomId);
      }, 1000);
    }

    return response;
  }
}
