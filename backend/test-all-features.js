import { readData, writeData, getNextId, updateById, deleteById } from './utils/storage.js';

const API_BASE = 'http://localhost:4000/api';
let authToken = '';

async function makeRequest(method, endpoint, data = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {})
    }
  };
  
  if (data) {
    options.body = JSON.stringify(data);
  }
  
  const response = await fetch(`${API_BASE}${endpoint}`, options);
  const responseData = await response.json();
  
  if (!response.ok) {
    throw new Error(`API Error: ${response.status} - ${JSON.stringify(responseData)}`);
  }
  
  return responseData;
}

async function testLogin() {
  console.log('\n✓ Testing Login...');
  try {
    const result = await makeRequest('POST', '/auth/login', {
      username: 'admin',
      password: 'admin123'
    });
    
    if (!result.token) {
      throw new Error('No token received');
    }
    
    authToken = result.token;
    console.log('✅ Login successful - Token received');
    return true;
  } catch (error) {
    console.error('❌ Login failed:', error.message);
    return false;
  }
}

async function testMembers() {
  console.log('\n✓ Testing Members Module...');
  try {
    // Create member
    const newMember = {
      name: 'Test Member',
      phone: '9876543210',
      seatNumber: 'A-01',
      joinDate: '2026-05-14',
      expiryDate: '2026-12-14',
      plan: 'Standard',
      status: 'Active',
      paymentStatus: 'Paid',
      feeAmount: 500
    };
    
    const createdMember = await makeRequest('POST', '/members', newMember);
    console.log('✅ Member created:', createdMember.id);
    
    // Get all members
    const members = await makeRequest('GET', '/members');
    console.log('✅ Retrieved members:', members.length);
    
    // Update member
    const updatedMember = await makeRequest('PUT', `/members/${createdMember.id}`, {
      name: 'Updated Member',
      status: 'Active'
    });
    console.log('✅ Member updated');
    
    // Delete member
    const deleteResult = await makeRequest('DELETE', `/members/${createdMember.id}`);
    console.log('✅ Member deleted');
    
    return true;
  } catch (error) {
    console.error('❌ Members test failed:', error.message);
    return false;
  }
}

async function testExpenses() {
  console.log('\n✓ Testing Expenses Module...');
  try {
    // Create expense
    const newExpense = {
      category: 'Utilities',
      amount: 1000,
      description: 'Monthly electricity',
      date: '2026-05-14'
    };
    
    const createdExpense = await makeRequest('POST', '/expenses', newExpense);
    console.log('✅ Expense created:', createdExpense.id);
    
    // Get all expenses
    const expenses = await makeRequest('GET', '/expenses');
    console.log('✅ Retrieved expenses:', expenses.length);
    
    // Update expense
    const updatedExpense = await makeRequest('PUT', `/expenses/${createdExpense.id}`, {
      amount: 1200
    });
    console.log('✅ Expense updated');
    
    // Delete expense
    await makeRequest('DELETE', `/expenses/${createdExpense.id}`);
    console.log('✅ Expense deleted');
    
    return true;
  } catch (error) {
    console.error('❌ Expenses test failed:', error.message);
    return false;
  }
}

async function testPayments() {
  console.log('\n✓ Testing Payments Module...');
  try {
    // Create payment
    const newPayment = {
      memberId: 1,
      memberName: 'Test Member',
      seatNumber: 'A-01',
      amount: 500,
      paymentMode: 'UPI',
      paymentDate: '2026-05-14',
      billingMonth: '2026-05',
      status: 'Paid'
    };
    
    const createdPayment = await makeRequest('POST', '/payments', newPayment);
    console.log('✅ Payment created:', createdPayment.id);
    
    // Get all payments
    const payments = await makeRequest('GET', '/payments');
    console.log('✅ Retrieved payments:', payments.length);
    
    // Update payment
    const updatedPayment = await makeRequest('PUT', `/payments/${createdPayment.id}`, {
      status: 'Paid'
    });
    console.log('✅ Payment updated');
    
    // Delete payment
    await makeRequest('DELETE', `/payments/${createdPayment.id}`);
    console.log('✅ Payment deleted');
    
    return true;
  } catch (error) {
    console.error('❌ Payments test failed:', error.message);
    return false;
  }
}

