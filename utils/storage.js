import { promises as fs } from 'fs';
import { join } from 'path';

const DATA_DIR = join(process.cwd(), 'data');

// Ensure data directory exists
const initStorage = async () => {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch (error) {
    console.error('Error creating data directory:', error);
  }
};

const getFilePath = (filename) => {
  return join(DATA_DIR, `${filename}.json`);
};

const readData = async (filename) => {
  try {
    const filePath = getFilePath(filename);
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      // Return empty array if file doesn't exist
      return [];
    }
    throw error;
  }
};

const writeData = async (filename, data) => {
  try {
    const filePath = getFilePath(filename);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error(`Error writing to ${filename}:`, error);
    throw error;
  }
};

const getNextId = async (filename) => {
  try {
    const data = await readData(filename);
    if (data.length === 0) return 1;
    const ids = data.map(item => item.id).filter(id => typeof id === 'number');
    return Math.max(...ids) + 1;
  } catch (error) {
    console.error(`Error getting next ID for ${filename}:`, error);
    return 1;
  }
};

const findById = async (filename, id) => {
  try {
    const data = await readData(filename);
    return data.find(item => item.id === id);
  } catch (error) {
    console.error(`Error finding item by ID in ${filename}:`, error);
    throw error;
  }
};

const updateById = async (filename, id, updateData) => {
  try {
    const data = await readData(filename);
    const index = data.findIndex(item => item.id === id);
    if (index === -1) return null;
    
    data[index] = { ...data[index], ...updateData };
    await writeData(filename, data);
    return data[index];
  } catch (error) {
    console.error(`Error updating item by ID in ${filename}:`, error);
    throw error;
  }
};

const deleteById = async (filename, id) => {
  try {
    const data = await readData(filename);
    const initialLength = data.length;
    const filteredData = data.filter(item => item.id !== id);

    if (filteredData.length === initialLength) return false;

    await writeData(filename, filteredData);
    return true;
  } catch (error) {
    console.error(`Error deleting item by ID in ${filename}:`, error);
    throw error;
  }
};

const deleteByField = async (filename, field, value) => {
  try {
    const data = await readData(filename);
    const initialLength = data.length;
    const filteredData = data.filter(item => {
      const v = item[field];
      return v == null || Number(v) !== Number(value);
    });

    if (filteredData.length === initialLength) return false;

    await writeData(filename, filteredData);
    return true;
  } catch (error) {
    console.error(`Error deleting items by field ${field} in ${filename}:`, error);
    throw error;
  }
};

export { initStorage, readData, writeData, getNextId, findById, updateById, deleteById, deleteByField };