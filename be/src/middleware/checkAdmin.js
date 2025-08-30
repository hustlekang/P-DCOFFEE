function checkAdmin(req, res, next) {
    // 토큰 인증 후 req.user에 사용자 정보가 있다고 가정
    if (req.user && req.user.role === 'admin') {
      return next();
    }
    return res.status(403).json({ success: false, error: '권한이 없습니다.' });
  }
  
  module.exports = checkAdmin;
  