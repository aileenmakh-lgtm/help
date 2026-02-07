const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Генерация JWT токена
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      isAdmin: user.isAdmin
    },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: '7d' }
  );
};

exports.register = async (req, res) => {
  try {
    const { username, email, password, name } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Пожалуйста, заполните все обязательные поля'
      });
    }

    const user = await User.create({
      username,
      email,
      password,
      name: name || username
    });

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: 'Регистрация успешна',
      token,
      user
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Пожалуйста, введите имя пользователя и пароль'
      });
    }

    // Проверяем по username или email
    let user = await User.findByUsername(username);
    if (!user) {
      user = await User.findByEmail(username);
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Неверное имя пользователя или пароль'
      });
    }

    const isPasswordValid = await User.comparePassword(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Неверное имя пользователя или пароль'
      });
    }

    const token = generateToken(user);

    // Убираем пароль из ответа
    const userResponse = {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      beginnerLessonCompleted: user.beginnerLessonCompleted,
      beginnerTestPassed: user.beginnerTestPassed,
      advancedLessonCompleted: user.advancedLessonCompleted,
      advancedTestPassed: user.advancedTestPassed,
      certificates: user.certificates || []
    };

    res.json({
      success: true,
      message: 'Вход выполнен успешно',
      token,
      user: userResponse
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Ошибка при входе в систему'
    });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден'
      });
    }

    const userResponse = {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      beginnerLessonCompleted: user.beginnerLessonCompleted,
      beginnerTestPassed: user.beginnerTestPassed,
      advancedLessonCompleted: user.advancedLessonCompleted,
      advancedTestPassed: user.advancedTestPassed,
      certificates: user.certificates || []
    };

    res.json({
      success: true,
      user: userResponse
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении профиля'
    });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const updates = req.body;
    
    // Не позволяем менять определенные поля
    delete updates.id;
    delete updates.password;
    delete updates.isAdmin;
    delete updates.createdAt;

    const updatedUser = await User.update(req.user.id, updates);
    
    const userResponse = {
      id: updatedUser.id,
      username: updatedUser.username,
      name: updatedUser.name,
      email: updatedUser.email,
      isAdmin: updatedUser.isAdmin,
      beginnerLessonCompleted: updatedUser.beginnerLessonCompleted,
      beginnerTestPassed: updatedUser.beginnerTestPassed,
      advancedLessonCompleted: updatedUser.advancedLessonCompleted,
      advancedTestPassed: updatedUser.advancedTestPassed,
      certificates: updatedUser.certificates || []
    };

    res.json({
      success: true,
      message: 'Профиль обновлен',
      user: userResponse
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

exports.updateProgress = async (req, res) => {
  try {
    const { progress } = req.body;
    
    const allowedProgressFields = [
      'beginnerLessonCompleted',
      'beginnerTestPassed',
      'advancedLessonCompleted',
      'advancedTestPassed'
    ];

    const filteredProgress = {};
    allowedProgressFields.forEach(field => {
      if (progress[field] !== undefined) {
        filteredProgress[field] = progress[field];
      }
    });

    const updatedUser = await User.updateProgress(req.user.id, filteredProgress);
    
    res.json({
      success: true,
      message: 'Прогресс обновлен',
      progress: {
        beginnerLessonCompleted: updatedUser.beginnerLessonCompleted,
        beginnerTestPassed: updatedUser.beginnerTestPassed,
        advancedLessonCompleted: updatedUser.advancedLessonCompleted,
        advancedTestPassed: updatedUser.advancedTestPassed
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Доступ запрещен'
      });
    }

    const users = await User.getAllUsers();
    
    res.json({
      success: true,
      users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении пользователей'
    });
  }
};