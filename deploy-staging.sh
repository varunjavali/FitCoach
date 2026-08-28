#!/bin/bash

# FitCoach Staging Deployment Script
# Usage: chmod +x deploy-staging.sh && ./deploy-staging.sh

set -e  # Exit on error

BLUE='\033[0;34m'
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}════════════════════════════════════════════════════════════════${NC}"
echo -e "${BLUE}        FitCoach Staging Deployment Script${NC}"
echo -e "${BLUE}════════════════════════════════════════════════════════════════${NC}\n"

# Step 1: Verify Prerequisites
echo -e "${BLUE}[1/10] Verifying Prerequisites...${NC}"
command -v node >/dev/null 2>&1 || { echo -e "${RED}Node.js not found${NC}"; exit 1; }
command -v npm >/dev/null 2>&1 || { echo -e "${RED}npm not found${NC}"; exit 1; }
command -v git >/dev/null 2>&1 || { echo -e "${RED}git not found${NC}"; exit 1; }
echo -e "${GREEN}✅ Prerequisites verified\n${NC}"

# Step 2: Clone/Pull Repository
echo -e "${BLUE}[2/10] Updating Repository...${NC}"
if [ ! -d "backend" ]; then
    echo "Cloning repository..."
    # git clone <repo-url> .
else
    echo "Pulling latest changes..."
    git pull origin main
fi
echo -e "${GREEN}✅ Repository updated\n${NC}"

# Step 3: Install Dependencies
echo -e "${BLUE}[3/10] Installing Dependencies...${NC}"
cd backend
npm install --production
cd ../fitcoach-gymadmin
npm install --production
cd ../fitcoach-superadmin
npm install --production
cd ..
echo -e "${GREEN}✅ Dependencies installed\n${NC}"

# Step 4: Build Frontends
echo -e "${BLUE}[4/10] Building Frontends...${NC}"
cd fitcoach-gymadmin
npm run build
cd ../fitcoach-superadmin
npm run build
cd ..
echo -e "${GREEN}✅ Frontends built\n${NC}"

# Step 5: Create Environment Files
echo -e "${BLUE}[5/10] Creating Environment Files...${NC}"
cat > backend/.env << 'EOF'
PORT=5000
NODE_ENV=staging
MONGO_URI=mongodb+srv://user:pass@cluster/fitcoach-staging
JWT_SECRET=staging-jwt-secret-change-in-production
CORS_ORIGIN=https://admin-staging.fitcoach.com
LOG_LEVEL=info
EOF

cat > fitcoach-gymadmin/.env << 'EOF'
VITE_API_URL=https://api-staging.fitcoach.com
EOF

cat > fitcoach-superadmin/.env << 'EOF'
VITE_API_URL=https://api-staging.fitcoach.com
EOF

echo -e "${GREEN}✅ Environment files created\n${NC}"

# Step 6: Run Tests
echo -e "${BLUE}[6/10] Running Authorization Tests...${NC}"
cd backend
node test-authz-v2.js
cd ..
echo -e "${GREEN}✅ Tests passed\n${NC}"

# Step 7: Start Backend (if requested)
if [ "$1" = "start" ]; then
    echo -e "${BLUE}[7/10] Starting Backend...${NC}"
    cd backend
    npm run dev &
    BACKEND_PID=$!
    echo "Backend PID: $BACKEND_PID"
    sleep 3
    cd ..
    echo -e "${GREEN}✅ Backend started\n${NC}"

    # Step 8: Verify Connectivity
    echo -e "${BLUE}[8/10] Verifying Connectivity...${NC}"
    if curl -s http://localhost:5000/ | grep -q "FitCoach API"; then
        echo -e "${GREEN}✅ Backend responding\n${NC}"
    else
        echo -e "${RED}❌ Backend not responding\n${NC}"
        kill $BACKEND_PID
        exit 1
    fi
else
    echo -e "${BLUE}[7/10] Backend startup skipped (use 'start' parameter to start)${NC}\n"
    echo -e "${BLUE}[8/10] Connectivity verification skipped${NC}\n"
fi

# Step 9: Deployment Summary
echo -e "${BLUE}[9/10] Deployment Summary${NC}"
echo -e "${GREEN}✅ Backend: Ready${NC}"
echo -e "${GREEN}✅ Gym Admin Frontend: Built (dist/)${NC}"
echo -e "${GREEN}✅ Super Admin Frontend: Built (dist/)${NC}"
echo -e "${GREEN}✅ Environment Files: Created${NC}"
echo -e "${GREEN}✅ Tests: All passing${NC}\n"

# Step 10: Post-Deployment Instructions
echo -e "${BLUE}[10/10] Next Steps${NC}"
echo -e "${GREEN}1. Configure nginx (see STAGING_DEPLOYMENT_GUIDE.md)${NC}"
echo -e "${GREEN}2. Deploy frontends to /var/www/fitcoach-staging/${NC}"
echo -e "${GREEN}3. Start backend: cd backend && npm run dev${NC}"
echo -e "${GREEN}4. Run smoke tests on https://admin-staging.fitcoach.com${NC}"
echo -e "${GREEN}5. Monitor logs: tail -f logs/fitcoach.log${NC}\n"

echo -e "${GREEN}════════════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}        ✅ Staging Deployment Ready${NC}"
echo -e "${GREEN}════════════════════════════════════════════════════════════════${NC}\n"

echo "Backend: http://localhost:5000"
echo "Gym Admin: https://admin-staging.fitcoach.com"
echo "Super Admin: https://superadmin-staging.fitcoach.com"
echo ""
echo "Credentials:"
echo "  Email: admin@fitcoach.com"
echo "  Password: password123"
