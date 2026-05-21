const API_URL = 'http://localhost:4000/api';

async function testDeleteMember() {
  try {
    // First, login to get token
    console.log('1. Logging in...');
    let response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' })
    });
    
    let data = await response.json();
    const token = data.token;
    console.log('✓ Logged in successfully');

    // Get all members
    console.log('\n2. Fetching all members...');
    response = await fetch(`${API_URL}/members`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    data = await response.json();
    console.log(`✓ Found ${data.length} members`);
    
    if (data.length === 0) {
      console.log('✗ No members to delete. Creating a test member...');
      
      // Create a test member
      response = await fetch(`${API_URL}/members`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: 'Test Member',
          phone: '9876543210',
          seatNumber: '1',
          joinDate: new Date().toISOString().split('T')[0],
          dueDate: new Date().toISOString().split('T')[0],
          feeAmount: 600,
          status: 'Active',
          membershipType: 'Standard'
        })
      });
      
      data = await response.json();
      console.log(`✓ Created test member with ID: ${data.id}`);
    }
    
    const memberId = data[0]?.id || data.id;
    console.log(`\n3. Attempting to delete member with ID: ${memberId} (type: ${typeof memberId})`);
    
    // Delete the member
    response = await fetch(`${API_URL}/members/${memberId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    data = await response.json();
    
    if (response.ok) {
      console.log('✓✓✓ MEMBER DELETED SUCCESSFULLY! ✓✓✓');
      console.log(`Response: ${JSON.stringify(data)}`);
      
      // Verify deletion
      console.log('\n4. Verifying deletion...');
      response = await fetch(`${API_URL}/members`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      data = await response.json();
      console.log(`✓ Remaining members: ${data.length}`);
      
    } else {
      console.log('✗ Failed to delete member');
      console.log(`Status: ${response.status}`);
      console.log(`Response: ${JSON.stringify(data)}`);
    }
    
  } catch (error) {
    console.error('✗ Error during test:', error.message);
  }
}

testDeleteMember();
