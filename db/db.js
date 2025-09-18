const mysql = require('mysql');

// Setup MySQL connection
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'invoice'
});

module.exports = connection;