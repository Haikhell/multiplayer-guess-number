export interface Room {
  id: string;
  players: string[];
  ownerId: string;
  maxPlayers: number;
  status: RoomStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface Guess {
  userId: string;
  guess: number;
  createdAt: Date;
}

export interface RoomGuessesPlay {
  guesses: { [userId: string]: Guess[] };
  winnerId: string;
  numberToGuess: number;
  currentPlayerIndex: number;
}
export enum RoomStatus {
  WAITING = 'waiting',
  STARTED = 'started',
  FINISHED = 'finished',
}
