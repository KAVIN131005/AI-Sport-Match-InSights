#!/bin/bash

# AI Sports Match Insight Engine - Startup Script
# This script verifies the environment and starts both backend and frontend

echo "🚀 AI Sports Match Insight Engine - Startup"
echo "==========================================="
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check Python
echo -e "${YELLOW}Checking Python...${NC}"
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}❌ Python 3 not found. Install Python 3.11+${NC}"
    exit 1
fi
PYTHON_VERSION=$(python3 --version)
echo -e "${GREEN}✅ $PYTHON_VERSION${NC}"

# Check Node
echo -e "${YELLOW}Checking Node.js...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js not found. Install Node.js 16+${NC}"
    exit 1
fi
NODE_VERSION=$(node --version)
echo -e "${GREEN}✅ Node $NODE_VERSION${NC}"

# Check npm
echo -e "${YELLOW}Checking npm...${NC}"
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm not found${NC}"
    exit 1
fi
NPM_VERSION=$(npm --version)
echo -e "${GREEN}✅ npm $NPM_VERSION${NC}"

echo ""
echo "==========================================="
echo -e "${GREEN}✅ Environment check passed${NC}"
echo "==========================================="
echo ""

echo -e "${YELLOW}Next steps:${NC}"
echo ""
echo "1. Terminal 1 - Start Backend:"
echo "   cd backend"
echo "   uvicorn app.main:app --reload"
echo ""
echo "2. Terminal 2 - Start Frontend:"
echo "   cd frontend"
echo "   npm run dev"
echo ""
echo "3. Open in Browser:"
echo "   http://localhost:5173"
echo ""
echo "==========================================="
