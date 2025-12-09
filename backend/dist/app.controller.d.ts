import { AppService } from './app.service';
export declare class AppController {
    private readonly appService;
    constructor(appService: AppService);
    getHealth(): {
        message: string;
        timestamp: string;
        version: string;
    };
    getVersion(): {
        version: string;
        environment: string;
    };
}
