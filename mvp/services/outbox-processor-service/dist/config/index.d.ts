export declare const config: {
    database: {
        host: string;
        port: number;
        database: string;
        user: string;
        password: string | undefined;
    };
    kafka: {
        brokers: string[];
        ssl: boolean;
        sasl: boolean;
        username: string | undefined;
        password: string | undefined;
    };
    outbox: {
        pollInterval: number;
        batchSize: number;
        cleanupDays: number;
    };
    server: {
        port: number;
    };
};
//# sourceMappingURL=index.d.ts.map