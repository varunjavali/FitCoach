# 🚀 FitCoach - Staging Deployment Execution Plan

**Date:** 2026-08-25  
**Status:** Ready for Deployment  
**Estimated Duration:** 1.5 hours

---

## PHASE 1: INFRASTRUCTURE PREPARATION

### Prerequisite Requirements for Staging Server
- Linux/Unix-based server (Ubuntu 20.04+ recommended)
- Node.js 18+ installed
- MongoDB 4.4+ (Atlas or local instance)
- nginx installed (for reverse proxy)
- 2GB+ RAM, 10GB+ disk space
- Ports available: 5000 (backend), 5174-5175 (frontends), 443 (HTTPS)

### ACTION: Ensure staging server meets requirements
```bash
# SSH into staging server
ssh user@staging-server

# Verify Node.js
node --version  # should be 18+

# Verify npm
npm --version   # should be 8+

# Verify MongoDB connection
mongosh <connection-string>
```

---

## PHASE 2: SECURE CREDENTIAL GENERATION

### ⚠️ CRITICAL: Generate strong, UNIQUE secrets for staging

**Generate secrets on staging server:**
```bash
JWT_SECRET=$(openssl rand -base64 32)
MONGO_PASS=$(openssl rand -base64 16)
SUPER_ADMIN_PASS=$(openssl rand -base64 12)Aa1!

echo "JWT_SECRET=$JWT_SECRET"
echo "MONGO_PASS=$MONGO_PASS"
echo "SUPER_ADMIN_PASS=$SUPER_ADMIN_PASS"
```

**Store securely (do NOT commit):**
- Save to: `.credentials.staging.txt`
- Upload to: AWS Secrets Manager / HashiCorp Vault
- Never share in chat or email

---

## PHASE 3: DEPLOY BACKEND

### Steps:

**1. Clone repository to staging:**
```bash
git clone <repository-url> /opt/fitcoach
cd /opt/fitcoach
```

**2. Install dependencies:**
```bash
cd backend
npm install --production
```

**3. Create .env file with generated secrets:**
```bash
cat > .env << EOF
PORT=5000
NODE_ENV=staging
MONGO_URI=mongodb+srv://staging_user:${MONGO_PASS}@staging-cluster/fitcoach-staging
JWT_SECRET=${JWT_SECRET}
CORS_ORIGIN=https://admin-staging.fitcoach.com
LOG_LEVEL=info
EOF
```

**4. Start backend with PM2:**
```bash
npm install -g pm2
pm2 start server.js --name "fitcoach-backend" \
  --env NODE_ENV=staging \
  --max-memory-restart 500M \
  --wait-ready \
  --listen-timeout 3000
  
# Verify
curl http://localhost:5000/

# Check logs
pm2 logs fitcoach-backend
```

---

## PHASE 4: SEED DATABASE

### Steps:

**1. Set environment variables for Super Admin:**
```bash
export SUPER_ADMIN_EMAIL=admin@staging.fitcoach.com
export SUPER_ADMIN_PASSWORD=${SUPER_ADMIN_PASS}
export SUPER_ADMIN_NAME="Staging Admin"
export SUPER_ADMIN_PHONE="+1-555-0100"
```

**2. Run seed script:**
```bash
cd backend
node seed-superadmin.js
```

**3. Expected output:**
```
✅ Super Admin created successfully:
   Email: admin@staging.fitcoach.com
   Name: Staging Admin
   Phone: +1-555-0100
   ID: <mongo-id>

🔐 SECURITY NOTICE:
   This is a ONE-TIME password generation.
   Store these credentials securely:
   - Email: admin@staging.fitcoach.com
   - Password: <secure-generated-password>
```

**4. Clean up environment variables:**
```bash
unset SUPER_ADMIN_EMAIL
unset SUPER_ADMIN_PASSWORD
unset SUPER_ADMIN_NAME
unset SUPER_ADMIN_PHONE
```

---

## PHASE 5: DEPLOY FRONTENDS

### Gym Admin Frontend:
```bash
cd fitcoach-gymadmin

# Create .env
cat > .env << EOF
VITE_API_URL=https://api-staging.fitcoach.com
EOF

# Install and build
npm install --production
npm run build

# Deploy
mkdir -p /var/www/fitcoach-staging/admin
cp -r dist/* /var/www/fitcoach-staging/admin/
```

