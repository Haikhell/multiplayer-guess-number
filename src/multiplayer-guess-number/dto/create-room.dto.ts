import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRoomDto {
  @ApiProperty({
    description: 'User ID',
    example: 'user-id-1',
  })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({
    description: 'Maximum number of players in the room',
    example: 4,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  maxPlayers: number;

  @ApiProperty({
    description: 'Whether to play with a bot',
    example: false,
  })
  @IsBoolean()
  @IsOptional()
  playWithBot?: boolean = false;
}
