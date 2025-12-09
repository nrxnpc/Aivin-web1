import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { RestaurantStatus, CuisineType } from '../../common/enums/user-role.enum';
import { User } from './user.entity';
import { MenuItem } from './menu-item.entity';
import { Campaign } from './campaign.entity';
import { UserAction } from './user-action.entity';
import { Transaction } from './transaction.entity';

@Entity('restaurants')
export class Restaurant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: CuisineType,
  })
  cuisine_type: CuisineType;

  @Column({ type: 'text' })
  address: string;

  @Column({ type: 'geometry', spatialFeatureType: 'Point', srid: 4326, nullable: true })
  coordinates: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  email: string;

  @Column({ type: 'text', nullable: true })
  website: string;

  @Column({ type: 'text', nullable: true })
  instagram: string;

  @Column({ type: 'text', nullable: true })
  telegram: string;

  @Column({
    type: 'enum',
    enum: RestaurantStatus,
    default: RestaurantStatus.PENDING,
  })
  status: RestaurantStatus;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0.00 })
  rating: number;

  @Column({ default: 0 })
  review_count: number;

  @Column({ nullable: true })
  price_range: number;

  @Column({ type: 'jsonb', default: '{}' })
  features: Record<string, any>;

  @Column({ type: 'jsonb', default: '{}' })
  opening_hours: Record<string, any>;

  @Column({ type: 'jsonb', default: '[]' })
  images: string[];

  @Column({ type: 'timestamp with time zone', nullable: true })
  verified_at: Date;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updated_at: Date;

  // Relations
  @ManyToOne(() => User, user => user.owned_restaurants)
  @JoinColumn({ name: 'owner_id' })
  owner: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'verified_by' })
  verified_by: User;

  @OneToMany(() => MenuItem, menuItem => menuItem.restaurant)
  menu_items: MenuItem[];

  @OneToMany(() => Campaign, campaign => campaign.restaurant)
  campaigns: Campaign[];

  @OneToMany(() => UserAction, action => action.restaurant)
  actions: UserAction[];

  @OneToMany(() => Transaction, transaction => transaction.restaurant)
  transactions: Transaction[];
}