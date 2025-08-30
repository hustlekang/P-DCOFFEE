const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');

async function registerUser(req, res) {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Required fields missing.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await userModel.createUser({ name, email, password: hashedPassword, role });
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}



async function loginUser(req, res) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ success: false, error: '이메일과 비밀번호를 입력하세요.' });
      }
  
      const user = await userModel.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ success: false, error: '사용자 정보가 없습니다.' });
      }
  
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, error: '비밀번호가 일치하지 않습니다.' });
      }
  
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '12h' }
      );
  
      res.json({
        success: true,
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role }
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  
module.exports = { registerUser, loginUser };
