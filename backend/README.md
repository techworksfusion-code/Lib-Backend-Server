# Shanvi Library Backend

A lightweight Node.js backend for managing a study library with member management, payments, expenses tracking, attendance, and seat management.

## Features

- 📚 **Member Management** - Add, update, and manage library members
- 💰 **Payment Tracking** - Record and track member payments
- 📊 **Expense Management** - Track library expenses by category
- 📋 **Attendance** - Daily attendance tracking with check-in/check-out
- 🪑 **Seat Management** - Manage seat allocation and availability
- 🔐 **Authentication** - JWT-based authentication
- 📱 **WhatsApp Integration** - Send reminders via WhatsApp (optional)
- 📄 **PDF Receipts** - Generate payment receipts
- 🎯 **Reports** - Dashboard and financial reports

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: JSON files (no external DB required)
- **Authentication**: JWT
- **Real-time**: Socket.io
- **PDF Generation**: PDFKit
- **WhatsApp**: Baileys

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn

## Installation

1. **Clone/Navigate to the project:**
```bash
cd backend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Configure environment:**
The `.env` file is pre-configured with defaults. Customize if needed:
```bash
# backend/.env
PORT=4000
JWT_SECRET=your_secret_key
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

## Project Structure

```
backend/
├── controllers/       # Request handlers for each feature
├── routes/           # API route definitions
├── middleware/       # Custom middleware (auth, validation)
├── utils/            # Helper functions (storage, formatters)
├── baileys/          # WhatsApp integration
├── data/             # JSON data files
├── server.js         # Main server file
├── package.json      # Dependencies
└── .env              # Environment configuration
```

## Data Storage

This backend uses JSON files instead of a database for simplicity and portability. All data is stored in the `/data` directory:

- `members.json` - Member records
- `payments.json` - Payment transactions
- `expenses.json` - Library expenses
- `attendance.json` - Attendance records
- `seats.json` - Seat information
- `settings.json` - Library settings

See [DATA_SCHEMA.md](./DATA_SCHEMA.md) for detailed data structure information.

## Running the Server

**Development mode** (with auto-reload):
```bash
npm run dev
```

**Production mode**:
```bash
npm start
```

The server will run on `http://localhost:4000`

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login and get JWT token

### Members
- `GET /api/members` - Get all members
- `POST /api/members` - Create new member
- `PUT /api/members/:id` - Update member
- `DELETE /api/members/:id` - Delete member

### Payments
- `GET /api/payments` - Get all payments
- `POST /api/payments` - Record payment
- `PUT /api/payments/:id` - Update payment
- `DELETE /api/payments/:id` - Delete payment

### Expenses
- `GET /api/expenses` - Get all expenses
- `POST /api/expenses` - Create expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

### Attendance
- `GET /api/attendance` - Get all attendance records
- `POST /api/attendance` - Mark attendance
- `PUT /api/attendance/:id` - Update attendance
- `DELETE /api/attendance/:id` - Delete attendance

### Seats
- `GET /api/seats` - Get all seats
- `PUT /api/seats/:id` - Update seat status

### Settings
- `GET /api/settings` - Get library settings
- `PUT /api/settings` - Update settings

### Reports
- `GET /api/reports/dashboard` - Dashboard analytics
- `GET /api/reports/financial` - Financial report

### Receipts
- `POST /api/receipts` - Generate payment receipt

### WhatsApp
- `GET /api/whatsapp/status` - Get WhatsApp connection status
- `POST /api/whatsapp/send` - Send message
- `POST /api/whatsapp/remind` - Send reminders to unpaid members

## Authentication

All endpoints except `/api/auth/login` require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

**Login Example:**
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "admin",
    "username": "admin"
  }
}
```

## CORS Configuration

CORS is enabled for localhost requests. Configure in `server.js` if needed for production.

## Error Handling

The API returns standard HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `500` - Server Error

## Development

### Adding New Features

1. Create route file in `routes/`
2. Create controller in `controllers/`
3. Add route to `server.js`
4. Update `DATA_SCHEMA.md` with data structure

### Testing Locally

Use tools like Postman or curl to test endpoints:

```bash
# Get all members
curl http://localhost:4000/api/members \
  -H "Authorization: Bearer <token>"

# Create new member
curl -X POST http://localhost:4000/api/members \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "phone": "9876543210",
    "seatNumber": "A-01",
    "joinDate": "2026-05-13",
    "expiryDate": "2026-12-13",
    "plan": "Standard",
    "status": "Active",
    "paymentStatus": "Paid",
    "feeAmount": 500
  }'
```

## Troubleshooting

**Port already in use:**
```bash
# Change PORT in .env file
PORT=5000
```

**CORS errors:**
- Ensure frontend is running on localhost
- Check CORS configuration in `server.js`

**Data files not created:**
- Ensure `/data` directory exists
- Check file permissions

## Performance Tips

- The JSON-based storage is suitable for small to medium libraries (< 10,000 records)
- For larger deployments, consider migrating to a proper database
- Implement data archiving for old records

## Deployment

1. Update `.env` with production settings
2. Set proper `JWT_SECRET`
3. Configure CORS for your domain
4. Use a process manager like `pm2`:

```bash
npm install -g pm2
pm2 start server.js --name "shanvi-backend"
```

## License

Proprietary - Fusion Techworks

## Support

For issues or feature requests, contact the development team.
