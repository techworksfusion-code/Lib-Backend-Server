# Shanvi Library Backend - Data Schema

## Overview
This backend uses JSON-based file storage for all data persistence. All data files are stored in the `/data` directory with proper structure and validation.

## Data Directory Structure
```
backend/
├── data/
│   ├── attendance.json    # Member attendance records
│   ├── expenses.json      # Library expense tracking
│   ├── members.json       # Member records
│   ├── payments.json      # Payment records
│   ├── seats.json         # Seat management
│   └── settings.json      # Library settings
```

## Data Schemas

### 1. Members (members.json)
Array of member objects

**Schema:**
```json
{
  "id": 1,
  "name": "string",
  "phone": "string (10 digits)",
  "email": "string (optional)",
  "seatNumber": "string (e.g., 'A-01')",
  "joinDate": "YYYY-MM-DD",
  "expiryDate": "YYYY-MM-DD",
  "plan": "Basic|Standard|Premium",
  "status": "Active|Inactive|Suspended",
  "paymentStatus": "Paid|Unpaid|Overdue",
  "feeAmount": "number",
  "avatar": "string (URL or empty)"
}
```

**Example:**
```json
[
  {
    "id": 1,
    "name": "Rahul Sharma",
    "phone": "9876543210",
    "email": "rahul@example.com",
    "seatNumber": "A-01",
    "joinDate": "2026-01-15",
    "expiryDate": "2026-12-15",
    "plan": "Standard",
    "status": "Active",
    "paymentStatus": "Paid",
    "feeAmount": 500,
    "avatar": ""
  }
]
```

---

### 2. Payments (payments.json)
Array of payment records

**Schema:**
```json
{
  "id": 1,
  "memberId": "number",
  "memberName": "string",
  "seatNumber": "string",
  "amount": "number",
  "paymentMode": "Cash|UPI|Card|Bank Transfer",
  "paymentDate": "YYYY-MM-DD",
  "billingMonth": "YYYY-MM",
  "status": "Paid|Pending|Failed",
  "reference": "string (optional - transaction ID)"
}
```

**Example:**
```json
[
  {
    "id": 1,
    "memberId": 1,
    "memberName": "Rahul Sharma",
    "seatNumber": "A-01",
    "amount": 500,
    "paymentMode": "UPI",
    "paymentDate": "2026-05-01",
    "billingMonth": "2026-05",
    "status": "Paid",
    "reference": "UPI123456"
  }
]
```

---

### 3. Expenses (expenses.json)
Array of expense records

**Schema:**
```json
{
  "id": 1,
  "category": "Rent|Utilities|Supplies|Maintenance|Other",
  "description": "string",
  "amount": "number",
  "expenseDate": "YYYY-MM-DD",
  "paymentMode": "Cash|Bank Transfer|UPI|Card",
  "notes": "string (optional)"
}
```

**Example:**
```json
[
  {
    "id": 1,
    "category": "Utilities",
    "description": "Electricity bill - May",
    "amount": 4500,
    "expenseDate": "2026-05-05",
    "paymentMode": "Bank Transfer",
    "notes": "Monthly electricity"
  }
]
```

---

### 4. Attendance (attendance.json)
Array of attendance records

**Schema:**
```json
{
  "id": 1,
  "memberId": "number",
  "memberName": "string",
  "seatNumber": "string",
  "date": "YYYY-MM-DD",
  "status": "Present|Absent|Leave",
  "checkInTime": "HH:MM:SS (optional)",
  "checkOutTime": "HH:MM:SS (optional)",
  "notes": "string (optional)"
}
```

**Example:**
```json
[
  {
    "id": 1,
    "memberId": 1,
    "memberName": "Rahul Sharma",
    "seatNumber": "A-01",
    "date": "2026-05-13",
    "status": "Present",
    "checkInTime": "09:00:00",
    "checkOutTime": "17:30:00",
    "notes": ""
  }
]
```

---

### 5. Seats (seats.json)
Array of seat records

**Schema:**
```json
{
  "id": 1,
  "seatNumber": "string (e.g., 'A1', 'A2', 'B1')",
  "status": "Available|Occupied|Maintenance|Reserved",
  "memberId": "number|null",
  "memberName": "string|null",
  "location": "string (optional - floor/section)",
  "notes": "string (optional)"
}
```

**Example:**
```json
[
  {
    "id": 1,
    "seatNumber": "A1",
    "status": "Occupied",
    "memberId": 1,
    "memberName": "Rahul Sharma",
    "location": "Ground Floor - Section A",
    "notes": ""
  },
  {
    "id": 2,
    "seatNumber": "A2",
    "status": "Available",
    "memberId": null,
    "memberName": null,
    "location": "Ground Floor - Section A",
    "notes": ""
  }
]
```

