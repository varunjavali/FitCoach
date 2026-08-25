# FitCoach - Staging Deployment Guide

**Date:** 2026-08-25  
**Status:** Ready for Staging  
**Environment:** Staging  
**Estimated Duration:** 2-4 hours

---

## Pre-Deployment Checklist

### Prerequisites ✅
- [x] Production readiness audit complete
- [x] Security hardening applied
- [x] All tests passing (39/39)
- [x] Documentation complete
- [x] No production blockers

### Infrastructure Requirements
- [ ] Staging server with 2GB+ RAM
- [ ] Node.js 18+ installed
- [ ] MongoDB Atlas or local MongoDB
- [ ] nginx or reverse proxy
- [ ] SSL/TLS certificate (self-signed OK for staging)
- [ ] Port 5000 available (backend)
- [ ] Port 5174, 5175 available (frontends)

---

## Step 1: Prepare Staging Environment

### 1.1 Clone Repository
```bash
# Clone or pull latest code
git clone <repository-url> fitcoach-staging
cd fitcoach-staging

# Verify branch
git branch -a
git checkout main
```

### 1.2 Create Staging .env Files

**Backend (.env) - Use Strong, Unique Secrets:**
```bash
# Generate strong secrets
JWT_SECRET=$(openssl rand -base64 32)
MONGO_PASS=$(openssl rand -base64 16)

cat > backend/.env << EOF
PORT=5000
NODE_ENV=staging
MONGO_URI=mongodb+srv://staging_user:${MONGO_PASS}@staging-cluster/fitcoach-staging
JWT_SECRET=${JWT_SECRET}
CORS_ORIGIN=https://admin-staging.fitcoach.com
LOG_LEVEL=info

# Super Admin provisioning (set only for initial seed, then remove)
SUPER_ADMIN_EMAIL=admin@staging.fitcoach.com
SUPER_ADMIN_PASSWORD=$(openssl rand -base64 12)Aa1!
SUPER_ADMIN_NAME=Staging Administrator
SUPER_ADMIN_PHONE=+1-555-0100
EOF

# Save credentials securely (do not commit)
echo "GENERATED CREDENTIALS - Save to secure vault:" > .credentials.staging.txt
grep "SUPER_ADMIN" backend/.env >> .credentials.staging.txt
echo "✅ Credentials saved to .credentials.staging.txt"
```

⚠️ **SECURITY NOTICE:**
- Store `.credentials.staging.txt` in a secure secret manager (AWS Secrets Manager, HashiCorp Vault, etc.)
- Never commit credentials to git
- Rotate credentials regularly
- Use environment-based credential injection in production

**Frontend Gym Admin (.env):**
```bash
cat > fitcoach-gymadmin/.env << 'EOF'
VITE_API_URL=https://api-staging.fitcoach.com
EOF
```

**Frontend Super Admin (.env):**
```bash
cat > fitcoach-superadmin/.env << 'EOF'
VITE_API_URL=https://api-staging.fitcoach.com
EOF
```

### 1.3 Verify .env Files in .gitignore
```bash
cat backend/.gitignore | grep "\.env"
# Should show: .env, .env.local, .env.*.local
```

---

## Step 2: Install Dependencies

### 2.1 Backend
```bash
cd backend
npm install
npm audit --production

# Expected: no critical vulnerabilities
```

### 2.2 Gym Admin Frontend
```bash
cd ../fitcoach-gymadmin
npm install
npm audit --production
```

### 2.3 Super Admin Frontend
```bash
cd ../fitcoach-superadmin
npm install
npm audit --production
```

---

## Step 3: Build Frontend Applications

### 3.1 Gym Admin
```bash
cd fitcoach-gymadmin
npm run build

# Verify output
ls -lh dist/
# Should contain: index.html, assets/
```

### 3.2 Super Admin
```bash
cd ../fitcoach-superadmin
npm run build

# Verify output
ls -lh dist/
# Should contain: index.html, assets/
```

---

## Step 4: Configure Reverse Proxy (nginx)

### 4.1 Create nginx Configuration

