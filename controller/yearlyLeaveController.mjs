import YearlyLeave from '../models/yearly.mjs'; // ✅ import directly

export const getAllYearlyLeaves = async (req, res) => {
  try {
    const records = await YearlyLeave.findAll();
    res.json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch yearly leave records' });
  }
};

