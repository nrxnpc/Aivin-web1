"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const user_entity_1 = require("../database/entities/user.entity");
const user_role_enum_1 = require("../common/enums/user-role.enum");
let AuthService = AuthService_1 = class AuthService {
    constructor(userRepository, jwtService, configService) {
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.configService = configService;
        this.logger = new common_1.Logger(AuthService_1.name);
    }
    async authenticateWithTelegram(telegramData) {
        const isDevelopment = this.configService.get('NODE_ENV') === 'development';
        if (!isDevelopment) {
            const isValid = this.verifyTelegramAuth(telegramData);
            if (!isValid) {
                this.logger.warn('Invalid Telegram authentication data', telegramData);
                throw new common_1.UnauthorizedException('Invalid Telegram authentication data');
            }
        }
        else {
            this.logger.log('Skipping Telegram auth verification in development mode');
        }
        let user = await this.userRepository.findOne({
            where: { telegram_id: telegramData.id },
        });
        if (!user) {
            user = this.userRepository.create({
                telegram_id: telegramData.id,
                first_name: telegramData.first_name,
                last_name: telegramData.last_name,
                username: telegramData.username,
                role: user_role_enum_1.UserRole.USER,
                avatar_url: telegramData.photo_url,
                is_active: true,
                last_active_at: new Date(),
            });
            await this.userRepository.save(user);
        }
        else {
            user.first_name = telegramData.first_name;
            user.last_name = telegramData.last_name;
            user.username = telegramData.username;
            user.avatar_url = telegramData.photo_url;
            user.last_active_at = new Date();
            await this.userRepository.save(user);
        }
        return this.generateAuthResponse(user);
    }
    async devLogin(telegramData) {
        let user = await this.userRepository.findOne({
            where: { telegram_id: telegramData.id },
        });
        if (!user) {
            user = this.userRepository.create({
                telegram_id: telegramData.id,
                first_name: telegramData.first_name,
                last_name: telegramData.last_name,
                username: telegramData.username,
                role: user_role_enum_1.UserRole.USER,
                is_active: true,
                last_active_at: new Date(),
            });
            await this.userRepository.save(user);
        }
        else {
            user.first_name = telegramData.first_name;
            user.last_name = telegramData.last_name;
            user.username = telegramData.username;
            user.last_active_at = new Date();
            await this.userRepository.save(user);
        }
        return this.generateAuthResponse(user);
    }
    async authenticateWithEmail(loginDto) {
        const user = await this.userRepository.findOne({
            where: { email: loginDto.email },
            select: [
                'id', 'telegram_id', 'email', 'first_name', 'last_name',
                'username', 'phone', 'role', 'avatar_url', 'preferences',
                'is_active', 'last_active_at', 'created_at', 'updated_at', 'password'
            ]
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const isPasswordValid = await bcrypt.compare(loginDto.password, user.password || '');
        if (!isPasswordValid) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        if (!user.is_active) {
            throw new common_1.UnauthorizedException('Account is deactivated');
        }
        user.last_active_at = new Date();
        await this.userRepository.save(user);
        return this.generateAuthResponse(user);
    }
    async registerUser(registerDto) {
        const existingUser = await this.userRepository.findOne({
            where: { email: registerDto.email },
        });
        if (existingUser) {
            throw new common_1.BadRequestException('Email already registered');
        }
        const hashedPassword = await bcrypt.hash(registerDto.password, 12);
        const user = this.userRepository.create({
            email: registerDto.email,
            first_name: registerDto.first_name,
            last_name: registerDto.last_name,
            password: hashedPassword,
            role: user_role_enum_1.UserRole.USER,
            is_active: true,
        });
        await this.userRepository.save(user);
        return this.generateAuthResponse(user);
    }
    async registerRestaurantAdmin(registerDto) {
        const existingUser = await this.userRepository.findOne({
            where: { email: registerDto.email },
        });
        if (existingUser) {
            throw new common_1.BadRequestException('Email already registered');
        }
        const hashedPassword = await bcrypt.hash(registerDto.password, 12);
        const user = this.userRepository.create({
            email: registerDto.email,
            first_name: registerDto.first_name,
            last_name: registerDto.last_name,
            phone: registerDto.phone,
            password: hashedPassword,
            role: user_role_enum_1.UserRole.RESTAURANT_ADMIN,
            is_active: true,
        });
        await this.userRepository.save(user);
        return this.generateAuthResponse(user);
    }
    async validateUser(userIdOrEmail, password) {
        if (password) {
            const user = await this.userRepository.findOne({
                where: { email: userIdOrEmail },
            });
            if (!user) {
                return null;
            }
            const isPasswordValid = await bcrypt.compare(password, user.password || '');
            if (!isPasswordValid || !user.is_active) {
                return null;
            }
            return user;
        }
        else {
            const user = await this.userRepository.findOne({
                where: { id: userIdOrEmail, is_active: true },
            });
            return user;
        }
    }
    async validateTelegramUser(telegramData) {
        try {
            const result = await this.authenticateWithTelegram(telegramData);
            const user = await this.userRepository.findOne({
                where: { telegram_id: telegramData.id }
            });
            return user;
        }
        catch {
            return null;
        }
    }
    generateAuthResponse(user) {
        const payload = {
            sub: user.id,
            telegram_id: user.telegram_id,
            email: user.email,
            role: user.role,
        };
        const accessToken = this.jwtService.sign(payload);
        return {
            access_token: accessToken,
            token_type: 'bearer',
            expires_in: this.configService.get('JWT_EXPIRATION', '7d'),
            user: {
                id: user.id,
                telegram_id: user.telegram_id,
                email: user.email,
                first_name: user.first_name,
                last_name: user.last_name,
                username: user.username,
                role: user.role,
                avatar_url: user.avatar_url,
                preferences: user.preferences,
            },
        };
    }
    verifyTelegramAuth(data) {
        const botToken = this.configService.get('TELEGRAM_BOT_TOKEN');
        if (!botToken) {
            throw new Error('TELEGRAM_BOT_TOKEN not configured');
        }
        const dataCheckString = Object.keys(data)
            .filter(key => key !== 'hash')
            .sort()
            .map(key => `${key}=${data[key]}`)
            .join('\n');
        const secretKey = crypto
            .createHmac('sha256', 'WebAppData')
            .update(botToken)
            .digest();
        const calculatedHash = crypto
            .createHmac('sha256', secretKey)
            .update(dataCheckString)
            .digest('hex');
        return calculatedHash === data.hash;
    }
    async updateUserPreferences(userId, preferences) {
        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user) {
            throw new common_1.UnauthorizedException('User not found');
        }
        user.preferences = { ...user.preferences, ...preferences };
        await this.userRepository.save(user);
        return { message: 'Preferences updated successfully' };
    }
    async updateUserPassword(userId, newPassword) {
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const hashedPassword = await bcrypt.hash(newPassword, 12);
        user.password = hashedPassword;
        await this.userRepository.save(user);
    }
    async getUserProfile(userId) {
        const user = await this.userRepository.findOne({
            where: { id: userId },
            select: [
                'id', 'telegram_id', 'email', 'first_name', 'last_name',
                'username', 'role', 'avatar_url', 'preferences', 'created_at'
            ],
        });
        if (!user) {
            throw new common_1.UnauthorizedException('User not found');
        }
        return user;
    }
    async refreshToken(userId) {
        const user = await this.validateUser(userId);
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid token');
        }
        return this.generateAuthResponse(user);
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        jwt_1.JwtService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map