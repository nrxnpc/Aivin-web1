import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { RestaurantStatus, CuisineType } from '../../common/enums/user-role.enum';
import { User } from './user.entity';
import { MenuItem } from './menu-item.entity';
import { Campaign } from './campaign.entity';
import { UserAction } from './user-action.entity';
import { Transaction } from './transaction.entity';
import { Review } from './review.entity';

@Entity('restaurants')
export class Restaurant {
  @PrimaryColumn('text')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'text',
  })
  cuisine_type: CuisineType;

  @Column({ type: 'text' })
  address: string;

  @Column({ type: 'text', nullable: true })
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
    type: 'text',
    default: 'pending',
  })
  status: RestaurantStatus;

  @Column({ type: 'real', default: 0.00 })
  rating: number;

  @Column({ default: 0 })
  review_count: number;

  @Column({ nullable: true })
  price_range: number;

  @Column({ type: 'text', default: '{}' })
  features: Record<string, any>;

  @Column({ type: 'text', default: '{}' })
  opening_hours: Record<string, any>;

  @Column({ type: 'text', default: '[]' })
  images: string[];

  @Column({ type: 'text', nullable: true })
  verified_at: string;

  @CreateDateColumn({ type: 'text' })
  created_at: string;

  @UpdateDateColumn({ type: 'text' })
  updated_at: string;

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

  @OneToMany(() => Review, review => review.restaurant)
  reviews: Review[];
}