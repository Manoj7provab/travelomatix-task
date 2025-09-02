import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { FlightController } from './flight.controller';
import { FlightService } from './flight.service';
import { FlightMapperService } from './flight-mapper.service';
import { FlightBooking } from './flight.entity';
import { Passenger } from './passenger.entity';
import { RedisModule } from 'src/redis/redis.module';

@Module({
  imports: [TypeOrmModule.forFeature([FlightBooking, Passenger]),
    HttpModule,
    ConfigModule,
    RedisModule,
  ],
  controllers: [FlightController],
  providers: [FlightService, FlightMapperService],
  exports: [FlightService],
})
export class FlightModule {}
