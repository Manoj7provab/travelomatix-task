import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import * as redisStore from 'cache-manager-ioredis-yet';

@Module({
  imports: [
    CacheModule.registerAsync({
      isGlobal: true, 
      useFactory: async () => ({
        store: redisStore,
        host: '127.0.0.1',
        port: 6379,
        ttl: 600 * 5,
      }),
    }),
  ],
})
export class RedisModule {}