// database.js
var mysql      = require('mysql');
var connection = mysql.createConnection({

  host     : process.env.DB_HOST || '127.0.0.1',
  user     : process.env.DB_USER || 'checkout',
  password : process.env.DB_PASSWORD || '',
  database : process.env.DB_NAME || 'bulletin'

});
connection.connect(function(err) {
    if (err) throw err;
    console.log('Database is connected successfully!');
});
module.exports = connection;