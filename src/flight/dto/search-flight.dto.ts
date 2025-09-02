import { Type } from 'class-transformer';
import { IsArray, IsDateString, IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { ValidatorConstraint,ValidatorConstraintInterface,ValidationArguments,ValidateNested } from 'class-validator';
export enum JourneyType {
  OneWay = 'OneWay',
  Return = 'Return',
  MultiCity = 'MultiCity',
}

export class SegmentDto {
  @IsString()
  Origin: string;

  @IsString()
  Destination: string;

  @IsDateString()
  DepartureDate: string;

 @IsOptional()
  @IsDateString()
  ReturnDate?: string;

}

@ValidatorConstraint({ name: 'JourneyRules', async: false })
export class JourneyRules implements ValidatorConstraintInterface {
  validate(value: any, args: ValidationArguments) {
    const obj = args.object as any;

    if (obj.JourneyType === JourneyType.OneWay) {
      return obj.Segments?.length === 1 && !obj.ReturnDate;
    }

    
    if (obj.JourneyType === JourneyType.Return) {
  const seg0 = obj.Segments?.[0];
  const seg1 = obj.Segments?.[1];
  return (
    (obj.Segments?.length === 1 && (!!seg0?.ReturnDate || !!obj.ReturnDate)) ||
    (obj.Segments?.length === 1 && (!!seg0?.ReturnDate || !!obj.ReturnDate)) ||
  
    (obj.Segments?.length === 2 && !!seg1)
  );
}

    
    if (obj.JourneyType === JourneyType.MultiCity) {
      return obj.Segments?.length >= 2 && !obj.ReturnDate;
    }

    return false;
  }

  defaultMessage(args: ValidationArguments) {
    const obj = args.object as any;
    switch (obj.JourneyType) {
      case JourneyType.OneWay:
        return 'OneWay must have exactly 1 segment and no ReturnDate.';
      case JourneyType.Return:
        return 'Return must have either (a) 1 segment + ReturnDate, or (b) 2 segments.';
      case JourneyType.MultiCity:
        return 'MultiCity must have at least 2 segments and no ReturnDate.';
      default:
        return 'Invalid journey configuration.';
    }
  }
}

export class FlightSearchDto {
  
   @IsEnum(JourneyType)
  JourneyType: JourneyType;


  
  @IsInt()
  @Min(1)
  AdultCount: number;

  @IsInt()
  @Min(0)
  ChildCount: number;

  @IsInt()
  @Min(0)
  InfantCount: number;


  @IsArray()
  @IsString({ each: true })
  PreferredAirlines: string[];

  @IsString()
  CabinClass: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SegmentDto)
  Segments: SegmentDto[]; 

  @IsOptional()
  @IsDateString()
  ReturnDate?: string; 


}

