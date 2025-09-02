import {Injectable,Logger,HttpException,HttpStatus,Inject,} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { FlightMapperService } from './flight-mapper.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { CommitBookingDto, PassengerDto } from './dto/commit-booking.dto';
import { Passenger } from './passenger.entity';
import { Repository, DeepPartial } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { FlightBooking } from './flight.entity';
import { title } from 'process';


const toInt = (v: any, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};
const nonEmptyStr = (v: any, fallback = '') =>
  typeof v === 'string' && v.trim() ? v.trim() : fallback;
const isArray = (v: any): v is any[] => Array.isArray(v);

@Injectable()
export class FlightService {
  private readonly logger = new Logger(FlightService.name);
  private readonly baseUrl: string;
  private readonly auth: {
    System: string;
    DomainKey: string;
    UserName: string;
    Password: string;
  };

  constructor(
    private readonly config: ConfigService,
    private readonly http: HttpService,
    private readonly mapper: FlightMapperService,
    @Inject(CACHE_MANAGER) private cache: Cache,
    @InjectRepository(FlightBooking) private bookingRepo: Repository<FlightBooking>,
    @InjectRepository(Passenger) private passengerRepo: Repository<Passenger>,
  ) {
    this.baseUrl = (
      this.config.get<string>('TRAVELOMATIX_BASE_URL') ||
      'http://test.services.travelomatix.com/webservices/index.php'
    ).replace(/\/+$/, '');

    this.auth = {
      System: this.config.get<string>('TMX_SYSTEM') || '',
      DomainKey: this.config.get<string>('TMX_DOMAIN_KEY') || '',
      UserName: this.config.get<string>('TMX_USERNAME') || '',
      Password: this.config.get<string>('TMX_PASSWORD') || '',
    };

    const missing = Object.entries(this.auth)
      .filter(([, v]) => !v)
      .map(([k]) => k);
    if (missing.length) {
      this.logger.error(`Missing TMX auth fields: ${missing.join(', ')}`);
      throw new Error(`Missing TMX auth fields: ${missing.join(', ')}`);
    }

    this.logger.debug(`Travelomatix base URL -> ${this.baseUrl}`);
    this.logger.debug(
      `Auth config loaded -> ${JSON.stringify({
        ...this.auth,
        Password: '***',
      })}`,
    );
  }

  private getHeaders() {
    return {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'x-system': this.auth.System,
      'x-DomainKey': this.auth.DomainKey,
      'x-Username': this.auth.UserName,
      'x-Password': this.auth.Password,
      'Accept-Encoding': 'gzip, deflate, br',
      Connection: 'keep-alive',
    };
  }

  private async callTmxApi(endpoint: string, payload: any): Promise<any> {
    const url = `${this.baseUrl}${
      endpoint.startsWith('/') ? endpoint : '/' + endpoint
    }`;

    const { Authentication: _ignored, ...clean } = payload ?? {};
    const body = {
      ...clean,
      Authentication: this.auth,
      ...(clean.JourneyType && { trip_type: clean.JourneyType }),
    };

    const redact = (obj: any) =>
      JSON.parse(
        JSON.stringify(obj, (k, v) =>
          ['Password', 'x-Password', 'Authorization', 'token', 'Token'].includes(
            k,
          )
            ? '***'
            : v,
        ),
      );

    this.logger.debug(`POST ${url}`);
    this.logger.debug(`Sending body -> ${JSON.stringify(redact(body))}`);
    this.logger.debug(
      `Sending headers -> ${JSON.stringify(redact(this.getHeaders()))}`,
    );

    try {
      const resp$ = this.http.post(url, body, {
        headers: this.getHeaders(),
        timeout: 600000,
      });
      const resp = await firstValueFrom(resp$);
      return resp.data;
    } catch (err: any) {
      this.logger.error(`TMX call failed: ${url}`);
      this.logger.error(
        err?.response?.data || err?.message || JSON.stringify(err),
      );
      throw new HttpException(
        err?.response?.data || { message: 'TMX API call failed' },
        err?.response?.status || HttpStatus.BAD_GATEWAY,
      );
    }
  }

  

