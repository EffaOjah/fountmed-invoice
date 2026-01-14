const { Router } = require('express');
const invoiceRouter = Router();

const util = require('util');
const path = require('path');

// Require the database connection file
const connection = require('../db/db');
const query = util.promisify(connection.query).bind(connection);

// Route to create invoice
invoiceRouter.route('/create',)
    .get(async (req, res) => {
        try {
            // Get the bank
            const bank = req.query.bank;
            console.log(bank);

            // Get the bank details
            const bankDetails = await query('SELECT * FROM bank_details WHERE id = ?', bank);
            console.log(bankDetails);

            if (bankDetails.length < 1) {
                console.log('Invalid bank ID');
                return res.status(404).json({ error: 'Invalid bank ID' });
            }

            // Get the patients
            const patients = await query('SELECT * FROM patients ORDER BY patient_id DESC');

            // Get the doctors
            const doctors = await query('SELECT * FROM doctors ORDER BY name ASC');

            // Get the services
            const services = await query('SELECT * FROM services WHERE bank_details = ? ORDER BY service_id ASC', [bank]);
            console.log(services);

            return res.render(path.join(__dirname, '../views/create-invoice'), { patients, services, bankDetails, doctors });
        } catch (error) {
            console.log('Error rendering the create invoice page:', error);
            res.status(500).json({ error: 'Error renndering create page' });
        }
    })
    .post(async (req, res) => {
        try {
            const { doctor, patientId, dueDate, deposit, balance, discountAmount, discount, services, totalAmount, bank } = req.body;

            // Make sure that all details are provided
            if (!doctor || !patientId || !dueDate || !services || !bank) {
                console.log('Please provide all fields');
                return res.status(400).json({ error: 'All fields are required' });
            }

            // Check if the patient exists
            const patient = await query('SELECT * FROM patients WHERE patient_id = ?', patientId);

            if (!patient.length) {
                console.log('Patient does not exist');
                return res.status(400).json({ error: 'Patient does not exist' });
            }

            // Check if the due date is valid
            // const date = new Date(dueDate);
            // const today = new Date();

            // if (date < today) {
            //     console.log('Due date is in the past');
            //     return res.status(400).json({ error: 'Due date is in the past' });
            // }

            // Start transaction
            await query('BEGIN');

            // Insert into the invoices table
            const newInvoice = await query('INSERT INTO invoices (patient_id, doctor, due_date, deposit, balance, discount_amount, discount, bank_details, total_amount) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', [patientId, doctor, dueDate, deposit, balance, discountAmount, discount, bank, totalAmount]);

            // Insert into the invoice_services table
            for (let i = 0; i < services.length; i++) {
                await query('INSERT INTO invoice_services (invoice_id, service_id, cost) VALUES (?, ?, ?)', [newInvoice.insertId, services[i].service, services[i].cost]);
            }

            // Commit transaction
            await query('COMMIT');

            console.log('Invoice created successfully');
            return res.status(201).json({ message: 'Invoice created successfully', invoiceId: newInvoice.insertId });
        }
        catch (error) {
            console.log('Error creating invoice:', error);
            res.status(500).json({ error: 'Error creating invoice' });
        }
    });


// Route to check services
invoiceRouter.get('/check-services', async (req, res) => {
    try {
        // Get the services
        const services = await query('SELECT service_id, service_cost AS cost FROM services');
        return res.status(200).json({ services });
    } catch (error) {
        console.error('Error checking services:', error);
        res.status(500).json({ error: 'Error checking services' });
    }
});

