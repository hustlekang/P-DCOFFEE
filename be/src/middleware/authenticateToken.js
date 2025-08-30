const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
  // Authorization: Bearer <token> 형태로 넘어옴
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  // 토큰 없으면 인증 실패
  if (!token) {
    return res.status(401).json({ success: false, error: 'Access token required' });
  }

  // 토큰 유효성 검증
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, error: 'Invalid or expired token' });
    }
    // 검증된 유저 정보를 req.user에 저장 → 이후 라우터에서 사용자 정보 활용 가능
    req.user = user;
    next();
  });
}

module.exports = authenticateToken;
