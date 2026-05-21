import { readData, writeData, getNextId, updateById, deleteById } from '../utils/storage.js';

export const getAll = async (req, res) => {
  try {
    const payments = await readData('payments');
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving payments', error: error.message });
  }
};

export const create = async (req, res) => {
  try {
    const id = await getNextId('payments');
    const newPayment = { id, ...req.body };
    const payments = await readData('payments');
    payments.push(newPayment);
    await writeData('payments', payments);
    res.status(201).json(newPayment);
  } catch (error) {
    res.status(500).json({ message: 'Error creating payment', error: error.message });
  }
};

export const update = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const updatedPayment = await updateById('payments', id, req.body);
    if (!updatedPayment) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    res.json(updatedPayment);
  } catch (error) {
    res.status(500).json({ message: 'Error updating payment', error: error.message });
  }
};

export const remove = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const deleted = await deleteById('payments', id);
    if (!deleted) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    res.json({ message: 'Payment deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting payment', error: error.message });
  }
};