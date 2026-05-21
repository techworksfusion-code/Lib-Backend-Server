import { readData, writeData, getNextId, updateById, deleteById, deleteByField } from '../utils/storage.js';

export const getAll = async (req, res) => {
  try {
    const members = await readData('members');
    res.json(members);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving members', error: error.message });
  }
};

export const create = async (req, res) => {
  try {
    const id = await getNextId('members');
    const newMember = { id, ...req.body };
    const members = await readData('members');
    members.push(newMember);
    await writeData('members', members);
    res.status(201).json(newMember);
  } catch (error) {
    res.status(500).json({ message: 'Error creating member', error: error.message });
  }
};

export const update = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const updatedMember = await updateById('members', id, req.body);
    if (!updatedMember) {
      return res.status(404).json({ message: 'Member not found' });
    }
    res.json(updatedMember);
  } catch (error) {
    res.status(500).json({ message: 'Error updating member', error: error.message });
  }
};

export const remove = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const deleted = await deleteById('members', id);
    if (!deleted) {
      return res.status(404).json({ message: 'Member not found' });
    }

    // Free up any seat assigned to this member
    const seats = await readData('seats');
    const updatedSeats = seats.map(seat =>
      seat.memberId === id
        ? { ...seat, status: 'available', memberId: null, memberName: null }
        : seat
    );
    await writeData('seats', updatedSeats);

    // Remove all payments, attendance records and expenses belonging to this member
    await deleteByField('payments', 'memberId', id);
    await deleteByField('attendance', 'memberId', id);
    await deleteByField('expenses', 'memberId', id);

    // Emit socket events so frontend refreshes affected lists
    if (global.io) {
      global.io.emit('seatsUpdated', updatedSeats);
      global.io.emit('paymentsUpdated');
      global.io.emit('attendanceUpdated');
    }

    res.json({ message: 'Member deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting member', error: error.message });
  }
};