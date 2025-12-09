import { Injectable } from '@nestjs/common';
import { AuthService } from '../auth.service';

@Injectable()
export class TelegramStrategy {
  constructor(private authService: AuthService) {}

  async validate(telegramData: any): Promise<any> {
    return await this.authService.validateTelegramUser(telegramData);
  }
}