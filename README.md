# FinTech Digital Wallet & Payment Gateway Platform

A full-stack digital wallet application supporting wallet top-ups, peer-to-peer fund transfers, and transaction history tracking.

## 🚀 Tech Stack

### Backend
- **Java 17** with **Spring Boot 3.2.0**
- **Spring Security** with **JWT Authentication**
- **Spring Data JPA** with **Hibernate**
- **MySQL** Database
- **Razorpay API** Integration
- **Lombok** for boilerplate reduction

### Frontend
- **React.js 18** with **React Router**
- **Material-UI (MUI)** for UI components
- **Axios** for API calls
- **React Toastify** for notifications
- **Recharts** for data visualization

## 📋 Features

### User Features
- ✅ User registration and JWT-based login
- ✅ Secure wallet management
- ✅ Top-up wallet via Razorpay payment gateway
- ✅ Peer-to-peer fund transfers
- ✅ Transaction history with filters
- ✅ Real-time balance updates
- ✅ Responsive Material-UI design

### Security
- ✅ JWT token-based authentication
- ✅ Password encryption
- ✅ Secured REST endpoints
- ✅ CORS configuration
- ✅ Payment signature verification

## 🛠️ Setup Instructions

### Prerequisites
- Java 17 or higher
- Node.js 16+ and npm
- MySQL 8.0+
- Maven 3.6+

### Backend Setup

1. **Configure MySQL Database**
```sql
CREATE DATABASE digital_wallet_db;
```

2. **Update application.properties**
```properties
# Located at: src/main/resources/application.properties
spring.datasource.username=root
spring.datasource.password=your_password

# Add your Razorpay credentials
razorpay.key.id=your_razorpay_key_id
razorpay.key.secret=your_razorpay_secret
```

3. **Build and Run Backend**
```bash
cd fintech-wallet
mvn clean install
mvn spring-boot:run
```

Backend will start on `http://localhost:8080`

### Frontend Setup

1. **Install Dependencies**
```bash
cd fintech-wallet/frontend
npm install
```

2. **Start React App**
```bash
npm start
```

Frontend will start on `http://localhost:3000`

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Wallet Operations
- `GET /api/wallet` - Get wallet balance
- `POST /api/wallet/topup` - Top-up wallet
- `POST /api/wallet/transfer` - Transfer funds

### Transactions
- `GET /api/transactions` - Get transaction history

### Payments
- `POST /api/payments/create-order` - Create Razorpay order
- `POST /api/payments/webhook` - Razorpay webhook

## 🔐 Authentication Flow

1. User registers with email, password, name, and phone
2. User logs in and receives JWT token
3. Token is stored in localStorage
4. All subsequent API calls include token in Authorization header
5. Token expires after 24 hours

## 💳 Payment Flow

1. User initiates top-up with amount
2. Backend creates Razorpay order
3. Frontend displays payment interface (demo mode)
4. User completes payment
5. Backend verifies signature and credits wallet
6. Transaction is recorded

## 📱 Frontend Pages

- **Login** - User authentication
- **Register** - New user registration
- **Dashboard** - Wallet balance, quick actions, recent transactions
- **Top Up** - Add funds to wallet
- **Transfer** - Send money to other users
- **Transactions** - Full transaction history with filters

## 🗄️ Database Schema

### Users Table
- id, name, email, password, phone_number, created_at

### Wallets Table
- id, user_id, balance, currency, created_at

### Transactions Table
- id, sender_id, receiver_id, amount, type, status, razorpay_order_id, razorpay_payment_id, description, created_at

## 🧪 Testing

### Sample Test Flow
1. Register two users (user1@test.com, user2@test.com)
2. Login as user1
3. Top-up wallet with ₹1000
4. Transfer ₹500 to user2@test.com
5. Check transaction history
6. Login as user2 and verify received amount

## 📦 Project Structure

```
fintech-wallet/
├── src/main/java/com/fintech/wallet/
│   ├── controller/          # REST Controllers
│   ├── service/             # Business Logic
│   ├── repository/          # JPA Repositories
│   ├── entity/              # JPA Entities
│   ├── dto/                 # Data Transfer Objects
│   ├── security/            # Security Config & JWT
│   └── exception/           # Exception Handlers
├── frontend/
│   ├── src/
│   │   ├── pages/           # React Pages
│   │   ├── components/      # Reusable Components
│   │   ├── services/        # API Services
│   │   ├── context/         # React Context
│   │   └── App.js           # Main App Component
│   └── package.json
└── pom.xml
```

## 🔧 Configuration

### CORS Configuration
Backend is configured to allow requests from `http://localhost:3000`

### JWT Configuration
- Secret key configured in application.properties
- Token expiration: 24 hours (86400000 ms)

## 🚀 Deployment Notes

### Backend
- Update `application.properties` for production database
- Use environment variables for sensitive data
- Enable HTTPS
- Update CORS to production frontend URL

### Frontend
- Build: `npm run build`
- Update API base URL in `src/services/api.js`
- Deploy to Vercel, Netlify, or similar

## 📝 API Testing with Postman

Import these sample requests:

**Register User**
```json
POST http://localhost:8080/api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phoneNumber": "+919876543210"
}
```

**Login**
```json
POST http://localhost:8080/api/auth/login
{
  "email": "john@example.com",
  "password": "password123"
}
```

## 👥 Authors

Created as part of a portfolio project demonstrating full-stack development skills.

## 📄 License

This project is for educational and portfolio purposes.

---

**Note:** This is a demo application. For production use, implement additional security measures, proper error handling, logging, and testing.
