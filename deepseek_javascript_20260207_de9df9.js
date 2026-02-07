const bcrypt = require('bcryptjs');
const githubService = require('../services/githubService');

class User {
  constructor() {
    this.users = [];
    this.init();
  }

  async init() {
    this.users = await githubService.getUsers();
  }

  async save() {
    await githubService.saveUsers(this.users);
  }

  async findById(id) {
    await this.init();
    return this.users.find(user => user.id === id);
  }

  async findByUsername(username) {
    await this.init();
    return this.users.find(user => user.username.toLowerCase() === username.toLowerCase());
  }

  async findByEmail(email) {
    await this.init();
    return this.users.find(user => user.email.toLowerCase() === email.toLowerCase());
  }

  async create(userData) {
    await this.init();
    
    // Проверка на существующего пользователя
    if (await this.findByUsername(userData.username)) {
      throw new Error('Пользователь с таким именем уже существует');
    }

    if (await this.findByEmail(userData.email)) {
      throw new Error('Пользователь с таким email уже существует');
    }

    // Хеширование пароля
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);

    const newUser = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      username: userData.username,
      email: userData.email,
      password: hashedPassword,
      name: userData.name || userData.username,
      isAdmin: userData.isAdmin || false,
      createdAt: new Date().toISOString(),
      beginnerLessonCompleted: false,
      beginnerTestPassed: false,
      advancedLessonCompleted: false,
      advancedTestPassed: false,
      certificates: []
    };

    this.users.push(newUser);
    await this.save();
    
    return {
      id: newUser.id,
      username: newUser.username,
      name: newUser.name,
      email: newUser.email,
      isAdmin: newUser.isAdmin,
      createdAt: newUser.createdAt
    };
  }

  async update(id, updates) {
    await this.init();
    const userIndex = this.users.findIndex(user => user.id === id);
    
    if (userIndex === -1) {
      throw new Error('Пользователь не найден');
    }

    // Не позволяем обновлять пароль через этот метод
    if (updates.password) {
      delete updates.password;
    }

    this.users[userIndex] = { ...this.users[userIndex], ...updates };
    await this.save();
    
    return this.users[userIndex];
  }

  async updateProgress(userId, progress) {
    return await this.update(userId, progress);
  }

  async comparePassword(candidatePassword, hashedPassword) {
    return await bcrypt.compare(candidatePassword, hashedPassword);
  }

  async getAllUsers() {
    await this.init();
    return this.users.map(user => ({
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      createdAt: user.createdAt,
      beginnerLessonCompleted: user.beginnerLessonCompleted,
      beginnerTestPassed: user.beginnerTestPassed,
      advancedLessonCompleted: user.advancedLessonCompleted,
      advancedTestPassed: user.advancedTestPassed
    }));
  }
}

module.exports = new User();