import asyncio
import logging
from typing import List, Dict, Any, Optional
import os
from urllib.parse import urlparse
import os.path

# Try to import asyncpg for PostgreSQL, fallback to sqlite3 for SQLite
try:
    import asyncpg
    HAS_POSTGRES = True
except ImportError:
    HAS_POSTGRES = False
    asyncpg = None

try:
    import sqlite3
    import aiosqlite
    HAS_SQLITE = True
except ImportError:
    HAS_SQLITE = False
    aiosqlite = None

logger = logging.getLogger(__name__)

class DatabaseManager:
    """
    Async database manager supporting both PostgreSQL and SQLite
    """
    
    def __init__(self):
        self.pool = None
        self.connection = None
        self.database_url = os.getenv("DATABASE_URL", "sqlite:///../data/aivin.db")
        self.db_type = urlparse(self.database_url).scheme
        
        if not self.database_url:
            raise ValueError("DATABASE_URL environment variable is required")
        
        # Check if we have the required database driver
        if self.db_type in ['postgresql', 'postgres'] and not HAS_POSTGRES:
            raise ImportError("PostgreSQL database requested but asyncpg not installed")
        elif self.db_type == 'sqlite' and not HAS_SQLITE:
            raise ImportError("SQLite database requested but aiosqlite not installed")
    
    async def connect(self):
        """Initialize database connection"""
        try:
            if self.db_type in ['postgresql', 'postgres']:
                self.pool = await asyncpg.create_pool(
                    self.database_url,
                    min_size=1,
                    max_size=10,
                    command_timeout=60
                )
                logger.info("PostgreSQL connection pool created successfully")
            elif self.db_type == 'sqlite':
                # Use absolute path for SQLite
                db_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', urlparse(self.database_url).path[1:]))
                self.connection = await aiosqlite.connect(db_path)
                await self.connection.execute("PRAGMA foreign_keys = ON")
                logger.info(f"SQLite connection created successfully at {db_path}")
        except Exception as e:
            logger.error(f"Failed to create database connection: {e}")
            raise
    
    async def disconnect(self):
        """Close database connection"""
        try:
            if self.pool:
                await self.pool.close()
                logger.info("PostgreSQL connection pool closed")
            elif self.connection:
                await self.connection.close()
                logger.info("SQLite connection closed")
        except Exception as e:
            logger.error(f"Error closing database connection: {e}")
    
    async def health_check(self) -> bool:
        """Check database connectivity"""
        try:
            if self.db_type in ['postgresql', 'postgres']:
                if not self.pool:
                    return False
                async with self.pool.acquire() as connection:
                    await connection.fetchval("SELECT 1")
            elif self.db_type == 'sqlite':
                if not self.connection:
                    return False
                await self.connection.execute("SELECT 1")
            return True
        except Exception as e:
            logger.error(f"Database health check failed: {e}")
            return False
    
    async def fetch_all(self, query: str, params: List[Any] = None) -> List[Dict[str, Any]]:
        """Execute query and return all results as dictionaries"""
        try:
            if self.db_type in ['postgresql', 'postgres']:
                if not self.pool:
                    raise RuntimeError("Database pool not initialized")
                async with self.pool.acquire() as connection:
                    rows = await connection.fetch(query, *(params or []))
                    return [dict(row) for row in rows]
            elif self.db_type == 'sqlite':
                if not self.connection:
                    raise RuntimeError("Database connection not initialized")
                # Convert PostgreSQL-style parameters to SQLite-style
                if params:
                    query = query.replace('$1', '?').replace('$2', '?').replace('$3', '?').replace('$4', '?').replace('$5', '?')
                cursor = await self.connection.execute(query, params or [])
                rows = await cursor.fetchall()
                # Get column names
                columns = [description[0] for description in cursor.description]
                return [dict(zip(columns, row)) for row in rows]
        except Exception as e:
            logger.error(f"Query execution failed: {e}")
            raise
    
    async def fetch_one(self, query: str, params: List[Any] = None) -> Optional[Dict[str, Any]]:
        """Execute query and return first result as dictionary"""
        try:
            if self.db_type in ['postgresql', 'postgres']:
                if not self.pool:
                    raise RuntimeError("Database pool not initialized")
                async with self.pool.acquire() as connection:
                    row = await connection.fetchrow(query, *(params or []))
                    return dict(row) if row else None
            elif self.db_type == 'sqlite':
                if not self.connection:
                    raise RuntimeError("Database connection not initialized")
                # Convert PostgreSQL-style parameters to SQLite-style
                if params:
                    query = query.replace('$1', '?').replace('$2', '?').replace('$3', '?').replace('$4', '?').replace('$5', '?')
                cursor = await self.connection.execute(query, params or [])
                row = await cursor.fetchone()
                if row:
                    # Get column names
                    columns = [description[0] for description in cursor.description]
                    return dict(zip(columns, row))
                return None
        except Exception as e:
            logger.error(f"Query execution failed: {e}")
            raise
    
    async def execute(self, query: str, params: List[Any] = None) -> str:
        """Execute query and return status"""
        try:
            if self.db_type in ['postgresql', 'postgres']:
                if not self.pool:
                    raise RuntimeError("Database pool not initialized")
                async with self.pool.acquire() as connection:
                    result = await connection.execute(query, *(params or []))
                    return result
            elif self.db_type == 'sqlite':
                if not self.connection:
                    raise RuntimeError("Database connection not initialized")
                # Convert PostgreSQL-style parameters to SQLite-style
                if params:
                    query = query.replace('$1', '?').replace('$2', '?').replace('$3', '?').replace('$4', '?').replace('$5', '?')
                await self.connection.execute(query, params or [])
                await self.connection.commit()  # Commit for SQLite
                return "SUCCESS"
        except Exception as e:
            logger.error(f"Query execution failed: {e}")
            raise
    
    async def fetch_val(self, query: str, params: List[Any] = None) -> Any:
        """Execute query and return single value"""
        try:
            if self.db_type in ['postgresql', 'postgres']:
                if not self.pool:
                    raise RuntimeError("Database pool not initialized")
                async with self.pool.acquire() as connection:
                    return await connection.fetchval(query, *(params or []))
            elif self.db_type == 'sqlite':
                if not self.connection:
                    raise RuntimeError("Database connection not initialized")
                # Convert PostgreSQL-style parameters to SQLite-style
                if params:
                    query = query.replace('$1', '?').replace('$2', '?').replace('$3', '?').replace('$4', '?').replace('$5', '?')
                cursor = await self.connection.execute(query, params or [])
                row = await cursor.fetchone()
                return row[0] if row else None
        except Exception as e:
            logger.error(f"Query execution failed: {e}")
            raise