  private normalizePassengers(p: any) {
    const adult =
      p.AdultCount ?? p.adults ?? p.adult ?? p.pax?.adult ?? 1;
    const child =
      p.ChildCount ?? p.children ?? p.child ?? p.pax?.child ?? 0;
    const infant =
      p.InfantCount ?? p.infants ?? p.infant ?? p.pax?.infant ?? 0;
    const cabin =
      p.CabinClass ??
      p.cabinClass ??
      p.cabin ??
      p.travelClass ??
      'Economy';

    return {
      AdultCount: Math.max(1, toInt(adult, 1)),
      ChildCount: Math.max(0, toInt(child, 0)),
      InfantCount: Math.max(0, toInt(infant, 0)),
      CabinClass: nonEmptyStr(cabin, 'Economy'),
    };
  }

  private normalizeSegment(s: any) {
    const toDateOnly = (v: any) => String(v || '').slice(0, 10);
    return {
      Origin: nonEmptyStr(
        s?.Origin || s?.origin || s?.from || s?.fromAirport || s?.fromLocation,
      ),
      Destination: nonEmptyStr(
        s?.Destination || s?.destination || s?.to || s?.toAirport || s?.toLocation,
      ),
      DepartureDate: toDateOnly(
        s?.DepartureDate ||
          s?.departureDate ||
          s?.Date ||
          s?.date ||
          s?.flightDate ||
          s?.onwardDate,
      ),
       ...(s?.ReturnDate || s?.returnDate
      ? { ReturnDate: toDateOnly(s?.ReturnDate || s?.returnDate) }
      : {}),
    };
  }

  private normalizeSegments(p: any) {
    const raw = isArray(p.Segments)
      ? p.Segments
      : isArray(p.segments)
      ? p.segments
      : isArray(p.itinerary)
      ? p.itinerary
      : isArray(p.routes)
      ? p.routes
      : [];
    return raw.map((s) => this.normalizeSegment(s));
  }

  