// Route to preview invoice
invoiceRouter.get('/preview/:invoiceId', async (req, res) => {
    try {
        const { invoiceId } = req.params;
        console.log(invoiceId);

        // Fetch the invoice details
        let invoiceDetails = await query('SELECT * FROM services s JOIN invoice_services isv ON s.service_id = isv.service_id JOIN invoices inv ON inv.invoice_id = isv.invoice_id JOIN patients p ON p.patient_id = inv.patient_id JOIN bank_details bnd ON bnd.id = inv.bank_details WHERE isv.invoice_id = ?', [invoiceId]);

        if (invoiceDetails.length < 1) {
            console.log('Invalid invoice ID');
            return res.status(404).json({ error: 'Invoice not found' });
        }

        console.log(invoiceDetails);

        // invoiceDetails = invoiceDetails.length > 0 ? invoiceDetails[0] : null;
        return res.render(path.join(__dirname, '../views/invoice'), { invoiceDetails });
    } catch (error) {
        console.error('Error fetching invoice details:', error);
        res.status(500).json(error);
    }
});

// Route to view the invoice page
invoiceRouter.get('/invoice', (req, res) => {
    // Get the invoice
    // connection.query('SELECT * FRO')
    res.render('invoice');
});

// Route to get invoice history 
invoiceRouter.get('/history', async (req, res) => {
    try {
        const bankId = req.query.bank;
        let queryStr = 'SELECT * FROM invoices';
        let queryParams = [];

        if (bankId) {
            queryStr += ' WHERE bank_details = ?';
            queryParams.push(bankId);
        }

        queryStr += ' ORDER BY issue_date DESC';

        // Get all the invoices
        const invoices = await query(queryStr, queryParams);
        console.log(invoices);

        res.render('invoice_history', { invoices });
    } catch (error) {
        console.log('Error fetching invoices:', error);
        res.status(500).json({ error: 'Error fetching invoices' });
    }
});

// Route to create new invoice
// invoiceRouter.post('/create-invoice', (req, res) => {

//     console.log('req.body: ', req.body);
//     let { doctor, customer, customerName, customerNumber, services, price, takeOutAmount, accountNumber, accountName, bank, paymentMethod, paymentDueDate, deposit, balance, discount, discountAmount } = req.body;

//     let date = new Date().toDateString();
//     // Insert into the database
//     connection.query('INSERT INTO invoices (patient_id, doctor_id, due_date, service, amount, deposit, balance, discount_amount, discount, account_number, account_name, bank, payment_method, takeout_amount) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [customer, doctor, paymentDueDate, services, price, deposit, balance, discountAmount, discount, accountNumber, accountName, bank, paymentMethod, takeOutAmount], (err) => {
//         if (err) {
//             console.log(err);
//         } else {
//             console.log('Successfully created invoice');

//             res.render('invoice', { customer, customerName, customerNumber, doctor, paymentDueDate, services, price, deposit, balance, discountAmount, discount, accountNumber, accountName, bank, paymentMethod, takeOutAmount, issueDate: date });
//         }
//     })
// })

// // Route for all invoices
// invoiceRouter.get('/all-invoices', (req, res) => {
//     // Get all the invoices
//     connection.query('SELECT * FROM invoices', (err, result) => {
//         if (err) {
//             console.log(err);
//         } else {
//             // Get all the names
//             connection.query('SELECT patients.name, patients.phone_no FROM patients INNER JOIN invoices ON patients.patient_id = invoices.patient_id', (err, names) => {
//                 if ((err)) {
//                     console.log(err);
//                 } else {
//                     console.log(result);
//                     res.render('all_invoices', { data: result, names });


//                 }
//             })
//         }
//     })
// })


// // Route to display invoice
// invoiceRouter.post('/display-invoice', (req, res) => {
//     let { doctor, customer, customerName, customerNumber, services, price, takeOutAmount, accountNumber, accountName, bank, paymentMethod, paymentDueDate, deposit, balance, discount, discountAmount } = req.body;

//     let date = new Date().toDateString();

//     res.render('invoice', { customer, customerName, customerNumber, doctor, paymentDueDate, services, price, deposit, balance, discountAmount, discount, accountNumber, accountName, bank, paymentMethod, takeOutAmount, issueDate: date });
// })

module.exports = invoiceRouter;