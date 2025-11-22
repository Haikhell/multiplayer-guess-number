import { ApiProperty } from '@nestjs/swagger';

export class ResponseRoomDto {
  @ApiProperty({
    description: "Room's unique identifier (UUID v4)",
    example: 'dbe1d343-1b3c-4e57-97e1-322c19e2b7a9',
  })
  id: string;

  @ApiProperty({
    description: 'List of player IDs in the room',
    example: ['user-id-1', 'user-id-2'],
    type: [String],
  })
  players: string[];

  @ApiProperty({
    description: 'Owner (creator) user ID',
    example: 'user-id-1',
  })
  ownerId: string;

  @ApiProperty({
    description: 'Maximum number of players in the room',
    example: 4,
  })
  maxPlayers: number;

  @ApiProperty({
    description: 'Room status',
    example: 'WAITING',
  })
  status: string;

  @ApiProperty({
    description: 'Room creation time (ISO string)',
    example: '2024-06-01T12:00:00.000Z',
  })
  createdAt: string;

  @ApiProperty({
    description: 'Room last update time (ISO string)',
    example: '2024-06-01T12:00:00.000Z',
  })
  updatedAt: string;
}
