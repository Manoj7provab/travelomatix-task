
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { FlightBooking } from './flight.entity';
import { IsOptional } from 'class-validator';
import { Exclude } from 'class-transformer';

@Entity('passengers')
export class Passenger {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 10, nullable: true })
  title?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  firstName?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  lastName?: string;

  @Column({ nullable: true })
  paxType?: number;

  @Column({ nullable: true })
  dateOfBirth?: string;

  @Column({ nullable: true })
  gender?: string;

  @Column({ nullable: true })
  @IsOptional()
  passportNumber: string;

  @Column({ nullable: true })
  @IsOptional()
  passportExpiry: string;

  @Column({ nullable: true })
  @IsOptional()
  nationality?: string;

  @Column({ nullable: true })
  contactNo?: string;

  @Column({ nullable: true })
  email?: string;

  @Column({ nullable: true })
  ticketNumber?: string;

@Column({ type: 'varchar', length: 20, nullable: true })
ticketStatus: string;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
 issueDate: Date;

  @ManyToOne(() => FlightBooking, (b) => b.passengers, { onDelete: 'CASCADE' })
  @Exclude()
  booking: FlightBooking;

  @Column({ default: false })
  isLeadPax: boolean;

  
}
