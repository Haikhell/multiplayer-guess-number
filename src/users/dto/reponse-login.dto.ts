import { ApiProperty } from '@nestjs/swagger';

export class ResponseLoginDto {
  @ApiProperty({
    description: "User's unique ID",
    example: 'e7cbd185-5c8c-4a5f-b95a-fb1cbb32f506',
    type: String,
  })
  id: string;

  @ApiProperty({
    description: "User's username",
    example: 'user_1',
    type: String,
  })
  username: string;
}
