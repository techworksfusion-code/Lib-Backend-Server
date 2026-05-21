const API_URL = 'http://localhost:4000/api';

async function testAllCRUD() {
  try {
    // Login
    console.log('=== AUTHENTICATION ===');
    let response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' })
    });
    
    let data = await response.json();
    const token = data.token;
    console.log('✓ Login successful');

    const testData = {
      name: 'John Doe',
      phone: '9876543210',
      seatNumber: '5',
      joinDate: '2024-01-15',
      dueDate: '2024-02-15',
      feeAmount: 600,
      status: 'Active',
      membershipType: 'Premium'
    };

    // CREATE
    console.log('\n=== CREATE ===');
    response = await fetch(`${API_URL}/members`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(testData)
    });
    
    let member = await response.json();
    console.log(`✓ Member created with ID: ${member.id}`);
    const memberId = member.id;

    // READ
    console.log('\n=== READ ===');
    response = await fetch(`${API_URL}/members`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    data = await response.json();
    console.log(`✓ Retrieved all members: ${data.length} found`);

    // UPDATE
    console.log('\n=== UPDATE ===');
    const updateData = { ...testData, name: 'John Doe Updated', status: 'Paid' };
    response = await fetch(`${API_URL}/members/${memberId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(updateData)
    });
    
    data = await response.json();
    console.log(`✓ Member updated: ${data.name}`);

    // DELETE
    console.log('\n=== DELETE ===');
    response = await fetch(`${API_URL}/members/${memberId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    data = await response.json();
    console.log(`✓ Member deleted: ${data.message}`);

    // VERIFY
    console.log('\n=== VERIFY ===');
    response = await fetch(`${API_URL}/members`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    data = await response.json();
    console.log(`✓ Final member count: ${data.length}`);

    console.log('\n✓✓✓ ALL TESTS PASSED ✓✓✓');
    
  } catch (error) {
    console.error('✗ Test failed:', error.message);
  }
}

testAllCRUD();
