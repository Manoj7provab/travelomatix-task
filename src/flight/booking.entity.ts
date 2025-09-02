import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Passenger } from './passenger.entity';

@Entity('bookings')
export class Booking {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  appReference: string;

  @Column()
  resultToken: string;

  @Column()
  sequenceNumber: number;

  @Column()
  pnr: string;

  @Column({ default: 'CONFIRMED' })
  bookingStatus: string;

  @Column('json', { nullable: true })
  paymentInfo: any;

  @OneToMany(() => Passenger, (p) => p.booking, { cascade: true })
  passengers: Passenger[];
}