import { Injectable } from '@nestjs/common';
import { CommitBookingDto } from './dto/commit-booking.dto';
import { Passenger } from './passenger.entity';

@Injectable()
export class FlightMapperService {

  mapPassenger(raw: any): Passenger {
    const passenger = new Passenger();
    passenger.title = raw.Title || raw.title || 'Mr';
    passenger.firstName = raw.FirstName || raw.firstName || 'Unknown';
    passenger.lastName = raw.LastName || raw.lastName || 'Passenger';
    passenger.paxType = raw.PaxType || raw.paxType || 'ADT';
    passenger.dateOfBirth = raw.DateOfBirth || raw.dateOfBirth || null;
    passenger.gender = raw.Gender || raw.gender || 'U';
    passenger.passportNumber = raw.PassportNumber || raw.passportNumber || '';
    passenger.passportExpiry = raw.PassportExpiry || raw.passportExpiry || null;
    passenger.nationality = raw.Nationality || raw.nationality || '';
    passenger.contactNo = raw.ContactNo || raw.contactNo || '';
    passenger.email = raw.Email || raw.email || '';
    passenger.ticketNumber = raw.TicketNumber || raw.ticketNumber || '';
    passenger.ticketStatus = raw.TicketStatus || raw.ticketStatus || 'CONFIRMED';
    passenger.issueDate = new Date();
    return passenger;
  }
  
  mapProviderResponse(providerData: any) {
    const status = providerData?.Status ?? 0;
    const message = providerData?.Message ?? '';
    const journeyList = providerData?.Search?.FlightDataList?.JourneyList ?? [];

    const mappedJourneyList = journeyList.map((group: any) =>
      group.map((journey: any) => {
        return {
          FlightDetails: {
            Details: (journey?.FlightDetails?.Details ?? []).map((detailsGroup: any) =>
              detailsGroup.map((detail: any) => ({
                Origin: {
                  AirportCode: detail?.Origin?.AirportCode ?? '',
                  CityName: detail?.Origin?.CityName ?? '',
                  AirportName: detail?.Origin?.AirportName ?? '',
                  DateTime: detail?.Origin?.DateTime ?? '',
                  Terminal: detail?.Origin?.Terminal ?? '',
                  FDTV: detail?.Origin?.FDTV ?? null,
                },
                Destination: {
                  AirportCode: detail?.Destination?.AirportCode ?? '',
                  CityName: detail?.Destination?.CityName ?? '',
                  AirportName: detail?.Destination?.AirportName ?? '',
                  DateTime: detail?.Destination?.DateTime ?? '',
                  Terminal: detail?.Destination?.Terminal ?? '',
                  FATV: detail?.Destination?.FATV ?? null,
                },
                OperatorCode: detail?.OperatorCode ?? '',
                DisplayOperatorCode: detail?.DisplayOperatorCode ?? '',
                ValidatingAirline: detail?.ValidatingAirline ?? '',
                OperatorName: detail?.OperatorName ?? '',
                FlightNumber: detail?.FlightNumber ?? '',
                CabinClass: detail?.CabinClass ?? '',
                Operatedbyairline: detail?.Operatedbyairline ?? '',
                Operatedbyairlinename: detail?.Operatedbyairlinename ?? '',
                Duration: detail?.Duration ?? 0,
                Attr: {
                  Baggage: detail?.Attr?.Baggage ?? '',
                  CabinBaggage: detail?.Attr?.CabinBaggage ?? '',
                  AvailableSeats: detail?.Attr?.AvailableSeats ?? 0,
                },
                stop_over: detail?.stop_over ?? '',
              })),
            ),
          },
          Price: {
            Currency: journey?.Price?.Currency ?? '',
            TotalDisplayFare: journey?.Price?.TotalDisplayFare ?? 0,
            PriceBreakup: {
              BasicFare: journey?.Price?.PriceBreakup?.BasicFare ?? 0,
              Tax: journey?.Price?.PriceBreakup?.Tax ?? 0,
              AgentCommission: journey?.Price?.PriceBreakup?.AgentCommission ?? 0,
              AgentTdsOnCommision: journey?.Price?.PriceBreakup?.AgentTdsOnCommision ?? 0,
            },
            PassengerBreakup: {
              ADT: {
                BasePrice: journey?.Price?.PassengerBreakup?.ADT?.BasePrice ?? 0,
                Tax: journey?.Price?.PassengerBreakup?.ADT?.Tax ?? 0,
                TotalPrice: journey?.Price?.PassengerBreakup?.ADT?.TotalPrice ?? 0,
                PassengerCount: journey?.Price?.PassengerBreakup?.ADT?.PassengerCount ?? 0,
              },
            },
          },
          ResultToken: journey?.ResultToken ?? '',
          Attr: {
            IsRefundable: journey?.Attr?.IsRefundable ?? false,
            AirlineRemark: journey?.Attr?.AirlineRemark ?? '',
            FareType: journey?.Attr?.FareType ?? '',
            IsLCC: journey?.Attr?.IsLCC ?? false,
            ExtraBaggage: journey?.Attr?.ExtraBaggage ?? false,
            conditions: {
              IsPassportRequiredAtBook: journey?.Attr?.conditions?.IsPassportRequiredAtBook ?? false,
              IsPanRequiredAtBook: journey?.Attr?.conditions?.IsPanRequiredAtBook ?? false,
              GSTAllowed: journey?.Attr?.conditions?.GSTAllowed ?? false,
              IsGSTMandatory: journey?.Attr?.conditions?.IsGSTMandatory ?? false,
            },
          },
        };
      }),
    );

    return {
      Status: status,
      Message: message,
      Search: {
        FlightDataList: {
          JourneyList: mappedJourneyList,
        },
      },
    };
  }

  
  mapReservationResponse(raw: any) {
    return {
      Status: raw?.Status ?? 0,
      Message: raw?.Message ?? '',
      Reservation: {
        BookingId: raw?.Reservation?.BookingId ?? '',
        PNR: raw?.Reservation?.PNR ?? '',
        BookingStatus: raw?.Reservation?.BookingStatus ?? '',
        CreatedAt: raw?.Reservation?.CreatedAt ?? '',
        Passengers: (raw?.Reservation?.Passengers ?? []).map((p: any) => ({
          Title: p?.Title ?? '',
          FirstName: p?.FirstName ?? '',
          LastName: p?.LastName ?? '',
          PaxType: p?.PaxType ?? '',
          Gender: p?.Gender ?? '',
          DateOfBirth: p?.DateOfBirth ?? '',
          PassportNo: p?.PassportNo ?? '',
          Ticket: {
            TicketNumber: p?.Ticket?.TicketNumber ?? '',
            IssueDate: p?.Ticket?.IssueDate ?? '',
            Status: p?.Ticket?.Status ?? '',
          },
        })),
        Payment: {
          Currency: raw?.Reservation?.Payment?.Currency ?? '',
          Amount: raw?.Reservation?.Payment?.Amount ?? 0,
          Mode: raw?.Reservation?.Payment?.Mode ?? '',
          Status: raw?.Reservation?.Payment?.Status ?? '',
        },
        Itinerary: (raw?.Reservation?.Itinerary ?? []).map((seg: any) => ({
          Origin: seg?.Origin ?? '',
          Destination: seg?.Destination ?? '',
          FlightNumber: seg?.FlightNumber ?? '',
          Operator: seg?.Operator ?? '',
          DepartureDateTime: seg?.DepartureDateTime ?? '',
          ArrivalDateTime: seg?.ArrivalDateTime ?? '',
          CabinClass: seg?.CabinClass ?? '',
          Duration: seg?.Duration ?? 0,
        })),
      },
    };
  }

