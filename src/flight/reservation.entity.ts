import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('reservations')
export class Reservation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  provider: string;

  @Column()
  appReference: string;

  @Column({ default: 'CONFIRMED' })
  status: string;

  @Column('json', { nullable: true })
  requestData: any;

  @Column('json', { nullable: true })
  responseData: any;

  @Column({ nullable: true })
  errorMessage: string;
}