### Super Admin Frontend:
```bash
cd ../fitcoach-superadmin

# Create .env
cat > .env << EOF
VITE_API_URL=https://api-staging.fitcoach.com
EOF

# Install and build
npm install --production
npm run build

# Deploy
mkdir -p /var/www/fitcoach-staging/superadmin
cp -r dist/* /var/www/fitcoach-staging/superadmin/
```

---

## PHASE 6: NGINX REVERSE PROXY

### Create nginx config:

**File: `/etc/nginx/sites-available/fitcoach-staging`**

```nginx
upstream fitcoach_api {
    server localhost:5000;
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name api-staging.fitcoach.com admin-staging.fitcoach.com superadmin-staging.fitcoach.com;
    return 301 https://$server_name$request_uri;
}

# Backend API
server {
    listen 443 ssl http2;
    server_name api-staging.fitcoach.com;
    
    ssl_certificate /etc/letsencrypt/live/api-staging.fitcoach.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api-staging.fitcoach.com/privkey.pem;
    
    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    
    location / {
        proxy_pass http://fitcoach_api;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
}

# Gym Admin Frontend
server {
    listen 443 ssl http2;
    server_name admin-staging.fitcoach.com;
    
    root /var/www/fitcoach-staging/admin;
    index index.html;
    
    ssl_certificate /etc/letsencrypt/live/admin-staging.fitcoach.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/admin-staging.fitcoach.com/privkey.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
}

# Super Admin Frontend
server {
    listen 443 ssl http2;
    server_name superadmin-staging.fitcoach.com;
    
    root /var/www/fitcoach-staging/superadmin;
    index index.html;
    
    ssl_certificate /etc/letsencrypt/live/superadmin-staging.fitcoach.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/superadmin-staging.fitcoach.com/privkey.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### Enable and reload nginx:
```bash
# Create symlink
sudo ln -s /etc/nginx/sites-available/fitcoach-staging /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Reload nginx
sudo systemctl reload nginx
```

---

## PHASE 7: VERIFICATION & TESTING

### Health Checks:

**1. Backend API:**
```bash
curl https://api-staging.fitcoach.com/
# Expected: "FitCoach API Running"
```

**2. Frontend Gym Admin:**
```bash
curl -I https://admin-staging.fitcoach.com/
# Expected: HTTP/2 200
```

**3. Super Admin Login:**
```bash
curl -X POST https://api-staging.fitcoach.com/api/super-admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@staging.fitcoach.com","password":"<generated-password>"}'
# Expected: JWT token in response
```

### Run Regression Tests:
```bash
cd backend
node test-authz-v2.js
# Expected: TOTAL: 39  PASSED: 39  FAILED: 0
```

### Check Logs:
```bash
pm2 logs fitcoach-backend --err
# Should show no errors
```

---

## PHASE 8: MANUAL TESTING

### Browser Testing Checklist:

**Super Admin Portal:**
- [ ] Navigate to: https://superadmin-staging.fitcoach.com
- [ ] Login with generated credentials
- [ ] Dashboard page loads
- [ ] Gyms page loads
- [ ] Analytics page loads
- [ ] Profile page accessible

**Gym Admin Portal:**
- [ ] Navigate to: https://admin-staging.fitcoach.com
- [ ] Registration works
- [ ] Login works
- [ ] Dashboard loads
- [ ] Clients page loads
- [ ] Trainers page loads
- [ ] Payments page loads

**Data Isolation Test:**
- [ ] Create test data in Gym A
- [ ] Create test data in Gym B
- [ ] Login as Gym A admin
- [ ] Verify: Cannot see Gym B data
- [ ] Logout, login as Gym B admin
- [ ] Verify: Cannot see Gym A data

---

## TIMELINE BREAKDOWN

| Phase | Task | Duration | Total |
|-------|------|----------|-------|
| 1 | Infrastructure Check | 5 min | 5 min |
| 2 | Secret Generation | 5 min | 10 min |
| 3 | Backend Deployment | 15 min | 25 min |
| 4 | Database Seeding | 5 min | 30 min |
| 5 | Frontend Deployment | 20 min | 50 min |
| 6 | nginx Configuration | 10 min | 60 min |
| 7 | Verification & Tests | 10 min | 70 min |
| 8 | Manual Testing | 30 min | 100 min |
| **TOTAL** | | | **~1.5 hours** |

---

## SUCCESS CRITERIA

All of these must be true for staging to be considered **READY**:

- ✓ Backend responding on port 5000
- ✓ All 39 authorization tests passing
- ✓ Frontends loading in browser
- ✓ Super Admin login working
- ✓ Data isolation verified (multi-tenant)
- ✓ No errors in logs
- ✓ Graceful shutdown working
- ✓ Rollback procedures documented and tested

---

## MONITORING (24+ hours after deployment)

**Monitor these metrics:**
- Backend uptime and response time
- Database query performance
- Error logs (pm2 logs)
- CPU and memory usage (top)
- nginx error logs (tail -f /var/log/nginx/error.log)

**Alert conditions:**
- Backend restarts unexpectedly
- High memory usage (>80%)
- Slow API responses (>1s)
- Database connection errors
- CORS errors in frontend

---

## ROLLBACK PROCEDURES

If any issues occur during staging deployment:

### Level 1: Frontend Rollback (< 1 minute)
```bash
# Restore previous frontend build
LATEST_BACKUP=$(ls -t /backups/fitcoach-gymadmin-*.tar.gz | head -1)
sudo tar -xzf "$LATEST_BACKUP" -C /var/www/fitcoach-staging/
sudo systemctl reload nginx
```

### Level 2: Backend Rollback (5-10 minutes)
```bash
# Revert to previous commit
git checkout <PREVIOUS_WORKING_COMMIT>
cd backend && npm install --production
pm2 stop fitcoach-backend
pm2 start server.js --env NODE_ENV=staging
```

### Level 3: Database Rollback (10-30 minutes)
```bash
# Restore database from backup
pm2 stop fitcoach-backend
mongorestore --uri="$MONGO_URI" /backups/mongodb-$BACKUP_DATE/
pm2 start server.js --env NODE_ENV=staging
```

### Level 4: Complete Rollback (15-30 minutes)
```bash
# Nuclear option - restore everything
pm2 stop fitcoach-backend && sudo systemctl stop nginx
sudo tar -xzf /backups/fitcoach-backend-$BACKUP_DATE.tar.gz -C /opt/fitcoach/
mongorestore --uri="$MONGO_URI" /backups/mongodb-$BACKUP_DATE/
pm2 start server.js && sudo systemctl start nginx

