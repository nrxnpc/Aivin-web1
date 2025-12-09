export declare class TelegramAuthDto {
    id: number;
    first_name: string;
    last_name?: string;
    username?: string;
    language_code?: string;
    photo_url?: string;
    auth_date: number;
    hash: string;
}
export declare class EmailLoginDto {
    email: string;
    password: string;
}
export declare class EmailRegisterDto {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    phone?: string;
}
export declare class UpdatePreferencesDto {
    budget_min?: number;
    budget_max?: number;
    preferred_cuisines?: string[];
    max_distance?: number;
    people_count?: number;
    dietary_restrictions?: string[];
}
export declare class AuthResponseDto {
    access_token: string;
    token_type: string;
    expires_in: string;
    user: {
        id: string;
        telegram_id?: number;
        email?: string;
        first_name: string;
        last_name?: string;
        username?: string;
        role: string;
        avatar_url?: string;
        preferences: Record<string, any>;
    };
}
