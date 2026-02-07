const axios = require('axios');
const { github, dataPaths } = require('../config/githubConfig');

class GitHubService {
  constructor() {
    this.baseURL = github.apiUrl;
    this.headers = {
      'Authorization': `token ${github.token}`,
      'Accept': 'application/vnd.github.v3+json',
      'Content-Type': 'application/json'
    };
  }

  // Получить содержимое файла
  async getFileContent(filePath) {
    try {
      const url = `${this.baseURL}/repos/${github.owner}/${github.repo}/contents/${filePath}?ref=${github.branch}`;
      const response = await axios.get(url, { headers: this.headers });
      
      if (response.data.content) {
        const content = Buffer.from(response.data.content, 'base64').toString('utf8');
        return JSON.parse(content);
      }
      return [];
    } catch (error) {
      if (error.response && error.response.status === 404) {
        return [];
      }
      console.error('GitHub getFileContent error:', error.message);
      throw error;
    }
  }

  // Сохранить файл
  async saveFile(filePath, content, commitMessage = 'Update data') {
    try {
      // Сначала получаем текущий файл для получения SHA
      const currentFile = await this.getFileWithSHA(filePath);
      
      const url = `${this.baseURL}/repos/${github.owner}/${github.repo}/contents/${filePath}`;
      const data = {
        message: commitMessage,
        content: Buffer.from(JSON.stringify(content, null, 2)).toString('base64'),
        branch: github.branch,
        sha: currentFile ? currentFile.sha : undefined
      };

      const response = await axios.put(url, data, { headers: this.headers });
      return response.data;
    } catch (error) {
      console.error('GitHub saveFile error:', error.message);
      throw error;
    }
  }

  // Получить файл с SHA
  async getFileWithSHA(filePath) {
    try {
      const url = `${this.baseURL}/repos/${github.owner}/${github.repo}/contents/${filePath}?ref=${github.branch}`;
      const response = await axios.get(url, { headers: this.headers });
      return {
        sha: response.data.sha,
        content: JSON.parse(Buffer.from(response.data.content, 'base64').toString('utf8'))
      };
    } catch (error) {
      if (error.response && error.response.status === 404) {
        return null;
      }
      throw error;
    }
  }

  // Получить всех пользователей
  async getUsers() {
    return await this.getFileContent(dataPaths.users);
  }

  // Сохранить пользователей
  async saveUsers(users) {
    return await this.saveFile(dataPaths.users, users, 'Update users data');
  }

  // Получить уроки
  async getLessons() {
    return await this.getFileContent(dataPaths.lessons);
  }

  // Сохранить уроки
  async saveLessons(lessons) {
    return await this.saveFile(dataPaths.lessons, lessons, 'Update lessons data');
  }

  // Получить тесты
  async getTests() {
    return await this.getFileContent(dataPaths.tests);
  }

  // Сохранить тесты
  async saveTests(tests) {
    return await this.saveFile(dataPaths.tests, tests, 'Update tests data');
  }

  // Получить сертификаты
  async getCertificates() {
    return await this.getFileContent(dataPaths.certificates);
  }

  // Сохранить сертификаты
  async saveCertificates(certificates) {
    return await this.saveFile(dataPaths.certificates, certificates, 'Update certificates data');
  }
}

module.exports = new GitHubService();