```nginx
# /etc/nginx/sites-available/fitcoach-staging

upstream api_backend {
    server localhost:5000;
}

upstream gym_admin {
    server localhost:5174;
}

upstream super_admin {
    server localhost:5175;
}

# API Backend
server {
    listen 443 ssl http2;
    server_name api-staging.fitcoach.com;
    
    ssl_certificate /etc/ssl/certs/fitcoach-staging.crt;
    ssl_certificate_key /etc/ssl/private/fitcoach-staging.key;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    
    client_max_body_size 10M;
    
    location / {
        proxy_pass http://api_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # CORS Headers
        add_header 'Access-Control-Allow-Origin' '$http_origin' always;
        add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, OPTIONS' always;
        add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization' always;
        
        if ($request_method = 'OPTIONS') {
            return 204;
        }
    }
}

# Gym Admin Frontend
server {
    listen 443 ssl http2;
    server_name admin-staging.fitcoach.com;
    
    ssl_certificate /etc/ssl/certs/fitcoach-staging.crt;
    ssl_certificate_key /etc/ssl/private/fitcoach-staging.key;
    
    root /var/www/fitcoach-staging/fitcoach-gymadmin/dist;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}

# Super Admin Frontend
server {
    listen 443 ssl http2;
    server_name superadmin-staging.fitcoach.com;
    
    ssl_certificate /etc/ssl/certs/fitcoach-staging.crt;
    ssl_certificate_key /etc/ssl/private/fitcoach-staging.key;
    
    root /var/www/fitcoach-staging/fitcoach-superadmin/dist;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}

# HTTP Redirect to HTTPS
server {
    listen 80;
    server_name api-staging.fitcoach.com admin-staging.fitcoach.com superadmin-staging.fitcoach.com;
    return 301 https://$server_name$request_uri;
}
```

### 4.2 Enable nginx Configuration
```bash
sudo ln -s /etc/nginx/sites-available/fitcoach-staging /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Reload nginx
sudo systemctl reload nginx
```

---

## Step 5: Start Backend Services

### 5.1 Option A: Using npm (Development Only)
```bash
cd backend
npm run dev

# Output should show:
# MongoDB Connected
# FitCoach API Running on Port 5000
```

### 5.2 Option B: Using PM2 (Recommended for Staging) ⭐
```bash
# Install PM2 globally
npm install -g pm2

# Start backend with PM2
cd backend
pm2 start server.js --name "fitcoach-backend" \
  --env NODE_ENV=staging \
  --max-memory-restart 500M \
  --instance-var NODE_APP_INSTANCE \
  --wait-ready \
  --listen-timeout 3000

# View logs
pm2 logs fitcoach-backend

# Monitor
pm2 monit fitcoach-backend

# Graceful restart (recommended)
pm2 restart fitcoach-backend --wait-ready

# Setup auto-restart on reboot
pm2 startup
pm2 save

# Check status
pm2 status
```

### 5.3 Option C: Using systemd (Production-Ready)
```bash
# Create systemd service file
sudo tee /etc/systemd/system/fitcoach-backend.service > /dev/null << EOF
[Unit]
Description=FitCoach Backend API
After=network.target

[Service]
Type=simple
User=fitcoach
WorkingDirectory=/opt/fitcoach/backend
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=5s
Environment="NODE_ENV=staging"

[Install]
WantedBy=multi-user.target
EOF

# Enable and start service
sudo systemctl daemon-reload
sudo systemctl enable fitcoach-backend
sudo systemctl start fitcoach-backend

# Check status
sudo systemctl status fitcoach-backend

# View logs
sudo journalctl -u fitcoach-backend -f
```

---

## Step 6: Verify Backend Connectivity

### 6.1 Health Check
```bash
# Test backend is running
curl http://localhost:5000/

# Expected: "FitCoach API Running"
```

### 6.2 Database Connection
```bash
# Test database access
curl -X POST http://localhost:5000/api/super-admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@fitcoach.com","password":"password123"}'

# Expected: 200 response with token
```

### 6.3 CORS Headers
```bash
curl -X OPTIONS http://localhost:5000/api/super-admin/login \
  -H "Origin: https://admin-staging.fitcoach.com" \
  -H "Access-Control-Request-Method: POST" \
  -v

# Check for Access-Control-Allow-Origin header
```

---

## Step 7: Deploy Frontends

### 7.1 Deploy Gym Admin
```bash
# Copy built files to nginx root
sudo cp -r fitcoach-gymadmin/dist/* /var/www/fitcoach-staging/fitcoach-gymadmin/

# Verify files
ls /var/www/fitcoach-staging/fitcoach-gymadmin/
```

### 7.2 Deploy Super Admin
```bash
# Copy built files to nginx root
sudo cp -r fitcoach-superadmin/dist/* /var/www/fitcoach-staging/fitcoach-superadmin/

# Verify files
ls /var/www/fitcoach-staging/fitcoach-superadmin/
```

---

## Step 8: Run Regression Tests

### 8.1 Authorization Tests
```bash
cd backend
node test-authz-v2.js

# Expected output:
# TOTAL: 39  PASSED: 39  FAILED: 0
```