async function testAttendance() {
  console.log('\n✓ Testing Attendance Module...');
  try {
    // Create attendance record
    const newAttendance = {
      memberId: 1,
      memberName: 'Test Member',
      date: '2026-05-14',
      status: 'present',
      checkInTime: '09:00 AM'
    };
    
    const createdAttendance = await makeRequest('POST', '/attendance', newAttendance);
    console.log('✅ Attendance record created:', createdAttendance.id);
    
    // Get all attendance records
    const records = await makeRequest('GET', '/attendance');
    console.log('✅ Retrieved attendance records:', records.length);
    
    // Update attendance
    const updatedAttendance = await makeRequest('PUT', `/attendance/${createdAttendance.id}`, {
      status: 'late'
    });
    console.log('✅ Attendance updated');
    
    // Delete attendance
    await makeRequest('DELETE', `/attendance/${createdAttendance.id}`);
    console.log('✅ Attendance deleted');
    
    return true;
  } catch (error) {
    console.error('❌ Attendance test failed:', error.message);
    return false;
  }
}

async function testSeats() {
  console.log('\n✓ Testing Seats Module...');
  try {
    // Get seats
    const seats = await makeRequest('GET', '/seats');
    console.log('✅ Retrieved seats:', seats.length);
    
    // Update seat (if any exist)
    if (seats.length > 0) {
      const seatId = seats[0].id;
      const updatedSeat = await makeRequest('PUT', `/seats/${seatId}`, {
        status: 'occupied',
        memberId: 1
      });
      console.log('✅ Seat updated');
    }
    
    return true;
  } catch (error) {
    console.error('❌ Seats test failed:', error.message);
    return false;
  }
}

async function testSettings() {
  console.log('\n✓ Testing Settings Module...');
  try {
    // Get settings
    const settings = await makeRequest('GET', '/settings');
    console.log('✅ Settings retrieved:', settings.libraryName);
    
    // Update settings
    const updatedSettings = await makeRequest('PUT', '/settings', {
      monthlyFee: 600
    });
    console.log('✅ Settings updated');
    
    return true;
  } catch (error) {
    console.error('❌ Settings test failed:', error.message);
    return false;
  }
}

async function testReports() {
  console.log('\n✓ Testing Reports Module...');
  try {
    // Get dashboard report
    const dashboard = await makeRequest('GET', '/reports/dashboard');
    console.log('✅ Dashboard report retrieved:', {
      members: dashboard.members,
      totalExpenses: dashboard.totalExpenses,
      totalRevenue: dashboard.totalRevenue
    });
    
    // Get financial report
    const financial = await makeRequest('GET', '/reports/financial');
    console.log('✅ Financial report retrieved');
    
    return true;
  } catch (error) {
    console.error('❌ Reports test failed:', error.message);
    return false;
  }
}

async function testReceipts() {
  console.log('\n✓ Testing Receipts Module...');
  try {
    // Get receipt info (if payments exist)
    const payments = await makeRequest('GET', '/payments');
    if (payments.length > 0) {
      const receipt = await makeRequest('GET', `/receipts/${payments[0].id}`);
      console.log('✅ Receipt retrieved');
    } else {
      console.log('✅ No payments to test receipt retrieval');
    }
    
    return true;
  } catch (error) {
    console.error('❌ Receipts test failed:', error.message);
    return false;
  }
}

async function testWhatsApp() {
  console.log('\n✓ Testing WhatsApp Module...');
  try {
    // Get WhatsApp status
    const status = await makeRequest('GET', '/whatsapp/status');
    console.log('✅ WhatsApp status retrieved:', status);
    
    return true;
  } catch (error) {
    console.error('❌ WhatsApp test failed:', error.message);
    return false;
  }
}

async function runAllTests() {
  console.log('🚀 Starting comprehensive feature tests...');
  console.log('================================================');
  
  const results = {
    login: false,
    members: false,
    expenses: false,
    payments: false,
    attendance: false,
    seats: false,
    settings: false,
    reports: false,
    receipts: false,
    whatsapp: false
  };
  
  results.login = await testLogin();
  
  if (!results.login) {
    console.error('\n❌ Login failed - cannot proceed with other tests');
    return results;
  }
  
  results.members = await testMembers();
  results.expenses = await testExpenses();
  results.payments = await testPayments();
  results.attendance = await testAttendance();
  results.seats = await testSeats();
  results.settings = await testSettings();
  results.reports = await testReports();
  results.receipts = await testReceipts();
  results.whatsapp = await testWhatsApp();
  
  console.log('\n================================================');
  console.log('📊 Test Results Summary:');
  console.log('================================================');
  
  const passed = Object.values(results).filter(r => r === true).length;
  const total = Object.keys(results).length;
  
  Object.entries(results).forEach(([name, passed]) => {
    console.log(`${passed ? '✅' : '❌'} ${name.toUpperCase()}`);
  });
  
  console.log('================================================');
  console.log(`\n🎯 Overall: ${passed}/${total} features working`);
  
  if (passed === total) {
    console.log('\n🎉 All features are working perfectly!');
  } else {
    console.log(`\n⚠️  ${total - passed} feature(s) need attention`);
  }
  
  return results;
}

// Run tests
runAllTests().catch(console.error);