  private buildSearchPayload(payload: any) {
    const p = payload ?? {};
    const jtRaw = String(
      p.tripType || p.TripType || p.JourneyType || 'OneWay',
    ).trim();
    const jt = jtRaw.replace(/[_\s-]/g, '').toLowerCase();

    const pax = this.normalizePassengers(p);
    const segmentsIn = this.normalizeSegments(p);

    let Segments: any[] = [];
    let JourneyType: 'OneWay' | 'Return' | 'Multicity' = 'OneWay';

    if (jt === 'oneway') {
      const s0 = segmentsIn[0] || {};
      if (!s0.Origin || !s0.Destination || !s0.DepartureDate) {
        throw new HttpException(
          {
            message:
              'For OneWay, Segments[0].Origin/Destination/DepartureDate required',
          },
          HttpStatus.BAD_REQUEST,
        );
      }
      JourneyType = 'OneWay';
      Segments = [s0];
    } else if (jt === 'return' || jt === 'roundtrip' || jt === 'returntrip') {
  JourneyType = 'Return';
  const s0 = segmentsIn[0] || {};
const s1 = segmentsIn[1] || {};


if (s0.Origin && s0.Destination && s0.DepartureDate) {
  
  const returnDate =
  p?.ReturnDate ||
  p?.returnDate ||
  s0?.ReturnDate ||
  s0?.returnDate ||
  s1?.ReturnDate ||
  s1?.returnDate;



  if (returnDate) {
  
    const seg0 = {
      Origin: s0.Origin,
      Destination: s0.Destination,
      DepartureDate: String(s0.DepartureDate).slice(0, 10),
    };
    const seg1 = {
      Origin: s0.Destination,
      Destination: s0.Origin,
      DepartureDate: String(returnDate).slice(0, 10),
    };
    Segments = [seg0, seg1];
  } else if (s1.Origin && s1.Destination && s1.DepartureDate) {
    
    Segments = [
      {
        Origin: s0.Origin,
        Destination: s0.Destination,
        DepartureDate: String(s0.DepartureDate).slice(0, 10),
      },
      {
        Origin: s1.Origin,
        Destination: s1.Destination,
        DepartureDate: String(s1.DepartureDate).slice(0, 10),
      },
    ];
  } else {
    throw new HttpException(
      {
        message:
          'For Return provide (a) Segments[0] + ReturnDate, or (b) Segments[0] and Segments[1]',
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}


} else if (jt === 'multicity') {
  JourneyType = 'Multicity';
  Segments = segmentsIn.filter(
    (s) => s.Origin && s.Destination && s.DepartureDate,
  );
      if (Segments.length < 2) {
        throw new HttpException(
          { message: 'MultiCity requires at least 2 valid segments' },
          HttpStatus.BAD_REQUEST,
        );
      }
    } else {
      throw new HttpException(
        {
          message: `Invalid JourneyType: ${jtRaw}. Use OneWay, Return or MultiCity.`,
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    return {
      JourneyType,
      ...pax,
      PreferredAirlines: isArray(p.PreferredAirlines || p.preferredAirlines)
        ? (p.PreferredAirlines || p.preferredAirlines).filter(Boolean)
        : [],
      Segments,
    };
  }

  
  
  

  async searchFlights(payload: any): Promise<any> {
    const shaped = this.buildSearchPayload(payload);
    const seg = shaped.Segments?.[0];
    if (!seg?.Origin || !seg?.Destination || !seg?.DepartureDate) {
      throw new HttpException(
        { message: 'Origin, Destination, DepartureDate required' },
        HttpStatus.BAD_REQUEST,
      );
    }

    const cacheKey = `search:${JSON.stringify(shaped)}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) {
      this.logger.debug(`Returning cached searchFlights for ${cacheKey}`);
      return cached;
    }

    const raw = await this.callTmxApi('/flight/service/Search', shaped);
    const mapped = this.mapper?.mapProviderResponse
      ? this.mapper.mapProviderResponse(raw)
      : raw;

    await this.cache.set(cacheKey, mapped, 600 * 5);
    return mapped;
  }





  async fareRules(payload: any): Promise<any> {
    const shaped = {
      ResultToken: nonEmptyStr(payload?.ResultToken, ''),
      SequenceNumber: toInt(payload?.SequenceNumber, 1),
    };
    const raw = await this.callTmxApi('/flight/service/FareRules', shaped);
    return this.mapper?.mapFareRulesResponse
      ? this.mapper.mapFareRulesResponse(raw)
      : raw;
  }





  async updateFareQuote(payload: any): Promise<any> {
    const pax = this.normalizePassengers(payload);
    const shaped = {
      ResultToken: nonEmptyStr(payload?.ResultToken, ''),
      JourneyType: nonEmptyStr(payload?.JourneyType || payload?.tripType, 'OneWay'),
      ...pax,
    };
    const raw = await this.callTmxApi('/flight/service/UpdateFareQuote', shaped);
    return this.mapper?.mapUpdateFareResponse
      ? this.mapper.mapUpdateFareResponse(raw)
      : raw;
  }





  async extraServices(payload: any): Promise<any> {
    const shaped = {
      ResultToken: nonEmptyStr(payload?.ResultToken, ''),
      SequenceNumber: toInt(payload?.SequenceNumber, 1),
    };
    const raw = await this.callTmxApi('/flight/service/ExtraServices', shaped);
    return this.mapper?.mapExtraServicesResponse
      ? this.mapper.mapExtraServicesResponse(raw)
      : raw;
  }





async commitBooking(dto: CommitBookingDto): Promise<any> {
  try {
    // Normalize passengers input (handle both Passengers & passengers)
    const passengersInput = dto.passengers || dto.Passengers || [];

    let booking = await this.bookingRepo.findOne({
      where: { appReference: dto.appReference, resultToken: dto.resultToken },
      relations: ['passengers'],
    });

    if (!booking) {
      booking = this.bookingRepo.create({
        appReference: dto.appReference,
        resultToken: dto.resultToken,
        sequenceNumber: dto.sequenceNumber,
        bookingStatus: 'CONFIRMED',
        ticketStatus: 'CONFIRMED',
        pnr: 'PNR' + Math.random().toString(36).substring(2, 8).toUpperCase(),
        createdAt: new Date(),
        paymentInfo: dto.paymentInfo ?? null,   // ✅ Save payment info
      });
      booking = await this.bookingRepo.save(booking);
    } else {
      // Replace old passengers
      if (booking.passengers?.length) {
        await this.passengerRepo.remove(booking.passengers);
      }
      booking.paymentInfo = dto.paymentInfo ?? booking.paymentInfo; // ✅ Update payment info if provided
    }

    // ✅ Save passengers correctly
    const passengers = passengersInput.map((p) =>
      this.passengerRepo.create({
        ...p,
        booking,
      }),
    );
    await this.passengerRepo.save(passengers);

    booking.passengers = passengers;
    await this.bookingRepo.save(booking);

    return {
      Status: 1,
      Message: 'Booking committed successfully',
      Reservation: {
        appReference: booking.appReference,
        SequenceNumber: booking.sequenceNumber,
        resultToken: booking.resultToken,
        PNR: booking.pnr,
        BookingStatus: booking.bookingStatus,
        paymentInfo: booking.paymentInfo,  // ✅ Now included
        passengers: booking.passengers.map((p) => ({
          Title: p.title,
          FirstName: p.firstName,
          LastName: p.lastName,
          PaxType: p.paxType,
          DateOfBirth: p.dateOfBirth,
          Gender: p.gender,
          PassportNumber: p.passportNumber,
          PassportExpiry: p.passportExpiry,
          Nationality: p.nationality,
          ContactNo: p.contactNo,
          Email: p.email,
        })),
        CreatedAt: booking.createdAt,
      },
    };
  } catch (err) {
    throw new Error('Commit booking failed: ' + err.message);
  }
} catch (error) {
  this.logger.error(`Error in commitBooking: ${error.message}`, error.stack);
  throw new HttpException('Failed to commit booking', HttpStatus.INTERNAL_SERVER_ERROR);
}




  async reservation(payload: { appReference: string; resultToken: string }) {
  try {
    // 1️⃣ Fetch booking with passengers
    const booking = await this.bookingRepo.findOne({
      where: { appReference: payload.appReference, resultToken: payload.resultToken },
      relations: ['passengers'],
    });

    // 2️⃣ If booking not found, throw error
    if (!booking) {
      throw new HttpException('Reservation not found', HttpStatus.NOT_FOUND);
    }

    // 3️⃣ Return clean response
    return {
      Status: 1,
      Message: 'Reservation fetched successfully',
      Reservation: {
        appReference: booking.appReference,
        PNR: booking.pnr,
        BookingStatus: booking.bookingStatus,
        PaymentInfo: booking.paymentInfo,
        Passengers: booking.passengers.map(p => ({
          Title: p.title,
          FirstName: p.firstName,
          LastName: p.lastName,
          PaxType: p.paxType,
          DateOfBirth: p.dateOfBirth,
          Gender: p.gender,
          PassportNumber: p.passportNumber,
          PassportExpiry: p.passportExpiry,
          Nationality: p.nationality,
          ContactNo: p.contactNo,
          Email: p.email,
          IssueDate: p.issueDate,
          IsLeadPax: p.isLeadPax,
        })),
        CreatedAt: booking.createdAt,
      },
    };
  } catch (error) {
    this.logger.error(`Error in reservation: ${error.message}`, error.stack);
    throw new HttpException('Failed to fetch reservation', HttpStatus.INTERNAL_SERVER_ERROR);
  }
}
}
