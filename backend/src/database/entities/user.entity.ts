import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { UserRole } from '../../common/enums/user-role.enum';
import { Restaurant } from './restaurant.entity';
import { UserAction } from './user-action.entity';
import { UserFavorite } from './user-favorite.entity';
import { Transaction } from './transaction.entity';
import { Review } from './review.entity';
import { RestaurantAdmin } from './restaurant-admin.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'bigint', unique: true, nullable: true })
  telegram_id: number;

  @Column({ unique: true, nullable: true })
  email: string;

  @Column({ nullable: true, select: false })
  password: string;

  @Column({ nullable: true })
  first_name: string;

  @Column({ nullable: true })
  last_name: string;

  @Column({ nullable: true })
  username: string;

  @Column({ nullable: true })
  phone: string;

  @Column({
    type: 'simple-enum',
    enum: UserRole,
    default: UserRole.USER,
  })
  role: UserRole;

  @Column({ nullable: true })
  avatar_url: string;

  @Column({ type: 'simple-json', default: '{}' })
  preferences: Record<string, any>;

  @Column({ default: true })
  is_active: boolean;

  @Column({ type: 'datetime', nullable: true })
  last_active_at: Date;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @OneToMany(() => Restaurant, restaurant => restaurant.owner)
  owned_restaurants: Restaurant[];

  @OneToMany(() => UserAction, action => action.user)
  actions: UserAction[];

  @OneToMany(() => UserFavorite, favorite => favorite.user)
  favorites: UserFavorite[];

  @OneToMany(() => Transaction, transaction => transaction.user)
  transactions: Transaction[];

  @OneToMany(() => Review, review => review.user)
  reviews: Review[];

  @OneToMany(() => RestaurantAdmin, restaurantAdmin => restaurantAdmin.user)
  restaurant_admins: RestaurantAdmin[];
}