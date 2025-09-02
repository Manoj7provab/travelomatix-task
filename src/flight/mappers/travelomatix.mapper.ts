export function mapTravelomatixSearchResponse(providerResp: any) {
  return {
    Status: providerResp?.Status ?? 0,
    Message: providerResp?.Message ?? '',
    Search: {
      FlightDataList: {
        JourneyList: (providerResp?.Search?.FlightDataList?.JourneyList ?? []).map(
          (journeyGroup: any[]) =>
            journeyGroup.map((journey: any) => ({
              FlightDetails: {
                Details: (journey?.FlightDetails?.Details ?? []).map(
                  (detailsGroup: any[]) =>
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
                    }))
                ),
              },
              Price: {
                Currency: journey?.Price?.Currency ?? '',
                TotalDisplayFare: journey?.Price?.TotalDisplayFare ?? 0,
                PriceBreakup: {
                  BasicFare: journey?.Price?.PriceBreakup?.BasicFare ?? 0,
                  Tax: journey?.Price?.PriceBreakup?.Tax ?? 0,
                  AgentCommission:
                    journey?.Price?.PriceBreakup?.AgentCommission ?? 0,
                  AgentTdsOnCommision:
                    journey?.Price?.PriceBreakup?.AgentTdsOnCommision ?? 0,
                },
                PassengerBreakup: {
                  ADT: {
                    BasePrice:
                      journey?.Price?.PassengerBreakup?.ADT?.BasePrice ?? 0,
                    Tax: journey?.Price?.PassengerBreakup?.ADT?.Tax ?? 0,
                    TotalPrice:
                      journey?.Price?.PassengerBreakup?.ADT?.TotalPrice ?? 0,
                    PassengerCount:
                      journey?.Price?.PassengerBreakup?.ADT?.PassengerCount ??
                      0,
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
                  IsPassportRequiredAtBook:
                    journey?.Attr?.conditions?.IsPassportRequiredAtBook ?? false,
                  IsPanRequiredAtBook:
                    journey?.Attr?.conditions?.IsPanRequiredAtBook ?? false,
                  GSTAllowed: journey?.Attr?.conditions?.GSTAllowed ?? false,
                  IsGSTMandatory:
                    journey?.Attr?.conditions?.IsGSTMandatory ?? false,
                },
              },
            }))
        ),
      },
    },
  };
}
