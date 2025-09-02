import { JourneyType } from './search-flight.dto';
export class CommitBookingDto {
  provider: 'travelomatix' | 'otherAPI' | 'futureAPI';
  appReference: string;
  sequenceNumber?: number;
  resultToken: string;
  Passengers?: PassengerDto[];
  passengers?: PassengerDto[];
  paymentInfo?: any;
  authentication?: any;
  JourneyType?: string;
}

export class PassengerDto {
  isLeadPax: boolean;
  title: string;
  firstName: string;
  lastName: string;
  gender: string;
  passportNumber?: string;
  passportExpiry?: string;
  nationality?: string;
  dateOfBirth: string;
  countryCode: string;
  countryName: string;
  contactNo: string;
  city: string;
  pinCode: string;
  addressLine1: string;
  email: string;
  paxType: number;
  pnr?: string;
}
