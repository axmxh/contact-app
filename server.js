var express = require('express');
var app = express();
var { MongoClient, ObjectId } = require('mongodb');
var bodyParser = require('body-parser');

var client = new MongoClient(process.env.MONGO_URI || 'mongodb://localhost:27017');
var contactlist = client.db('contactlist').collection('contactlist');

function send(res, promise) {
	promise.then(function(doc) { res.json(doc); })
		.catch(function(err) { console.error(err); res.status(500).json({ error: 'Database error' }); });
}

function toId(id) {
	return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

// app.get("/", function(req, res) {
// 	res.send("Hello World from server.js")
// });

app.use(express.static(__dirname + "/public"));
app.use(bodyParser.json());

app.get("/contactlist", function(req, res) {
	console.log("I received a GET request");
	// db data
	send(res, contactlist.find().toArray());

	////////// server data /////////// 
	// person1= {
	// 	name: 'Abdo',
	// 	email: 'abdo@gmail.com',
	// 	number: '(111) 111-111'
	// };

	// person2= {
	// 	name: 'Adel',
	// 	email: 'adel@gmail.com',
	// 	number: '(222) 222-222'
	// };

	// person3= {
	// 	name: 'Omar',
	// 	email: 'omer@gmail.com',
	// 	number: '(333) 333-333'
	// };

	// var contactlist = [person1, person2, person3];
	// res.json(contactlist);
	////////// server data /////////// 
});

app.post("/contactlist", function(req, res){
	console.log(req.body);
	var contact = { name: req.body.name, email: req.body.email, number: req.body.number };
	send(res, contactlist.insertOne(contact).then(function(result) {
		contact._id = result.insertedId;
		return contact;
	}));
});

app.delete("/contactlist/:id", function(req, res){
	var id = req.params.id;
	console.log(id);
	send(res, contactlist.deleteOne({_id: toId(id)}));
});

app.get("/contactlist/:id", function(req, res){
	var id = req.params.id;
	send(res, contactlist.findOne({_id: toId(id)}));
});

app.put("/contactlist/:id", function(req, res){
	var id = req.params.id;
	console.log(req.body.name);
	send(res, contactlist.findOneAndUpdate({_id: toId(id)},
		{$set: {name: req.body.name, email: req.body.email, number: req.body.number}},
		{returnDocument: 'after'}));
});

app.listen(3000);
console.log("server running on port 3000");
