import { readData, writeData, updateById } from '../utils/storage.js';

export const getAll = async (req, res) => {
  try {
    const seats = await readData('seats');
    res.json(seats);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving seats', error: error.message });
  }
};

export const update = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const updatedSeat = await updateById('seats', id, req.body);
    if (!updatedSeat) {
      return res.status(404).json({ message: 'Seat not found' });
    }
    res.json(updatedSeat);
  } catch (error) {
    res.status(500).json({ message: 'Error updating seat', error: error.message });
  }
};