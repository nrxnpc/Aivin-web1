"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getColumnType = getColumnType;
exports.getDefaultValue = getDefaultValue;
function getColumnType(type, dataSource) {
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
function getDefaultValue(type, dataSource) {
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
//# sourceMappingURL=column-types.util.js.map