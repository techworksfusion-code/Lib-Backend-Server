// Script to seed demo data for testing
import { writeData } from './utils/storage.js';

const today = new Date();
const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

// Seed members
const members = [
  { id: 1, name: "Rahul Sharma", phone: "9876543210", email: "rahul@example.com", seatNumber: "01", joinDate: "2026-01-15", expiryDate: "2026-12-15", plan: "Standard", status: "Active", paymentStatus: "Paid", feeAmount: 500, avatar: "" },
  { id: 2, name: "Priya Rani", phone: "9876543211", email: "priya@example.com", seatNumber: "07", joinDate: "2026-02-20", expiryDate: "2026-11-20", plan: "Premium", status: "Active", paymentStatus: "Paid", feeAmount: 600, avatar: "" },
  { id: 3, name: "Manish Kumar", phone: "9876543212", email: "manish@example.com", seatNumber: "15", joinDate: "2026-03-01", expiryDate: "2026-10-01", plan: "Basic", status: "Active", paymentStatus: "Unpaid", feeAmount: 400, avatar: "" },
  { id: 4, name: "Suman Mishra", phone: "9876543213", email: "suman@example.com", seatNumber: "03", joinDate: "2025-12-01", expiryDate: "2026-05-14", plan: "Standard", status: "Active", paymentStatus: "Overdue", feeAmount: 500, avatar: "" },
  { id: 5, name: "Neha Singh", phone: "9876543214", email: "neha@example.com", seatNumber: "28", joinDate: "2026-04-10", expiryDate: "2026-09-10", plan: "Standard", status: "Active", paymentStatus: "Paid", feeAmount: 500, avatar: "" },
  { id: 6, name: "Vivek Kumar", phone: "9876543215", email: "vivek@example.com", seatNumber: "19", joinDate: "2026-01-05", expiryDate: "2026-12-05", plan: "Premium", status: "Active", paymentStatus: "Paid", feeAmount: 600, avatar: "" }
];

// Seed payments
const payments = [
  { id: 1, memberId: 1, memberName: "Rahul Sharma", seatNumber: "01", amount: 500, paymentMode: "UPI", paymentDate: "2026-05-01", billingMonth: currentMonth, status: "Paid", reference: "UPI123456" },
  { id: 2, memberId: 2, memberName: "Priya Rani", seatNumber: "07", amount: 600, paymentMode: "Cash", paymentDate: "2026-05-02", billingMonth: currentMonth, status: "Paid", reference: "CASH001" },
  { id: 3, memberId: 5, memberName: "Neha Singh", seatNumber: "28", amount: 500, paymentMode: "Card", paymentDate: "2026-05-03", billingMonth: currentMonth, status: "Paid", reference: "CARD123" },
  { id: 4, memberId: 6, memberName: "Vivek Kumar", seatNumber: "19", amount: 600, paymentMode: "UPI", paymentDate: "2026-05-04", billingMonth: currentMonth, status: "Paid", reference: "UPI234567" }
];

// Seed expenses
const expenses = [
  { id: 1, category: "Electricity", amount: 1200, description: "Monthly electricity bill", date: "2026-05-01" },
  { id: 2, category: "Water", amount: 300, description: "Monthly water bill", date: "2026-05-05" },
  { id: 3, category: "Maintenance", amount: 800, description: "Cleaning and maintenance", date: "2026-05-10" },
  { id: 4, category: "Internet", amount: 500, description: "Internet bill", date: "2026-05-01" },
  { id: 5, category: "Supplies", amount: 400, description: "Office supplies and stationery", date: "2026-05-12" }
];

// Seed attendance
const attendance = [
  { id: 1, memberId: 1, memberName: "Rahul Sharma", seatNumber: "01", date: "2026-05-14", status: "present", checkInTime: "09:00 AM", checkOutTime: "06:00 PM" },
  { id: 2, memberId: 2, memberName: "Priya Rani", seatNumber: "07", date: "2026-05-14", status: "present", checkInTime: "09:15 AM", checkOutTime: "05:30 PM" },
  { id: 3, memberId: 5, memberName: "Neha Singh", seatNumber: "28", date: "2026-05-14", status: "late", checkInTime: "10:00 AM", checkOutTime: "06:30 PM" },
  { id: 4, memberId: 3, memberName: "Manish Kumar", seatNumber: "15", date: "2026-05-14", status: "absent", checkInTime: null, checkOutTime: null },
  { id: 5, memberId: 6, memberName: "Vivek Kumar", seatNumber: "19", date: "2026-05-14", status: "present", checkInTime: "09:30 AM", checkOutTime: "06:00 PM" }
];

// Update occupied seats
const seats = [];
for (let i = 1; i <= 30; i++) {
  const occupiedMembers = [1, 2, 3, 5, 6, 4];
  const memberIndex = occupiedMembers.indexOf(i);
  const occupied = memberIndex !== -1;
  const occupiedMember = occupied ? members.find(m => m.seatNumber === String(i).padStart(2, '0')) : null;
  
  seats.push({
    id: i,
    seatNumber: String(i).padStart(2, '0'),
    row: Math.ceil(i / 6),
    column: ((i - 1) % 6) + 1,
    status: occupied ? "occupied" : "available",
    memberId: occupiedMember?.id || null,
    memberName: occupiedMember?.name || null
  });
}

async function seedData() {
  try {
    await writeData('members', members);
    console.log('✅ Members seeded:', members.length);
    
    await writeData('payments', payments);
    console.log('✅ Payments seeded:', payments.length);
    
    await writeData('expenses', expenses);
    console.log('✅ Expenses seeded:', expenses.length);
    
    await writeData('attendance', attendance);
    console.log('✅ Attendance seeded:', attendance.length);
    
    await writeData('seats', seats);
    console.log('✅ Seats updated:', seats.length);
    
    console.log('\n🎉 Demo data seeded successfully!');
    console.log('\n📊 Data Summary:');
    console.log(`   - Members: ${members.length}`);
    console.log(`   - Payments: ${payments.length}`);
    console.log(`   - Expenses: ${expenses.length}`);
    console.log(`   - Attendance: ${attendance.length}`);
    console.log(`   - Seats: ${seats.length} (occupied: ${seats.filter(s => s.status === 'occupied').length})`);
  } catch (error) {
    console.error('❌ Failed to seed data:', error);
  }
}

seedData();
