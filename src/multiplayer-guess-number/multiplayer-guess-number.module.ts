import { Module } from '@nestjs/common';
import { RedisModule } from '@nestjs-modules/ioredis';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MultiplayerGuessNumberService } from './multiplayer-guess-number.service';
import { MultiplayerGuessNumberGateway } from './multiplayer-guess-number.gateway';
import { MultiplayerGuessNumberController } from './multiplayer-guess-number.controller';

@Module({
  imports: [
    RedisModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        type: 'single',
        url: config.get<string>('REDIS_URL'),
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [MultiplayerGuessNumberService, MultiplayerGuessNumberGateway],
  exports: [MultiplayerGuessNumberGateway],
  controllers: [MultiplayerGuessNumberController],
})
export class MultiplayerGuessNumberModule {}
