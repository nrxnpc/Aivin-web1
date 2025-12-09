import { DataSource } from 'typeorm';

// Utility function to get database-specific column type
export function getColumnType(type: 'json' | 'timestamp' | 'uuid' | 'geometry', dataSource: DataSource): string {
  // For SQLite
  if (dataSource.options.type === 'sqlite') {
    switch (type) {
      case 'json':
        return 'text';
      case 'timestamp':
        return 'text';
      case 'uuid':
        return 'text';
      case 'geometry':
        return 'text';
      default:
        return type;
    }
  }
  
  // For PostgreSQL
  switch (type) {
    case 'json':
      return 'jsonb';
    case 'timestamp':
      return 'timestamp with time zone';
    case 'uuid':
      return 'uuid';
    case 'geometry':
      return 'geometry';
    default:
      return type;
  }
}

// Utility function to get default values for SQLite
export function getDefaultValue(type: 'json' | 'array' | 'object', dataSource: DataSource): string {
  // For SQLite, we need to store JSON as text
  if (dataSource.options.type === 'sqlite') {
    switch (type) {
      case 'json':
        return "'{}'";
      case 'array':
        return "'[]'";
      case 'object':
        return "'{}'";
      default:
        return "''";
    }
  }
  
  // For PostgreSQL
  switch (type) {
    case 'json':
      return "'{}'";
    case 'array':
      return "'[]'";
    case 'object':
      return "'{}'";
    default:
      return "''";
  }
}