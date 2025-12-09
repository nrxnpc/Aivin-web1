import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Restaurant } from './restaurant.entity';

@Entity('menu_items')
export class MenuItem {
  @PrimaryColumn('text')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'real' })
  price: number;

  @Column({ type: 'real', nullable: true })
  original_price: number;

  @Column({ type: 'text', default: '[]' })
  ingredients: string[];

  @Column({ type: 'text', default: '[]' })
  allergens: string[];

  @Column({ type: 'text', default: '{}' })
  nutritional_info: Record<string, any>;

  @Column({ type: 'text', default: '[]' })
  images: string[];

  @Column({ default: true })
  is_available: boolean;

  @Column({ default: false })
  is_featured: boolean;

  @Column({ nullable: true })
  preparation_time: number;

  @Column({ default: 0 })
  sort_order: number;

  @CreateDateColumn({ type: 'text' })
  created_at: string;

  @UpdateDateColumn({ type: 'text' })
  updated_at: string;

  // Relations
  @ManyToOne(() => Restaurant, restaurant => restaurant.menu_items)
  @JoinColumn({ name: 'restaurant_id' })
  restaurant: Restaurant;
}