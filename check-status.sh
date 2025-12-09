#!/bin/bash

echo "🔍 Checking Aivin System Status..."
echo "=================================="

# Check if ports are in use
echo "📊 Port Status:"
echo "Port 3000 (Frontend):"
lsof -i:3000 2>/dev/null || echo "  ❌ Not running"

echo "Port 3001 (Backend):"
lsof -i:3001 2>/dev/null || echo "  ❌ Not running"

echo "Port 8000 (AI Engine):"
lsof -i:8000 2>/dev/null || echo "  ❌ Not running"

echo "Port 6379 (Redis):"
lsof -i:6379 2>/dev/null || echo "  ❌ Not running"

echo ""
echo "🌐 Service Health Check:"

# Test AI Engine
echo "AI Engine (localhost:8000):"
if curl -s http://localhost:8000/ >/dev/null 2>&1; then
    echo "  ✅ Responding"
    curl -s http://localhost:8000/ | jq . 2>/dev/null || curl -s http://localhost:8000/
else
    echo "  ❌ Not responding"
fi

echo ""
echo "Backend (localhost:3001):"
if curl -s http://localhost:3001/health >/dev/null 2>&1; then
    echo "  ✅ Responding"
else
    echo "  ❌ Not responding"
fi

echo ""
echo "Frontend (localhost:3000):"
if curl -s http://localhost:3000/ >/dev/null 2>&1; then
    echo "  ✅ Responding"
else
    echo "  ❌ Not responding"
fi

echo ""
echo "🔄 Running Processes:"
ps aux | grep -E "(uvicorn|node|npm)" | grep -v grep | head -10

echo ""
echo "📁 Project Files:"
ls -la "/Users/aleksandrpestrakov/Desktop/Aivin web" | head -10

echo ""
echo "Status check complete!"