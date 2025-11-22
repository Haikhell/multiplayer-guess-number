import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);
  private counter = 1;
  constructor() {}

  login() {
    const user = {
      id: randomUUID(),
      username: `user_${this.counter}`,
    };

    this.counter++;

    return user;
  }
}
