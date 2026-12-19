# FinTech Wallet - Deployment Guide

## 🐳 Docker Deployment

### Prerequisites
- Docker installed
- Docker Compose installed
- Port 3000, 8080, 3306 available

### Quick Start

1. **Clone/Navigate to project**
```bash
cd fintech-wallet
```

2. **Copy environment variables**
```bash
cp .env.example .env
```

3. **Update environment variables** (optional - defaults are included)
```bash
# Edit .env with your actual values
nano .env
```

4. **Build and run with Docker Compose**
```bash
docker-compose up -d
```

This starts:
- MySQL database on port 3306
- Spring Boot backend on port 8080
- React frontend on port 3000

5. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8080/api
- MySQL: localhost:3306

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mysql
```

### Stop Services
```bash
docker-compose down

# Remove volumes (delete database)
docker-compose down -v
```

---

## 🚀 Cloud Deployment

### Heroku Deployment

1. **Create Heroku app**
```bash
heroku create your-fintech-app
```

2. **Add MySQL addon**
```bash
heroku addons:create cleardb:ignite
```

3. **Set environment variables**
```bash
heroku config:set JWT_SECRET=your_secret_key
heroku config:set RAZORPAY_KEY_ID=your_key_id
heroku config:set RAZORPAY_KEY_SECRET=your_secret
```

4. **Deploy backend**
```bash
git push heroku main
```

5. **Deploy frontend to Vercel/Netlify**
```bash
# Frontend deployment handled separately on Vercel/Netlify
npm run build
# Deploy build folder
```

### AWS ECS Deployment

1. **Build images**
```bash
docker build -t fintech-backend:latest .
docker build -t fintech-frontend:latest ./frontend
```

2. **Push to ECR**
```bash
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin 123456789.dkr.ecr.us-east-1.amazonaws.com

docker tag fintech-backend:latest 123456789.dkr.ecr.us-east-1.amazonaws.com/fintech-backend:latest
docker push 123456789.dkr.ecr.us-east-1.amazonaws.com/fintech-backend:latest
```

3. **Create ECS task definitions and services**

---

## 📦 Build Docker Images Manually

### Backend Image
```bash
docker build -t fintech-backend:1.0 .
docker run -p 8080:8080 \
  -e SPRING_DATASOURCE_URL=jdbc:mysql://host.docker.internal:3306/digital_wallet_db \
  -e SPRING_DATASOURCE_USERNAME=root \
  -e SPRING_DATASOURCE_PASSWORD=password \
  fintech-backend:1.0
```

### Frontend Image
```bash
cd frontend
docker build -t fintech-frontend:1.0 .
docker run -p 3000:3000 \
  -e REACT_APP_API_URL=http://localhost:8080/api \
  fintech-frontend:1.0
```

---

## 🔧 Production Configuration

### Environment Variables for Production

```env
# Database
SPRING_DATASOURCE_URL=jdbc:mysql://prod-db.example.com:3306/wallet_prod
SPRING_DATASOURCE_USERNAME=prod_user
SPRING_DATASOURCE_PASSWORD=strong_password

# JWT
JWT_SECRET=generate_a_strong_random_key_here
JWT_EXPIRATION=86400000

# Razorpay (Get from dashboard)
RAZORPAY_KEY_ID=rzp_live_your_production_key
RAZORPAY_KEY_SECRET=your_production_secret

# CORS
CORS_ALLOWED_ORIGINS=https://yourdomain.com

# Frontend API URL
REACT_APP_API_URL=https://api.yourdomain.com
```

### Database Setup

```sql
-- Create database
CREATE DATABASE digital_wallet_prod;

-- Create user
CREATE USER 'wallet_user'@'%' IDENTIFIED BY 'strong_password';
GRANT ALL PRIVILEGES ON digital_wallet_prod.* TO 'wallet_user'@'%';
FLUSH PRIVILEGES;
```

---

## 🔐 Security Checklist

- [ ] Change default MySQL password
- [ ] Use strong JWT secret (minimum 256 bits)
- [ ] Enable HTTPS/SSL
- [ ] Configure firewall rules
- [ ] Set up database backups
- [ ] Enable API rate limiting
- [ ] Set up monitoring/logging
- [ ] Use environment variables for secrets
- [ ] Enable CORS only for your domain
- [ ] Set up regular security updates

---

## 🧪 Testing After Deployment

```bash
# Check backend health
curl http://localhost:8080/api/auth/login -X POST -H "Content-Type: application/json" -d "{\"email\":\"test@test.com\",\"password\":\"test\"}"

# Check frontend
curl http://localhost:3000

# Check database connection
docker exec fintech-mysql mysql -uroot -ppassword -e "SELECT 1"
```

---

## 🆘 Troubleshooting

### Backend won't start
```bash
# Check logs
docker logs fintech-backend

# Common issues:
# - Database not ready: wait 10 seconds and retry
# - Port 8080 in use: change port mapping in docker-compose.yml
# - Invalid credentials: check environment variables
```

### Frontend can't connect to backend
```bash
# Check REACT_APP_API_URL environment variable
# Ensure backend is accessible from frontend container
# Check CORS configuration in SecurityConfig
```

### Database connection errors
```bash
# Verify MySQL is running
docker ps | grep mysql

# Check MySQL logs
docker logs fintech-mysql

# Reset database
docker-compose down -v
docker-compose up -d
```

---

## 📊 Monitoring

### Docker Stats
```bash
docker stats fintech-backend fintech-frontend fintech-mysql
```

### Application Logs
```bash
# Real-time logs
docker-compose logs -f

# Last 100 lines
docker-compose logs --tail 100
```

### Database Monitoring
```bash
docker exec -it fintech-mysql mysql -uroot -ppassword
# Then use MySQL commands to monitor
```

---

## 🔄 CI/CD Pipeline Example (GitHub Actions)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Docker

on:
  push:
    branches: [ main ]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Build images
        run: docker-compose build
      
      - name: Push to registry
        run: |
          echo ${{ secrets.DOCKER_PASSWORD }} | docker login -u ${{ secrets.DOCKER_USERNAME }} --password-stdin
          docker-compose push
      
      - name: Deploy
        run: docker-compose up -d
```

---

For more help, check the main README.md or contact support.
