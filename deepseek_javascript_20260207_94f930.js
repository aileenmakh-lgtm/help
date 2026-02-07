require('dotenv').config();

module.exports = {
  github: {
    token: process.env.GITHUB_TOKEN,
    owner: process.env.GITHUB_OWNER || 'your-username',
    repo: process.env.GITHUB_REPO || 'smartphone-tutorial-data',
    branch: process.env.GITHUB_BRANCH || 'main',
    apiUrl: 'https://api.github.com'
  },
  
  // Пути к файлам данных в репозитории
  dataPaths: {
    users: 'data/users.json',
    lessons: 'data/lessons.json',
    tests: 'data/tests.json',
    certificates: 'data/certificates.json'
  }
};