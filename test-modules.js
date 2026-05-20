const API_URL = 'http://localhost:4000/api';

async function testAllModules() {
  try {
    // Login
    let response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' })
    });
    
    let data = await response.json();
    const token = data.token;

    const modules = [
      { name: 'members', data: { name: 'Test Member', phone: '9876543210', seatNumber: '1', joinDate: '2024-01-15', dueDate: '2024-02-15', feeAmount: 600, status: 'Active', membershipType: 'Standard' } },
      { name: 'expenses', data: { amount: 500, category: 'Rent', description: 'Monthly rent', date: '2024-01-15' } },
      { name: 'payments', data: { memberId: 1, amount: 600, date: '2024-01-15', paymentMethod: 'Cash' } },
      { name: 'attendance', data: { memberId: 1, date: '2024-01-15', status: 'Present', checkInTime: '09:00', checkOutTime: '17:00' } },
      { name: 'seats', data: { seatNumber: '1', status: 'Occupied', memberId: 1 } }
    ];

    for (const module of modules) {
      try {
        console.log(`\nTesting: ${module.name.toUpperCase()}`);
        
        // CREATE
        response = await fetch(`${API_URL}/${module.name}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify(module.data)
        });
        
        let result = await response.json();
        if (response.ok) {
          console.log(`  ✓ CREATE: ${result.id || 'created'}`);
          const id = result.id;

          // READ
          response = await fetch(`${API_URL}/${module.name}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          
          result = await response.json();
          console.log(`  ✓ READ: ${result.length} items`);

          // UPDATE (if not seats - seats work differently)
          if (module.name !== 'seats') {
            response = await fetch(`${API_URL}/${module.name}/${id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
              body: JSON.stringify({ ...module.data, amount: (module.data.amount || 0) + 10 })
            });
            
            result = await response.json();
            if (response.ok) {
              console.log(`  ✓ UPDATE: successful`);
            } else {
              console.log(`  ✗ UPDATE: ${result.message}`);
            }

            // DELETE
            response = await fetch(`${API_URL}/${module.name}/${id}`, {
              method: 'DELETE',
              headers: { 'Authorization': `Bearer ${token}` }
            });
            
            result = await response.json();
            if (response.ok) {
              console.log(`  ✓ DELETE: successful`);
            } else {
              console.log(`  ✗ DELETE: ${result.message}`);
            }
          }
        } else {
          console.log(`  ✗ CREATE failed: ${result.message}`);
        }
      } catch (error) {
        console.log(`  ✗ Error: ${error.message}`);
      }
    }

    console.log('\n✓ Module testing complete');
    
  } catch (error) {
    console.error('✗ Test failed:', error.message);
  }
}

testAllModules();
