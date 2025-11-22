import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { MultiplayerGuessNumberModule } from './multiplayer-guess-number/multiplayer-guess-number.module';
import { UserModule } from './users/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MultiplayerGuessNumberModule,
    UserModule,
  ],
})
export class AppModule {}
