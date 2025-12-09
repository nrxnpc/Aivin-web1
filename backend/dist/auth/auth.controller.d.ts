import { AuthService } from './auth.service';
import { TelegramAuthDto, EmailLoginDto, EmailRegisterDto, UpdatePreferencesDto } from './dto/auth.dto';
import { UserRole } from '../common/enums/user-role.enum';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    authenticateTelegram(telegramData: TelegramAuthDto): Promise<{
        access_token: string;
        token_type: string;
        expires_in: any;
        user: {
            id: string;
            telegram_id: number;
            email: string;
            first_name: string;
            last_name: string;
            username: string;
            role: UserRole;
            avatar_url: string;
            preferences: Record<string, any>;
        };
    }>;
    login(loginDto: EmailLoginDto): Promise<{
        access_token: string;
        token_type: string;
        expires_in: any;
        user: {
            id: string;
            telegram_id: number;
            email: string;
            first_name: string;
            last_name: string;
            username: string;
            role: UserRole;
            avatar_url: string;
            preferences: Record<string, any>;
        };
    }>;
    registerUser(registerDto: EmailRegisterDto): Promise<{
        access_token: string;
        token_type: string;
        expires_in: any;
        user: {
            id: string;
            telegram_id: number;
            email: string;
            first_name: string;
            last_name: string;
            username: string;
            role: UserRole;
            avatar_url: string;
            preferences: Record<string, any>;
        };
    }>;
    register(registerDto: EmailRegisterDto): Promise<{
        access_token: string;
        token_type: string;
        expires_in: any;
        user: {
            id: string;
            telegram_id: number;
            email: string;
            first_name: string;
            last_name: string;
            username: string;
            role: UserRole;
            avatar_url: string;
            preferences: Record<string, any>;
        };
    }>;
    getProfile(req: any): Promise<import("../database/entities/user.entity").User>;
    getMe(req: any): Promise<{
        id: any;
        telegram_id: any;
        email: any;
        first_name: any;
        last_name: any;
        username: any;
        role: any;
    }>;
    refreshToken(req: any): Promise<{
        access_token: string;
        token_type: string;
        expires_in: any;
        user: {
            id: string;
            telegram_id: number;
            email: string;
            first_name: string;
            last_name: string;
            username: string;
            role: UserRole;
            avatar_url: string;
            preferences: Record<string, any>;
        };
    }>;
    getUserPreferences(req: any): Promise<Record<string, any>>;
    updatePreferences(req: any, preferences: UpdatePreferencesDto): Promise<{
        message: string;
    }>;
    updatePassword(req: any, password: string): Promise<{
        message: string;
    }>;
    devLogin(userData: {
        id: number;
        first_name: string;
        last_name?: string;
        username?: string;
    }): Promise<{
        access_token: string;
        token_type: string;
        expires_in: any;
        user: {
            id: string;
            telegram_id: number;
            email: string;
            first_name: string;
            last_name: string;
            username: string;
            role: UserRole;
            avatar_url: string;
            preferences: Record<string, any>;
        };
    }>;
}