# Verify
curl https://api-staging.fitcoach.com/
```

---

## NEXT STEPS

### Before Starting Deployment:
1. ✅ Confirm staging server meets prerequisites
2. ✅ Ensure DNS records point to staging server
3. ✅ SSL certificates ready (Let's Encrypt recommended)
4. ✅ Database credentials configured
5. ✅ Backup procedures in place

### During Deployment:
1. Follow phases 1-8 step-by-step
2. Document each phase completion time
3. Record any issues or warnings
4. Keep rollback procedures ready

### After Deployment:
1. Run full test suite (39/39)
2. Conduct 24+ hours monitoring
3. Document results and issues
4. Prepare production deployment
5. Schedule UAT with stakeholders

---

## DEPLOYMENT CHECKLIST

**Pre-Deployment:**
- [ ] Infrastructure verified
- [ ] Secrets generated
- [ ] SSL certificates ready
- [ ] Database backups created
- [ ] Team notified

**During Deployment:**
- [ ] Backend deployed and responding
- [ ] Database seeded
- [ ] Frontends deployed
- [ ] nginx configured
- [ ] Health checks passing

**Post-Deployment:**
- [ ] All tests passing (39/39)
- [ ] Manual testing completed
- [ ] Monitoring active
- [ ] Documentation updated
- [ ] Team trained on rollback

---

## SUPPORT & TROUBLESHOOTING

**Backend Connection Issues:**
```bash
# Check if backend is running
pm2 list

# View backend logs
pm2 logs fitcoach-backend

# Check port 5000
lsof -i :5000

# Restart backend
pm2 restart fitcoach-backend
```

**Database Connection Issues:**
```bash
# Test connection
mongosh <connection-string>

# Check logs
pm2 logs fitcoach-backend --err
```

**Frontend Loading Issues:**
```bash
# Check nginx configuration
sudo nginx -t

# View nginx error logs
sudo tail -f /var/log/nginx/error.log

# Verify frontend files
ls -la /var/www/fitcoach-staging/admin/
```

---

**Ready to deploy? Confirm and we'll start Phase 1! 🚀**

---

**Generated:** 2026-08-25T15:49:40Z  
**Status:** Ready for Staging Deployment  
**Next Step:** Execute phases 1-8 on staging server
