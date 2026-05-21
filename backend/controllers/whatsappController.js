import { readData } from '../utils/storage.js';
import { getWhatsAppStatus, restartWhatsAppConnection, sendWhatsAppMessage } from '../baileys/client.js';

export const getStatus = async (req, res) => {
  const status = getWhatsAppStatus();
  res.json(status);
};

export const send = async (req, res) => {
  const { phone, message } = req.body;
  try {
    await sendWhatsAppMessage(phone, message);
    res.json({ success: true, message: 'Message sent' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const reconnect = async (req, res) => {
  try {
    const status = await restartWhatsAppConnection();
    res.json({ success: true, ...status });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to reconnect WhatsApp', error: error.message });
  }
};

export const remind = async (req, res) => {
  try {
    const members = await readData('members');
    const unpaidMembers = members.filter((m) => {
      return !(m.status === 'Active' || m.status === 'Paid');
    });
    
    const results = [];
    for (const member of unpaidMembers) {
      try {
        await sendWhatsAppMessage(member.phone, `Reminder: Your library fee is pending. Please pay at your earliest convenience.`);
        results.push({ member: member.name, success: true });
      } catch (err) {
        results.push({ member: member.name, success: false, error: err.message });
      }
    }
    res.json({ results });
  } catch (error) {
    res.status(500).json({ message: 'Error sending reminders', error: error.message });
  }
};

export const sendMonthEndReminders = async () => {
  try {
    const [members, settings] = await Promise.all([
      readData('members'),
      readData('settings')
    ]);
    
    const setting = settings[0] || {};
    const automation = setting.whatsappAutomation || {};
    
    if (!automation.enabled) {
      console.log('WhatsApp automation is disabled. Skipping month-end reminders.');
      return { sent: 0, skipped: true, reason: 'Automation disabled' };
    }
    
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    
    const monthEndMembers = members.filter((m) => {
      const expiryValue = m.expiryDate || m.dueDate || null;
      const expiryDate = expiryValue ? new Date(expiryValue) : null;
      const expiryMonth = expiryDate ? `${expiryDate.getFullYear()}-${String(expiryDate.getMonth() + 1).padStart(2, '0')}` : null;
      const isCurrentMonthExpiry = expiryMonth === currentMonth;
      const isUnpaid = !(m.paymentStatus === 'Paid' || m.status === 'Paid');
      return isCurrentMonthExpiry && isUnpaid;
    });

    console.log('Month-end WhatsApp eligible members:', monthEndMembers.length);
    
    const template = automation.messageTemplate || "Namaste {name} Ji\n\nYour library fee is due.\n\nSeat: {seatNumber}\nAmount: {amount}\nDue: {dueDate}";
    
    const results = [];
    for (const member of monthEndMembers) {
      try {
        const dueDateValue = member.expiryDate || member.dueDate || 'N/A';
        const message = template
          .replace(/{name}/g, member.name || 'Student')
          .replace(/{seatNumber}/g, member.seatNumber || 'N/A')
          .replace(/{amount}/g, member.feeAmount || 500)
          .replace(/{dueDate}/g, dueDateValue);
        
        await sendWhatsAppMessage(member.phone, message);
        results.push({ member: member.name, phone: member.phone, success: true });
      } catch (err) {
        results.push({ member: member.name, phone: member.phone, success: false, error: err.message });
      }
    }
    
    return { sent: results.filter(r => r.success).length, total: results.length, results };
  } catch (error) {
    console.error('Error in month-end WhatsApp reminders:', error);
    throw error;
  }
};
