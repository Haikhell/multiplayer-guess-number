import { IsString, IsNotEmpty, IsUUID } from 'class-validator';
import { WithUserIdDto } from 'src/users/dto/with-user-dto';

export class JoinToRoomDto extends WithUserIdDto {
  @IsString()
  @IsUUID('4')
  @IsNotEmpty()
  roomId: string;
}
