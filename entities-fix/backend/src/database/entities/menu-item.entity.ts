import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Restaurant } from './restaurant.entity';

@Entity('menu_items')
export class MenuItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  original_price: number;

  @Column({ type: 'jsonb', default: '[]' })
  ingredients: string[];

  @Column({ type: 'jsonb', default: '[]' })
  allergens: string[];

  @Column({ type: 'jsonb', default: '{}' })
  nutritional_info: Record<string, any>;

  @Column({ type: 'jsonb', default: '[]' })
  images: string[];

  @Column({ default: true })
  is_available: boolean;

  @Column({ default: false })
  is_featured: boolean;

  @Column({ nullable: true })
  preparation_time: number;

  @Column({ default: 0 })
  sort_order: number;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updated_at: Date;

  // Relations
  @ManyToOne(() => Restaurant, restaurant => restaurant.menu_items)
  @JoinColumn({ name: 'restaurant_id' })
  restaurant: Restaurant;
}