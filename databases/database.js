// database.js
var mysql      = require('mysql');
var connection = mysql.createConnection({

  host     : '127.0.0.1',
  user     : 'checkout',
  password : 'development',
  database : 'bulletin'

});
connection.connect(function(err) {
    if (err) throw err;
    console.log('Database is connected successfully!');
});
module.exports = connection;