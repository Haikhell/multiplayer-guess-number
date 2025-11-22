import { IsInt, Min, Max, IsNotEmpty } from 'class-validator';
import { WithUserIdDto } from 'src/users/dto/with-user-dto';

export class GuessDto extends WithUserIdDto {
  @IsInt()
  @Min(1)
  @Max(100)
  @IsNotEmpty()
  guess: number;
}
