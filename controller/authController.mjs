import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const db = await mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'LeaveManagementSystem',
});


export const getCaptcha = (req, res) => {
  const num1 = Math.floor(Math.random() * 10) + 1; // 1 to 10
  const num2 = Math.floor(Math.random() * 10) + 1;
  const question = `${num1} + ${num2}`;
  const answer = num1 + num2;

  req.session.captcha = answer; // Store the correct answer in session

  res.json({ question }); // Send question as text
};



export const loginUser = async (req, res) => {
    const { EmpNo, password, captcha } = req.body;

  if (parseInt(captcha) !== req.session.captcha) {
    return res.status(400).json({ message: 'Invalid captcha answer' });
  }

  try {
    const [rows] = await db.execute(
      'SELECT * FROM Employee WHERE empNo = ?',
      [EmpNo]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Incorrect password' });
    }

    // ✅ Generate JWT token
    const token = jwt.sign(
      {
        empNo: user.empNo,
        role: user.role,
      },
      process.env.JWT_SECRET, // Store this secret in your .env file
      { expiresIn: '1d' } // Valid for 1 day
    );

     // ✅ Return role along with success message
    return res.json({
      message: 'Login successful',
      role: user.role,  // assuming 'admin' or 'entry' is stored in this column
      EmpNo: user.empNo,
       token: token, // ✅ Send token to frontend
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
