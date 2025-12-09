import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { User } from '../database/entities/user.entity';
import { UserRole } from '../common/enums/user-role.enum';
import { TelegramAuthDto, EmailLoginDto, EmailRegisterDto } from './dto/auth.dto';
export declare class AuthService {
    private userRepository;
    private jwtService;
    private configService;
    private readonly logger;
    constructor(userRepository: Repository<User>, jwtService: JwtService, configService: ConfigService);
    authenticateWithTelegram(telegramData: TelegramAuthDto): Promise<{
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
    devLogin(telegramData: any): Promise<{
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
    authenticateWithEmail(loginDto: EmailLoginDto): Promise<{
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
    registerRestaurantAdmin(registerDto: EmailRegisterDto): Promise<{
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
    validateUser(userId: string): Promise<User | null>;
    validateUser(email: string, password: string): Promise<User | null>;
    validateTelegramUser(telegramData: any): Promise<User | null>;
    generateAuthResponse(user: User): {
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
    };
    private verifyTelegramAuth;
    updateUserPreferences(userId: string, preferences: Record<string, any>): Promise<{
        message: string;
    }>;
    updateUserPassword(userId: string, newPassword: string): Promise<void>;
    getUserProfile(userId: string): Promise<User>;
    refreshToken(userId: string): Promise<{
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
