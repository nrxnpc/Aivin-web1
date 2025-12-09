export declare class AppService {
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
