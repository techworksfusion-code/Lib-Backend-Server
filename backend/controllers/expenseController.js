import { readData, writeData, getNextId, updateById, deleteById } from '../utils/storage.js';

export const getAll = async (req, res) => {
  try {
    const expenses = await readData('expenses');
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving expenses', error: error.message });
  }
};

export const create = async (req, res) => {
  try {
    const id = await getNextId('expenses');
    const newExpense = { id, ...req.body };
    const expenses = await readData('expenses');
    expenses.push(newExpense);
    await writeData('expenses', expenses);
    res.status(201).json(newExpense);
  } catch (error) {
    res.status(500).json({ message: 'Error creating expense', error: error.message });
  }
};

export const update = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const updatedExpense = await updateById('expenses', id, req.body);
    if (!updatedExpense) {
      return res.status(404).json({ message: 'Expense not found' });
    }
    res.json(updatedExpense);
  } catch (error) {
    res.status(500).json({ message: 'Error updating expense', error: error.message });
  }
};

export const remove = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const deleted = await deleteById('expenses', id);
    if (!deleted) {
      return res.status(404).json({ message: 'Expense not found' });
    }
    res.json({ message: 'Expense deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting expense', error: error.message });
  }
};