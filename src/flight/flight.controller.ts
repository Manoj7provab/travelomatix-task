import { FlightSearchDto } from './dto/search-flight.dto';
import { Body, Controller, Post, Res, HttpStatus } from '@nestjs/common';
import { FlightService } from './flight.service';

@Controller('flight')
export class FlightController { 
  constructor(private readonly svc: FlightService) {}

  @Post('search')
  async searchFlights(@Body() dto:FlightSearchDto,body: any, @Res() res) {
    try {
      const data = await this.svc.searchFlights(dto);
      return res.status(HttpStatus.OK).json(data);
    } catch (err: any) {
      return res
        .status(err?.status || HttpStatus.INTERNAL_SERVER_ERROR)
        .json(err?.response || { message: err?.message || 'Flight search error' });
    }
  }

  @Post('fare-rules')
  async fareRules(@Body() body: any, @Res() res) {
    try {
      const data = await this.svc.fareRules(body);
      return res.status(HttpStatus.OK).json(data);
    } catch (err: any) {
      return res
        .status(err?.status || HttpStatus.INTERNAL_SERVER_ERROR)
        .json(err?.response || { message: err?.message || 'Fare rules error' });
    }
  }

  @Post('update-fare-quote')
  async updateFareQuote(@Body() body: any, @Res() res) {
    try {
      const data = await this.svc.updateFareQuote(body);
      return res.status(HttpStatus.OK).json(data);
    } catch (err: any) {
      return res
        .status(err?.status || HttpStatus.INTERNAL_SERVER_ERROR)
        .json(err?.response || { message: err?.message || 'Update fare quote error' });
    }
  }

  @Post('extra-services')
  async extraServices(@Body() body: any, @Res() res) {
    try {
      const data = await this.svc.extraServices(body);
      return res.status(HttpStatus.OK).json(data);
    } catch (err: any) {
      return res
        .status(err?.status || HttpStatus.INTERNAL_SERVER_ERROR)
        .json(err?.response || { message: err?.message || 'Extra services error' });
    }
  }

  @Post('commit-booking')
  async commitBooking(@Body() body: any, @Res() res) {
    try {
      const data = await this.svc.commitBooking(body);
      return res.status(HttpStatus.OK).json(data);
    } catch (err: any) {
      return res
        .status(err?.status || HttpStatus.INTERNAL_SERVER_ERROR)
        .json(err?.response || { message: err?.message || 'Commit booking error' });
    }
  }

  @Post('reservation')
  async reservation(@Body() body: any, @Res() res) {
    try {
      const data = await this.svc.reservation(body);
      return res.status(HttpStatus.OK).json(data);
    } catch (err: any) {
      return res
        .status(err?.status || HttpStatus.INTERNAL_SERVER_ERROR)
        .json(err?.response || { message: err?.message || 'Reservation error' });
    }
  }
}