### 8.2 Manual API Test
```bash
# Super Admin Dashboard
curl -X GET https://api-staging.fitcoach.com/api/super-admin/dashboard \
  -H "Authorization: Bearer <token-from-login>" \
  -H "Content-Type: application/json"

# Expected: 200 response with dashboard stats
```

---

## Step 9: Frontend Smoke Tests

### 9.1 Super Admin Portal
**URL:** https://superadmin-staging.fitcoach.com

**Test Workflow:**
1. ✅ Load login page
2. ✅ Enter admin@fitcoach.com / password123
3. ✅ Verify successful login
4. ✅ Check dashboard loads (60 gyms displayed)
5. ✅ Navigate to Gyms page
6. ✅ Click a gym to view details
7. ✅ Test edit gym name and save
8. ✅ Test toggle active/inactive
9. ✅ Test search functionality
10. ✅ Navigate to Analytics
11. ✅ Navigate to Profile
12. ✅ Logout

**Expected:** All pages load, data displays, no console errors

### 9.2 Gym Admin Portal
**URL:** https://admin-staging.fitcoach.com

**Test Workflow:**
1. ✅ Load registration page
2. ✅ Create test gym account
3. ✅ Login with new account
4. ✅ Verify dashboard loads
5. ✅ Create test trainer
6. ✅ Create test client
7. ✅ Assign client to trainer
8. ✅ View payments
9. ✅ Test navigation
10. ✅ Logout

**Expected:** All features operational, no API errors

---

## Step 10: Monitor Staging Deployment

### 10.1 Backend Logs
```bash
# View backend logs
pm2 logs fitcoach-backend

# Check for errors
pm2 logs fitcoach-backend | grep ERROR
```

### 10.2 nginx Error Logs
```bash
# View nginx errors
sudo tail -f /var/log/nginx/error.log

# Check access logs
sudo tail -f /var/log/nginx/access.log
```

### 10.3 MongoDB Connection
```bash
# Monitor MongoDB connections
# (From your MongoDB provider dashboard or local MongoDB)
```

---

## Troubleshooting Guide

### Backend Won't Start

**Check if port 5000 is in use:**
```bash
lsof -i :5000
# Shows process using port
```

**Graceful process shutdown (Preferred):**
```bash
# Using PM2 (Preferred)
pm2 stop fitcoach-backend
pm2 delete fitcoach-backend

# Using systemd
sudo systemctl stop fitcoach-backend

# Using curl signal (if app supports)
curl -X POST http://localhost:5000/shutdown

# Last resort: forceful kill (use only if graceful fails)
kill -TERM <PID>  # SIGTERM - allows cleanup (15s timeout)
sleep 2
kill -9 <PID>     # SIGKILL - only if SIGTERM failed
```

**Check MongoDB connection:**
```bash
# Test connection string
mongosh "<MONGO_URI>"

# Verify credentials
echo $MONGO_URI | grep -o "mongodb[^/]*"

# Test from backend
curl -X POST http://localhost:5000/api/super-admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test"}'
```

**Verify .env file:**
```bash
cat backend/.env | grep MONGO_URI
# Should NOT show placeholder values
```

### Frontend Shows "Cannot Connect to API"
```bash
# Check CORS headers
curl -X OPTIONS https://api-staging.fitcoach.com/api/super-admin/login \
  -H "Origin: https://superadmin-staging.fitcoach.com" \
  -H "Access-Control-Request-Method: POST" \
  -v

# Verify API URL in frontend
cat fitcoach-superadmin/.env | grep VITE_API_URL

# Check nginx configuration
sudo nginx -t
sudo systemctl reload nginx
```

### Authorization Tests Fail
```bash
# Ensure backend is running
curl http://localhost:5000/

# Verify test database has data
# Create fresh test data if needed
node seed-superadmin.js

# Run tests again
node test-authz-v2.js
```

### SSL Certificate Issues
```bash
# Generate self-signed certificate for staging (if needed)
sudo openssl req -x509 -nodes -days 365 \
  -newkey rsa:2048 \
  -keyout /etc/ssl/private/fitcoach-staging.key \
  -out /etc/ssl/certs/fitcoach-staging.crt

# Update nginx configuration with certificate paths
# Reload nginx
sudo systemctl reload nginx
```

---

## Performance Verification

### 10.1 Response Times
```bash
# Test API response time
time curl https://api-staging.fitcoach.com/api/super-admin/dashboard \
  -H "Authorization: Bearer <token>"

# Expected: <500ms
```

