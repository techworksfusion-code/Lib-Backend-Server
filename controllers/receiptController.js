import { readData } from '../utils/storage.js';
import PDFDocument from 'pdfkit';

export const generate = async (req, res) => {
  try {
    const memberId = parseInt(req.body.memberId, 10);
    const { amount, date, plan } = req.body;
    
    // Find member
    const members = await readData('members');
    const member = members.find(m => m.id === memberId);
    if (!member) return res.status(404).json({ message: 'Member not found' });

    const doc = new PDFDocument();
    const filename = `receipt-${Date.now()}.pdf`;
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    doc.pipe(res);
    doc.fontSize(20).text('Payment Receipt', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Member: ${member.name}`);
    doc.text(`Seat: ${member.seatNumber}`);
    doc.text(`Amount: ₹${amount}`);
    doc.text(`Date: ${new Date(date).toDateString()}`);
    doc.text(`Plan: ${plan}`);
    doc.text(`Receipt #: ${Math.floor(Math.random() * 1000000)}`);
    doc.end();
  } catch (error) {
    res.status(500).json({ message: 'Error generating receipt', error: error.message });
  }
};

export const getById = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const payments = await readData('payments');
    const members = await readData('members');
    const payment = payments.find(p => p.id === id);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    
    // Find member for this payment
    const member = members.find(m => m.id === payment.memberId);
    if (!member) return res.status(404).json({ message: 'Member not found' });
    
    // Return payment with member data
    res.json({ ...payment, member });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving payment', error: error.message });
  }
};