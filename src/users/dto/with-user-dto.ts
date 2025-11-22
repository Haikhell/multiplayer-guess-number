import { IsNotEmpty, IsString } from 'class-validator';

export class WithUserIdDto {
  @IsString()
  @IsNotEmpty()
  userId: string;
}
