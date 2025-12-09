-- Aivin Platform Database Schema for SQLite (TypeORM Compatible)

-- Enable foreign key constraints
PRAGMA foreign_keys = ON;

-- Users table (Telegram users + restaurant admins + super admins)
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    telegram_id INTEGER UNIQUE,
    email TEXT UNIQUE,
    password TEXT,
    first_name TEXT,
    last_name TEXT,
    username TEXT,
    phone TEXT,
    role TEXT DEFAULT 'user',
    avatar_url TEXT,
    preferences TEXT DEFAULT '{}',
    is_active BOOLEAN DEFAULT 1,
    last_active_at TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Restaurant owners/admins
CREATE TABLE restaurant_admins (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    restaurant_id TEXT,
    permissions TEXT DEFAULT '{}',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
);

-- Restaurants table
CREATE TABLE restaurants (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    cuisine_type TEXT NOT NULL,
    address TEXT NOT NULL,
    coordinates TEXT, -- Stored as 'latitude,longitude' format
    phone TEXT,
    email TEXT,
    website TEXT,
    instagram TEXT,
    telegram TEXT,
    status TEXT DEFAULT 'pending',
    rating REAL DEFAULT 0.00,
    review_count INTEGER DEFAULT 0,
    price_range INTEGER CHECK (price_range BETWEEN 1 AND 4),
    features TEXT DEFAULT '{}',
    opening_hours TEXT DEFAULT '{}',
    images TEXT DEFAULT '[]',
    owner_id TEXT,
    verified_at TEXT,
    verified_by TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id),
    FOREIGN KEY (verified_by) REFERENCES users(id)
);

-- Menu categories
CREATE TABLE menu_categories (
    id TEXT PRIMARY KEY,
    restaurant_id TEXT,
    name TEXT NOT NULL,
    description TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT 1,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
);

-- Menu items
CREATE TABLE menu_items (
    id TEXT PRIMARY KEY,
    restaurant_id TEXT,
    category_id TEXT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    original_price REAL,
    ingredients TEXT DEFAULT '[]',
    allergens TEXT DEFAULT '[]',
    nutritional_info TEXT DEFAULT '{}',
    images TEXT DEFAULT '[]',
    is_available BOOLEAN DEFAULT 1,
    is_featured BOOLEAN DEFAULT 0,
    preparation_time INTEGER,
    sort_order INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES menu_categories(id) ON DELETE SET NULL
);

-- Campaigns and special offers
CREATE TABLE campaigns (
    id TEXT PRIMARY KEY,
    restaurant_id TEXT,
    name TEXT NOT NULL,
    description TEXT,
    discount_type TEXT CHECK (discount_type IN ('percentage', 'fixed_amount', 'combo_deal')),
    discount_value REAL NOT NULL,
    min_order_amount REAL,
    max_discount_amount REAL,
    menu_items TEXT DEFAULT '[]',
    target_audience TEXT DEFAULT '{}',
    status TEXT DEFAULT 'draft',
    starts_at TEXT,
    ends_at TEXT,
    usage_limit INTEGER,
    usage_count INTEGER DEFAULT 0,
    created_by TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- User actions and behavior tracking
CREATE TABLE user_actions (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    restaurant_id TEXT,
    menu_item_id TEXT,
    campaign_id TEXT,
    action_type TEXT NOT NULL,
    metadata TEXT DEFAULT '{}',
    session_id TEXT,
    ip_address TEXT,
    user_agent TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE,
    FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE SET NULL,
    FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE SET NULL
);

-- User favorites
CREATE TABLE user_favorites (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    restaurant_id TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, restaurant_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
);

-- Transactions and payments
CREATE TABLE transactions (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    restaurant_id TEXT,
    campaign_id TEXT,
    amount REAL NOT NULL,
    discount_amount REAL DEFAULT 0,
    final_amount REAL NOT NULL,
    currency TEXT DEFAULT 'RUB',
    status TEXT DEFAULT 'pending',
    payment_method TEXT,
    payment_id TEXT,
    tinkoff_payment_id TEXT,
    items TEXT DEFAULT '[]',
    metadata TEXT DEFAULT '{}',
    confirmed_at TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE,
    FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE SET NULL
);

-- Reviews and ratings
CREATE TABLE reviews (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    restaurant_id TEXT,
    transaction_id TEXT,
    rating INTEGER CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    images TEXT DEFAULT '[]',
    is_verified BOOLEAN DEFAULT 0,
    is_moderated BOOLEAN DEFAULT 0,
    moderated_by TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE,
    FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE SET NULL,
    FOREIGN KEY (moderated_by) REFERENCES users(id)
);

-- Referral system
CREATE TABLE referrals (
    id TEXT PRIMARY KEY,
    referrer_id TEXT,
    referee_id TEXT,
    referral_code TEXT UNIQUE,
    reward_amount REAL DEFAULT 0,
    is_rewarded BOOLEAN DEFAULT 0,
    rewarded_at TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(referrer_id, referee_id),
    FOREIGN KEY (referrer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (referee_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Notifications
CREATE TABLE notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'info',
    data TEXT DEFAULT '{}',
    is_read BOOLEAN DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Analytics aggregations (for performance)
CREATE TABLE analytics_daily (
    id TEXT PRIMARY KEY,
    restaurant_id TEXT,
    date TEXT NOT NULL,
    views INTEGER DEFAULT 0,
    swipes_left INTEGER DEFAULT 0,
    swipes_right INTEGER DEFAULT 0,
    clicks INTEGER DEFAULT 0,
    bookings INTEGER DEFAULT 0,
    revenue REAL DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(restaurant_id, date),
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
);

-- Create indexes for performance
CREATE INDEX idx_users_telegram_id ON users(telegram_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_restaurants_cuisine ON restaurants(cuisine_type);
CREATE INDEX idx_restaurants_status ON restaurants(status);
CREATE INDEX idx_menu_items_restaurant ON menu_items(restaurant_id);
CREATE INDEX idx_menu_items_available ON menu_items(is_available);
CREATE INDEX idx_campaigns_restaurant ON campaigns(restaurant_id);
CREATE INDEX idx_campaigns_status ON campaigns(status);
CREATE INDEX idx_user_actions_user ON user_actions(user_id);
CREATE INDEX idx_user_actions_restaurant ON user_actions(restaurant_id);
CREATE INDEX idx_user_actions_type ON user_actions(action_type);
CREATE INDEX idx_user_actions_created ON user_actions(created_at);
CREATE INDEX idx_transactions_user ON transactions(user_id);
CREATE INDEX idx_transactions_restaurant ON transactions(restaurant_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_analytics_restaurant_date ON analytics_daily(restaurant_id, date);