  mapFareRulesResponse(raw: any) {
    return raw;
  }

  mapUpdateFareResponse(raw: any) {
    return raw;
  }

  mapExtraServicesResponse(raw: any) {
    return raw;
  }

  
  mapCommitBookingRequest(dto: CommitBookingDto) {
    const pnr = `PNR${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const passengers = (dto.Passengers || dto.passengers || []).map((p, index) => ({
      IsLeadPax: p.isLeadPax ? 1 : 0,
      Title: p.title,
      FirstName: p.firstName,
      LastName: p.lastName,
      Gender: p.gender,
      DateOfBirth: p.dateOfBirth,
      CountryCode: p.countryCode,
      CountryName: p.countryName,
      ContactNo: p.contactNo,
      City: p.city,
      PinCode: p.pinCode,
      AddressLine1: p.addressLine1,
      Email: p.email,
      PaxType: p.paxType,
    }));

    return {
      AppReference: dto.appReference,
      SequenceNumber: dto.sequenceNumber ?? 0,
      ResultToken: dto.resultToken,
      PNR: pnr,
      Passengers: passengers,
      PaymentInfo: dto.paymentInfo || {},
      Authentication: dto.authentication || {},
    };
  }

  
  mapCommitBookingResponse(request: any) {
    return {
      AppReference: request.AppReference,
      SequenceNumber: request.SequenceNumber,
      ResultToken: request.ResultToken,
      PNR: request.PNR,
      Passengers: (request.Passengers || []).map((p: any) => ({
        IsLeadPax: p.IsLeadPax,
        Title: p.Title,
        FirstName: p.FirstName,
        LastName: p.LastName,
        Gender: p.Gender,
        DateOfBirth: p.DateOfBirth,
        CountryCode: p.CountryCode,
        CountryName: p.CountryName,
        ContactNo: p.ContactNo,
        City: p.City,
        PinCode: p.PinCode,
        AddressLine1: p.AddressLine1,
        Email: p.Email,
        PaxType: p.PaxType,
      })),
      PaymentInfo: request.PaymentInfo,
      Authentication: {},
    };
  }
}
