// Source - https://stackoverflow.com/a/26235820

// Posted by Muhammed Neswine, modified by community. See post 'Timeline' for change history

// Retrieved 2026-12-01, License - CC BY-SA 4.0


// required packages
const express = require('express');
const { Database }  = require('node:sqlite');
const app = express();

//this is a database stored in memory for testing
const database = new Database(':memory:');
let pindict = {};
const jwt = require("jsonwebtoken");

// this dictionary assigns PINs to the team name
//TODO: design a system to map IP addresses of instances to teams
Object.assign(pindict, {111111: "team1", 222222: "team2", 333333: "team3", 444444: "team3"})


// prepare database and the queries we will be running
database.exec(`
  CREATE TABLE userdata(
    key TEXT PRIMARY KEY,
    value TEXT
  ) STRICT
`);

const insert = database.prepare('INSERT INTO userdata (key, value) VALUES (?, ?)');
const query = database.prepare('SELECT * FROM userdata ORDER BY key');


app.use(express.json());


// this is the landing page endpoint for the login page, express requires absolute paths so change as necessary
app.get('/', function(request, response){
    response.sendFile('/home/sord/server/index.html');
});
app.get('/test', function(request, response) {
    response.sendFile('/home/sord/server/test.html');


});

// API endpoint for the submit/login process
app.post('/logon', function(request, response){
	var postbody = request.body
	var authorized = false;
	console.log(postbody)
	// checking the PIN against the pin list
	for (const key of Object.keys(pindict)) { 
		if (key == (postbody.pin * 1)) {	
			console.log("valid pin")
			// TODO: sanitize input
			// TODO: prevent 500 errors on duplicate kets
			insert.run(postbody.username, pindict[postbody.pin]);
			authorized = true;
		}
	}
	if (authorized == true){
		let instance = "http://10.179.39.94/";
		// create and sign a JWT to give to the user to identify them
		// TODO: set environment variable secret for JWTs
		let userpin = postbody.pin; //<-- this is dumb jwt.sign requires them to be variables like this
		let user = postbody.username;
		const token = jwt.sign({userpin, user}, process.env.ACCESS_TOKEN_SECRET);
		response.cookie('authcookie',token,{maxAge:900000,httpOnly:true});
		//response.cookie('authcookie',token,{maxAge:900000,httpOnly:true,domain:instance});
		// should redirect to proper instance
		//response.redirect(instance);
		response.redirect("/test");
	}
	else {
		// TODO: should be a 401 response
		response.send("Invalid PIN");
	}
	console.log(query.all())

});

// run express server
app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000')
})