### 10.2 Load Testing (Optional)
```bash
# Install Apache Bench
sudo apt-get install apache2-utils

# Run load test (100 requests, 10 concurrent)
ab -n 100 -c 10 https://superadmin-staging.fitcoach.com/
```

---

## Sign-Off Checklist

### Security ✅
- [ ] HTTPS enabled on all domains
- [ ] SSL/TLS certificate installed
- [ ] .env files protected (.gitignore)
- [ ] Database credentials hidden
- [ ] JWT secret configured
- [ ] CORS restricted to staging domains

### Functionality ✅
- [ ] Backend API responding
- [ ] Frontend pages loading
- [ ] Authorization tests passing (39/39)
- [ ] Login/logout working
- [ ] Dashboard displaying data
- [ ] CRUD operations working
- [ ] Error handling correct

### Performance ✅
- [ ] Response times acceptable (<500ms)
- [ ] No console errors
- [ ] Database queries optimized
- [ ] Asset caching working
- [ ] Load times reasonable

### Documentation ✅
- [ ] Deployment guide complete
- [ ] Troubleshooting guide written
- [ ] Environment variables documented
- [ ] nginx configuration documented
- [ ] Rollback procedure documented

---

## Rollback Procedure

**IMPORTANT:** Implement rollback BEFORE deploying to production.

### Pre-Deployment Preparation

**1. Record current state:**
```bash
# Save current deployment info
DEPLOY_TAG=$(git rev-parse --short HEAD)
DEPLOY_TIME=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
DEPLOY_VERSION=$(cat package.json | grep version | head -1 | awk '{print $2}')

# Create rollback marker
cat > /var/www/fitcoach-staging/.deployment-history << EOF
Deployment: $DEPLOY_TIME
Git Commit: $DEPLOY_TAG
Version: $DEPLOY_VERSION
EOF

# Tag the release
git tag -a "staging-$DEPLOY_TIME" -m "Staging deployment $DEPLOY_TAG"
git push origin "staging-$DEPLOY_TIME"
```

**2. Backup current state:**
```bash
# Backup frontends
sudo tar -czf /backups/fitcoach-gymadmin-$(date +%s).tar.gz \
  /var/www/fitcoach-staging/fitcoach-gymadmin/

sudo tar -czf /backups/fitcoach-superadmin-$(date +%s).tar.gz \
  /var/www/fitcoach-staging/fitcoach-superadmin/

# Backup backend code
sudo tar -czf /backups/fitcoach-backend-$(date +%s).tar.gz \
  /opt/fitcoach/backend/

# Backup database
mongodump --uri="$MONGO_URI" --out=/backups/mongodb-$(date +%s)/
```

### 10.1 Frontend Rollback (Immediate)

```bash
# Stop serving new frontend
sudo systemctl reload nginx

# Restore previous build
LATEST_BACKUP=$(ls -t /backups/fitcoach-gymadmin-*.tar.gz | head -1)
sudo tar -xzf "$LATEST_BACKUP" -C /var/www/fitcoach-staging/

# Verify
ls /var/www/fitcoach-staging/fitcoach-gymadmin/dist/

# Reload nginx to serve restored version
sudo systemctl reload nginx

# Verify in browser
curl https://admin-staging.fitcoach.com/
```

### 10.2 Backend Rollback (5-10 minutes)

```bash
# Record current backend state
CURRENT_COMMIT=$(git rev-parse HEAD)
CURRENT_TAG=$(git describe --tags --abbrev=0)

# Check previous working version
git log --oneline | head -5

# Checkout previous version
git checkout <PREVIOUS_WORKING_COMMIT>

# Rebuild dependencies
cd backend
npm install --production
npm run build  # if build step exists

# Stop current backend (gracefully)
pm2 stop fitcoach-backend

# Start with previous version
pm2 start server.js --name "fitcoach-backend" --env NODE_ENV=staging

# Verify backend is responding
sleep 2
curl http://localhost:5000/

# If successful, update git
git checkout -b rollback-$(date +%s)
git commit --allow-empty -m "Rollback to $PREVIOUS_WORKING_COMMIT"
git push origin rollback-$(date +%s)
```

### 10.3 Database Rollback (If Data Corrupted)

```bash
# Stop backend to prevent writes
pm2 stop fitcoach-backend

# Restore from backup
LATEST_BACKUP=$(ls -dt /backups/mongodb-*/ | head -1)

# Drop current database (CAUTION)
mongosh $MONGO_URI << EOF
use fitcoach-staging
db.dropDatabase()
EOF

# Restore from backup
mongorestore --uri="$MONGO_URI" "$LATEST_BACKUP"

# Verify collections
mongosh $MONGO_URI << EOF
use fitcoach-staging
db.getCollectionNames()
EOF

# Restart backend
pm2 start server.js --name "fitcoach-backend" --env NODE_ENV=staging

# Verify
curl http://localhost:5000/api/super-admin/dashboard \
  -H "Authorization: Bearer <token>"
```

