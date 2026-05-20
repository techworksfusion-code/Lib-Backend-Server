import { readData } from '../utils/storage.js';
import PDFDocument from 'pdfkit';

const useMockData = !process.env.MONGO_URI;

export const getDashboard = async (req, res) => {
  if (useMockData) {
    try {
      const members = await readData('members');
      const expenses = await readData('expenses');
      const payments = await readData('payments');
      
      const memberCount = members.length;
      const totalExpenses = expenses.reduce((sum, exp) => sum + Number(exp.amount || 0), 0);
      const totalRevenue = payments.reduce((sum, pay) => sum + Number(pay.amount || 0), 0);

      return res.json({
        members: memberCount,
        totalExpenses,
        totalRevenue
      });
    } catch (error) {
      return res.status(500).json({ message: 'Error retrieving dashboard data', error: error.message });
    }
  }

  // Database logic would go here if we were using MongoDB
  // For now, we'll use mock data even when MONGO_URI is set since we removed MongoDB dependency
  try {
    const members = await readData('members');
    const expenses = await readData('expenses');
    const payments = await readData('payments');
    
    const memberCount = members.length;
    const totalExpenses = expenses.reduce((sum, exp) => sum + Number(exp.amount || 0), 0);
    const totalRevenue = payments.reduce((sum, pay) => sum + Number(pay.amount || 0), 0);

    res.json({
      members: memberCount,
      totalExpenses,
      totalRevenue
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving dashboard data', error: error.message });
  }
};

export const getFinancial = async (req, res) => {
  if (useMockData) {
    try {
      const expenses = await readData('expenses');
      const payments = await readData('payments');
      
      const expenseCategories = Object.entries(
        expenses.reduce((acc, expense) => {
          const category = expense.category || 'Unknown';
          acc[category] = (acc[category] || 0) + Number(expense.amount || 0);
          return acc;
        }, {})
      ).map(([category, total]) => ({ _id: category, total }));

      const paymentMonths = Object.entries(
        payments.reduce((acc, payment) => {
          if (!payment.paymentDate) return acc;
          const month = new Date(payment.paymentDate).toISOString().slice(0, 7);
          acc[month] = (acc[month] || 0) + Number(payment.amount || 0);
          return acc;
        }, {})
      ).map(([month, total]) => ({ _id: month, total }));

      return res.json({ expenses: expenseCategories, payments: paymentMonths });
    } catch (error) {
      return res.status(500).json({ message: 'Error retrieving financial data', error: error.message });
    }
  }

  // Database logic would go here if we were using MongoDB
  try {
    const expenses = await readData('expenses');
    const payments = await readData('payments');
    
    const expenseCategories = Object.entries(
      expenses.reduce((acc, expense) => {
        const category = expense.category || 'Unknown';
        acc[category] = (acc[category] || 0) + Number(expense.amount || 0);
        return acc;
      }, {})
    ).map(([category, total]) => ({ _id: category, total }));

    const paymentMonths = Object.entries(
      payments.reduce((acc, payment) => {
        if (!payment.paymentDate) return acc;
        const month = new Date(payment.paymentDate).toISOString().slice(0, 7);
        acc[month] = (acc[month] || 0) + Number(payment.amount || 0);
        return acc;
      }, {})
    ).map(([month, total]) => ({ _id: month, total }));

    res.json({ expenses: expenseCategories, payments: paymentMonths });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving financial data', error: error.message });
  }
};

export const exportPdf = async (req, res) => {
  try {
    const members = await readData('members');
    const expenses = await readData('expenses');
    const payments = await readData('payments');
    const attendance = await readData('attendance');

    const totalRevenue = payments.reduce((sum, pay) => sum + Number(pay.amount || 0), 0);
    const totalExpenses = expenses.reduce((sum, exp) => sum + Number(exp.amount || 0), 0);
    const pendingMembers = members.filter((member) => !(member.status === 'Active' || member.status === 'Paid'));
    const attendancePresent = attendance.filter((item) => item.status === 'present' || item.status === 'late').length;

    const doc = new PDFDocument({ margin: 40 });
    const filename = `shanvi-report-${new Date().toISOString().slice(0, 10)}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    doc.pipe(res);
    doc.fontSize(20).text('Shanvi Study Centre Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Generated: ${new Date().toLocaleString('en-IN')}`);
    doc.moveDown();
    doc.fontSize(14).text('Business Snapshot');
    doc.fontSize(12).text(`Total Members: ${members.length}`);
    doc.text(`Total Revenue: Rs ${totalRevenue}`);
    doc.text(`Total Expenses: Rs ${totalExpenses}`);
    doc.text(`Net Profit: Rs ${totalRevenue - totalExpenses}`);
    doc.text(`Pending Members: ${pendingMembers.length}`);
    doc.text(`Attendance Checked In: ${attendancePresent}`);
    doc.moveDown();
    doc.fontSize(14).text('Recent Payments');
    payments.slice(-10).reverse().forEach((payment) => {
      doc.fontSize(11).text(
        `${payment.paymentDate || '--'} - ${payment.memberName || payment.memberId} - Rs ${payment.amount || 0} - ${payment.paymentMode || 'Cash'}`
      );
    });
    doc.end();
  } catch (error) {
    res.status(500).json({ message: 'Error exporting report PDF', error: error.message });
  }
};
