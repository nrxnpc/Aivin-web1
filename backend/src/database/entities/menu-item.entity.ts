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

  @Column({ type: 'simple-json', default: '[]' })
  ingredients: string[];

  @Column({ type: 'simple-json', default: '[]' })
  allergens: string[];

  @Column({ type: 'simple-json', default: '{}' })
  nutritional_info: Record<string, any>;

  @Column({ type: 'simple-json', default: '[]' })
  images: string[];

  @Column({ default: true })
  is_available: boolean;

  @Column({ default: false })
  is_featured: boolean;

  @Column({ nullable: true })
  preparation_time: number;

  @Column({ default: 0 })
  sort_order: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @ManyToOne(() => Restaurant, restaurant => restaurant.menu_items)
  @JoinColumn({ name: 'restaurant_id' })
  restaurant: Restaurant;
}