---

### 6. Settings (settings.json)
Single settings object (wrapped in array for consistency)

**Schema:**
```json
{
  "libraryName": "string",
  "ownerName": "string",
  "phone": "string",
  "email": "string (optional)",
  "address": "string",
  "city": "string (optional)",
  "state": "string (optional)",
  "monthlyFee": "number",
  "workingHours": "string (e.g., '9:00 AM - 8:00 PM')",
  "workingDays": "string (optional, e.g., 'Mon-Fri')",
  "currency": "string (default: INR)",
  "features": {
    "attendance": "boolean",
    "expenses": "boolean",
    "whatsappReminders": "boolean"
  },
  "whatsappAutomation": {
    "enabled": "boolean",
    "messageTemplate": "string (optional)"
  }
}
```

**Example:**
```json
[
  {
    "libraryName": "Shanvi Study Centre",
    "ownerName": "Shanvi Sharma",
    "phone": "+91 98765 43210",
    "email": "contact@shanvi.com",
    "address": "123 Main Street",
    "city": "Patna",
    "state": "Bihar",
    "monthlyFee": 500,
    "workingHours": "9:00 AM - 8:00 PM",
    "workingDays": "Monday - Saturday",
    "currency": "INR",
    "features": {
      "attendance": true,
      "expenses": true,
      "whatsappReminders": true
    }
  }
]
```

---

## Data Handling Guidelines

### 1. File Operations
- All file operations use the `utils/storage.js` module
- Read/Write operations are asynchronous
- Files are stored with proper JSON formatting (2-space indentation)

### 2. ID Management
- IDs are auto-incremented using `getNextId()` function
- IDs start from 1 and increment by 1
- Never manually set IDs; let the system handle it

### 3. Data Validation
- All input data should be validated before storage
- Phone numbers should be validated
- Dates should be in YYYY-MM-DD format
- Amounts should be numbers (no currency symbols)

### 4. Best Practices
- Always use transactions for related data updates
- Keep backup of data directory regularly
- Monitor file sizes; consider archiving old records
- Use consistent naming conventions
- Add timestamps for audit trails where needed

### 5. Common Operations

**Create Record:**
```javascript
const id = await getNextId('members');
const newMember = { id, ...req.body };
const members = await readData('members');
members.push(newMember);
await writeData('members', members);
```

**Read All Records:**
```javascript
const members = await readData('members');
```

**Update Record:**
```javascript
const updatedMember = await updateById('members', memberId, updatedData);
```

**Delete Record:**
```javascript
const deleted = await deleteById('members', memberId);
```

**Find Record:**
```javascript
const members = await readData('members');
const member = members.find(m => m.id === memberId);
```

---

## API Endpoints

### Authentication
- POST `/api/auth/login` - User login

### Members Management
- GET `/api/members` - Get all members
- POST `/api/members` - Create new member
- PUT `/api/members/:id` - Update member
- DELETE `/api/members/:id` - Delete member

### Payments
- GET `/api/payments` - Get all payments
- POST `/api/payments` - Record payment
- PUT `/api/payments/:id` - Update payment
- DELETE `/api/payments/:id` - Delete payment

### Expenses
- GET `/api/expenses` - Get all expenses
- POST `/api/expenses` - Create expense
- PUT `/api/expenses/:id` - Update expense
- DELETE `/api/expenses/:id` - Delete expense

### Attendance
- GET `/api/attendance` - Get all attendance records
- POST `/api/attendance` - Mark attendance
- PUT `/api/attendance/:id` - Update attendance
- DELETE `/api/attendance/:id` - Delete attendance

### Seats
- GET `/api/seats` - Get all seats
- PUT `/api/seats/:id` - Update seat

### Settings
- GET `/api/settings` - Get library settings
- PUT `/api/settings` - Update settings

### Reports
- GET `/api/reports/dashboard` - Dashboard data
- GET `/api/reports/financial` - Financial reports

---

## Maintenance

### Regular Tasks
1. **Daily**: No automated tasks needed
2. **Weekly**: Review data for inconsistencies
3. **Monthly**: Archive old records, verify storage

### Backup Strategy
- Implement regular backups of the `/data` directory
- Keep backups for at least 3 months
- Test restore procedures regularly

---

## Migration Notes
- Database: Migrated from MongoDB to JSON files for simplicity
- No external database required
- Data is human-readable and portable
- Easy to version control and backup
