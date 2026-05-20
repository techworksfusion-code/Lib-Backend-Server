import { readData, writeData } from '../utils/storage.js';

export const getAll = async (req, res) => {
  try {
    const settings = await readData('settings');
    if (settings.length === 0) {
      const defaultSettings = {
        libraryName: "Shanvi Study Centre",
        ownerName: "Shanvi Sharma",
        phone: "+91 8882643593",
        address: "123 Main Street, City, State 12345",
        monthlyFee: 500,
        workingHours: "9:00 AM - 8:00 PM",
        currency: "INR",
        whatsappAutomation: {
          enabled: false,
          messageTemplate: "Namaste {name} Ji\n\nAapki Shanvi Study Centre Library ki fees due ho gayi hai.\n\nSeat No: {seatNumber}\nAmount: {amount}\nDue Date: {dueDate}\n\nFees jama karein apni seat continue rakhne ke liye.\n\n- Shanvi Study Centre"
        }
      };
      await writeData('settings', [defaultSettings]);
      return res.json(defaultSettings);
    }
    res.json(settings[0]);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving settings', error: error.message });
  }
};

export const update = async (req, res) => {
  try {
    const settings = await readData('settings');
    const prevTotalSeats = settings.length > 0 ? settings[0].totalSeats : 0;
    
    let updatedSettings;
    
    if (settings.length === 0) {
      updatedSettings = { 
        libraryName: "Shanvi Study Centre",
        ownerName: "Shanvi Sharma",
        phone: "+91 8882643593",
        address: "123 Main Street, City, State 12345",
        monthlyFee: 500,
        workingHours: "9:00 AM - 8:00 PM",
        currency: "INR",
        whatsappAutomation: {
          enabled: false,
          messageTemplate: "Namaste {name} Ji\n\nAapki Shanvi Study Centre Library ki fees due ho gayi hai.\n\nSeat No: {seatNumber}\nAmount: {amount}\nDue Date: {dueDate}\n\nFees jama karein apni seat continue rakhne ke liye.\n\n- Shanvi Study Centre"
        },
        ...req.body 
      };
      await writeData('settings', [updatedSettings]);
    } else {
      updatedSettings = { ...settings[0], ...req.body };
      await writeData('settings', [updatedSettings]);
    }
    
    // Sync seats if totalSeats changed
    if (req.body.totalSeats !== undefined && req.body.totalSeats !== prevTotalSeats) {
      const seats = await readData('seats');
      const newTotalSeats = Number(req.body.totalSeats);
      
      if (newTotalSeats > seats.length) {
        // Add new seats
        for (let i = seats.length + 1; i <= newTotalSeats; i++) {
          const row = Math.floor((i - 1) / 6) + 1;
          const column = ((i - 1) % 6) || 6;
          seats.push({
            id: i,
            seatNumber: String(i).padStart(2, '0'),
            row,
            column,
            status: "available",
            memberId: null,
            memberName: null
          });
        }
        await writeData('seats', seats);
        
        // Emit socket event for real-time UI update
        if (global.io) {
          global.io.emit('seatsUpdated', seats);
        }
      } else if (newTotalSeats < seats.length) {
        // Remove seats only if they are not occupied
        const seatsToRemove = seats.filter(s => s.id > newTotalSeats);
        
        // Only remove seats that are not occupied
        const safeToRemove = seatsToRemove.every(s => s.status !== "occupied");
        if (safeToRemove) {
          const updatedSeats = seats.filter(s => s.id <= newTotalSeats);
          await writeData('seats', updatedSeats);
          
          // Emit socket event for real-time UI update
          if (global.io) {
            global.io.emit('seatsUpdated', updatedSeats);
          }
        }
      }
    }
    
    res.json(updatedSettings);
  } catch (error) {
    console.error('Settings update error:', error);
    res.status(500).json({ message: 'Error updating settings', error: error.message });
  }
};