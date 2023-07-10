// publish.js
console.log("publish.js")
var express = require('express');
var router = express.Router();
var db=require('../databases/database.js');
router.get('/', function(req, res, next) { 
res.render('teacher-dashboard.ejs'); 
});
router.post('/submitbulletin', function(req, res, next) {
  
  // store all the user input data
  const userDetails=req.body;
 
  // insert user data into users table
  var sql = 'INSERT INTO notices SET ?';
  db.query(sql, userDetails,function (err, data) { 
      if (err) throw err;
         console.log("Bulletin data is inserted successfully "); 
  });
 res.redirect('/');  // redirect to user form page after inserting the data
});
module.exports = router;