### 10.4 Complete Rollback Procedure (Nuclear Option)

If multiple components fail:

```bash
#!/bin/bash
# rollback-all.sh - Complete rollback to previous stable state

set -e

BACKUP_DATE=$1  # Pass as argument: rollback-all.sh 2026-08-25

if [ -z "$BACKUP_DATE" ]; then
    echo "Usage: rollback-all.sh <backup-date>"
    exit 1
fi

echo "🔄 Rolling back to backup: $BACKUP_DATE"

# Step 1: Stop all services
echo "Stopping services..."
pm2 stop fitcoach-backend
sudo systemctl stop nginx

# Step 2: Restore filesystem
echo "Restoring filesystems..."
sudo tar -xzf /backups/fitcoach-backend-$BACKUP_DATE.tar.gz -C /opt/fitcoach/
sudo tar -xzf /backups/fitcoach-gymadmin-$BACKUP_DATE.tar.gz -C /var/www/fitcoach-staging/
sudo tar -xzf /backups/fitcoach-superadmin-$BACKUP_DATE.tar.gz -C /var/www/fitcoach-staging/

# Step 3: Restore database
echo "Restoring database..."
mongosh $MONGO_URI << EOF
use fitcoach-staging
db.dropDatabase()
EOF
mongorestore --uri="$MONGO_URI" /backups/mongodb-$BACKUP_DATE/

# Step 4: Restart services
echo "Restarting services..."
cd /opt/fitcoach/backend
npm install --production
pm2 start server.js --name "fitcoach-backend" --env NODE_ENV=staging
sleep 3

sudo systemctl start nginx
sudo systemctl reload nginx

# Step 5: Verify
echo "Verifying rollback..."
curl http://localhost:5000/ || { echo "❌ Backend not responding"; exit 1; }
curl https://admin-staging.fitcoach.com/ || { echo "❌ Frontend not responding"; exit 1; }

echo "✅ Rollback complete"
echo "   Backend: $(curl -s http://localhost:5000/)"
echo "   Commit: $(git rev-parse HEAD)"
```

### 10.5 Verification After Rollback

```bash
# Backend health
curl http://localhost:5000/
# Expected: "FitCoach API Running"

# Database connectivity
curl -X POST http://localhost:5000/api/super-admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@staging.fitcoach.com","password":"<password>"}'

# Frontend loading
curl -s https://admin-staging.fitcoach.com/ | grep -q "FitCoach" && echo "✅ Frontend OK"

# Check error logs
pm2 logs fitcoach-backend --err
sudo tail -f /var/log/nginx/error.log
```

### 10.6 Post-Rollback Analysis

```bash
# Document what went wrong
cat > /var/www/fitcoach-staging/.rollback-report.md << EOF
# Rollback Report

Date: $(date -u +"%Y-%m-%dT%H:%M:%SZ")
From Commit: $CURRENT_COMMIT
To Commit: $(git rev-parse HEAD)
Reason: [FILL IN]

## What Failed
- [List component failures]

## Root Cause
[Analysis]

## Prevention
[What to check before next deployment]

EOF

# Notify team
echo "Rollback report: /var/www/fitcoach-staging/.rollback-report.md"
```

---

## Production Deployment Readiness

After staging validation (48-72 hours):

### Prerequisites for Production
- [ ] Zero critical bugs found in staging
- [ ] Load testing completed successfully
- [ ] Security penetration test passed (optional)
- [ ] UAT approved by stakeholders
- [ ] Monitoring/logging configured
- [ ] Backup procedures documented
- [ ] Incident response plan prepared

### Production Environment Setup
- [ ] Production database configured
- [ ] Production SSL certificate installed
- [ ] Production domain DNS records updated
- [ ] Rate limiting configured
- [ ] Monitoring dashboards set up
- [ ] Alert thresholds configured
- [ ] Support team trained

---

## Contact & Support

**For Staging Issues:**
- Check logs: `pm2 logs fitcoach-backend`
- Run tests: `node test-authz-v2.js`
- Review: TROUBLESHOOTING_GUIDE.md

**For Production Questions:**
- Contact: DevOps Team
- Escalation: Engineering Lead

---

**Staging Deployment Guide**  
**Generated:** 2026-08-25T15:32:52Z  
**Status:** Ready to Deploy  
**Estimated Duration:** 2-4 hours
