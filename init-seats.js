// Script to initialize seats data
import { writeData } from './utils/storage.js';

const seats = [];
for (let i = 1; i <= 30; i++) {
  seats.push({
    id: i,
    seatNumber: String(i).padStart(2, '0'),
    row: Math.ceil(i / 6),
    column: ((i - 1) % 6) + 1,
    status: 'available',
    memberId: null,
    memberName: null
  });
}

writeData('seats', seats)
  .then(() => {
    console.log('✅ Seats initialized successfully');
    console.log(`📊 Created ${seats.length} seats`);
  })
  .catch((error) => {
    console.error('❌ Failed to initialize seats:', error);
  });
