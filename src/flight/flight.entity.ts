import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Passenger } from './passenger.entity';
import { CreateDateColumn , UpdateDateColumn} from 'typeorm';

@Entity('flight_bookings')
export class FlightBooking {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  sequenceNumber: number;

  @Column({ nullable: true })
  journeyType: string;

 @Column({ default: 'PENDING' })
ticketStatus: string;

  @Column({ default: 'CONFIRMED' })
  status: string;

  @OneToMany(() => Passenger, (pax) => pax.booking, { cascade: true, eager: true })
  passengers: Passenger[];

  @Column({ nullable: true })
  appReference: string;

  @Column({ nullable: true })
  resultToken: string;

  @Column({ nullable: true })
  pnr: string;

  @Column('json', { nullable: true })
  paymentInfo: any;

  @Column({ default: 'CONFIRMED' })
  bookingStatus: string;

 @CreateDateColumn({ type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updatedAt: Date;
  static passengers: any;
  static appReference: any;
  static sequenceNumber: any;
  static resultToken: any;
  static pnr: any;
  static bookingStatus: any;
  static paymentInfo: any;
  static createdAt: any;
}
