import { Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UserService } from './user.service';
import { ResponseLoginDto } from './dto/reponse-login.dto';

@ApiTags('users')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('login')
  @ApiOperation({ summary: 'Login user and create session' })
  @ApiResponse({
    status: 201,
    description: 'User successfully logged in',
    type: ResponseLoginDto,
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  login() {
    const user = this.userService.login();
    return {
      id: user.id,
      username: user.username,
    };
  }
}
