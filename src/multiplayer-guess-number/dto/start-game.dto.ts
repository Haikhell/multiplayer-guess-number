import { WithUserIdDto } from 'src/users/dto/with-user-dto';
import { IsNotEmpty, IsUUID } from 'class-validator';

export class StartGameDto extends WithUserIdDto {
  @IsUUID('4')
  @IsNotEmpty()
  roomId: string;
}
