import { AuthService } from '../auth.service';
export declare class TelegramStrategy {
    private authService;
    constructor(authService: AuthService);
    validate(telegramData: any): Promise<any>;
}
