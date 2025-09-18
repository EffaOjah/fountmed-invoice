const express = require('express');
const bodyParser = require('body-parser');
const ejs = require('ejs');
const session = require('express-session');
const path = require('path');
const fs = require('fs');

const app = express();

// Require the database connection file
const connection = require('./db/db');

connection.connect((err) => {
    if (err) {
        console.log(err);
    } else {
        console.log('Database connected successfully');
    }
})

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));
app.set('view engine', 'ejs');

// Require the invoice router
const invoiceRouter = require('./routes/invoiceRouter');

// Require the router
const router = require('./routes/router');

// Mount the invoiceRouter on /invoice
app.use('/invoice', invoiceRouter);

// Mount the router on /
app.use('/', router);

// Set app to listen at PORT 3000
app.listen(4000, () => {
    console.log('Invoice server is running on port 4000');
});
