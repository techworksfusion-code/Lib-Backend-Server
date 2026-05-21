import { readData, writeData, getNextId, updateById, deleteById } from '../utils/storage.js';

export const getAll = async (req, res) => {
  try {
    const attendance = await readData('attendance');
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving attendance', error: error.message });
  }
};

export const create = async (req, res) => {
  try {
    const id = await getNextId('attendance');
    const newRecord = { id, ...req.body };
    const attendance = await readData('attendance');
    attendance.push(newRecord);
    await writeData('attendance', attendance);
    res.status(201).json(newRecord);
  } catch (error) {
    res.status(500).json({ message: 'Error creating attendance record', error: error.message });
  }
};

export const update = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const updatedRecord = await updateById('attendance', id, req.body);
    if (!updatedRecord) {
      return res.status(404).json({ message: 'Record not found' });
    }
    res.json(updatedRecord);
  } catch (error) {
    res.status(500).json({ message: 'Error updating attendance record', error: error.message });
  }
};

export const remove = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const deleted = await deleteById('attendance', id);
    if (!deleted) {
      return res.status(404).json({ message: 'Record not found' });
    }
    res.json({ message: 'Record deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting attendance record', error: error.message });
  }
};