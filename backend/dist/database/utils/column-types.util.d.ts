import { DataSource } from 'typeorm';
export declare function getColumnType(type: 'json' | 'timestamp' | 'uuid' | 'geometry', dataSource: DataSource): string;
export declare function getDefaultValue(type: 'json' | 'array' | 'object', dataSource: DataSource): string;
