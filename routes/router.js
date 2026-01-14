const { Router } = require('express');
const router = Router();

const util = require('util');
const path = require('path');

// Require the database connection file
const connection = require('../db/db');
const query = util.promisify(connection.query).bind(connection);

// Home route
router.get('/', async (req, res) => {
    try {
        const invoiceCount = await query('SELECT COUNT(*) as count FROM invoices');
        const patientCount = await query('SELECT COUNT(*) as count FROM patients');
        const doctorCount = await query('SELECT COUNT(*) as count FROM doctors');

        res.render(path.join(__dirname, '../views/select-bank'), {
            stats: {
                invoices: invoiceCount[0].count,
                patients: patientCount[0].count,
                doctors: doctorCount[0].count
            }
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.render(path.join(__dirname, '../views/select-bank'), {
            stats: { invoices: 0, patients: 0, doctors: 0 }
        });
    }
});

// Route to add a service
router.post('/add-service', async (req, res) => {
    try {
        let { service, bank } = req.body;
        console.log(req.body);

        // Make sure the service and price are not empty
        if (!service || !bank) {
            console.log('All fields are required');
            return res.status(400).json({ error: 'All fields are required' });
        }

        // Check if price is less than 0
        // if (price < 0) {
        //     console.log('Price is less than 0');
        //     return res.status(400).json({ error: 'Price can not be less than 0' });
        // }

        // Check if the service already exists
        const serviceExists = await query('SELECT * FROM services WHERE service_name = ?', service);

        if (serviceExists.length > 0) {
            console.log('Service already exists');
            return res.status(400).json({ error: 'Service already exists' });
        }

        // If if doesn't exist, insert it into the database
        await query('INSERT INTO services (service_name, bank_details) VALUES (?, ?)', [service, bank]);
        console.log('Service added successfully');
        return res.redirect('/services');
    } catch (error) {
        console.error('Error adding service:', error);
        res.status(500).json({ error: 'Error adding service' });
    }
});

// Route to get all services
// Route to get all services
router.get('/services', async (req, res) => {
    try {
        let services = await query('SELECT * FROM services ORDER BY service_id DESC');
        console.log(services);

        services = services.length > 0 ? services : [];
        return res.render(path.join(__dirname, '../views/services'), { services });
    } catch (error) {
        console.error('Error getting services:', error);
        res.status(500).send('Error getting services');
    }
});

// Route to edit a service
router.post('/edit-service', async (req, res) => {
    try {
        let { serviceId, price } = req.body;
        console.log(req.body);

        // Make sure the service and price are not empty
        if (!serviceId || !price) {
            console.log('Service ID and price are required');
            return res.status(400).json({ error: 'All details are required' });
        }

        // Check if price is less than 0
        if (price < 0) {
            console.log('Price is less than 0');
            return res.status(400).json({ error: 'Price can not be less than 0' });
        }

        // Modify the service in the database
        await query('UPDATE services SET service_cost = ? WHERE service_id = ?', [price, serviceId]);
        console.log('Service updated successfully');

        return res.status(200).json({ message: 'Service updated successfully' });
    } catch (error) {
        console.error('Error updating service:', error);
        res.status(500).json({ error: 'Error updating service' });
    }
});

// Route to add a new patient
router.post('/add-patient', async (req, res) => {
    try {
        let { name, phoneNumber, email, address, city } = req.body;
        console.log(req.body);

        // Check if thr necessary details were provided
        if (!name || !phoneNumber || !city) {
            console.log('Details are not complete');
            return res.status(400).json({ error: 'Please provide all details' })
        }

        // Insert the new user into the database
        await query('INSERT INTO patients (name, phone_no, email, address, city) VALUES (?, ?, ?, ?, ?)', [name, phoneNumber, email, address, city]);

        console.log('Successfully added patient');
        res.redirect('/patients');
    } catch (error) {
        console.error('Error adding patient:', error);
        res.status(500).json({ error: 'Error adding new patient' });
    }
});

// Route to fetch all services
router.get('/fetch-bank-details/:bankId', async (req, res) => {
    try {
        let details = await query('SELECT * FROM bank_details WHERE id = ?', req.params.bankId);
        console.log(details);

        details = details.length > 0 ? details[0] : null;
        return res.status(200).json({ details });
    } catch (error) {
        console.error('Error getting services:', error);
        res.status(500).json({ error: 'Error getting services' });
    }
});

// Route to get doctors page
router.get('/doctors', async (req, res) => {
    try {
        const doctors = await query('SELECT * FROM doctors ORDER BY name ASC');
        res.render('doctors', { doctors });
    } catch (error) {
        console.error('Error fetching doctors:', error);
        res.status(500).send('Error fetching doctors');
    }
});

// Route to add a new doctor
router.post('/doctors/add', async (req, res) => {
    try {
        const { name, phone, email } = req.body;
        if (!name) {
            return res.status(400).send('Doctor name is required');
        }
        await query('INSERT INTO doctors (name, phone, email) VALUES (?, ?, ?)', [name, phone, email]);
        res.redirect('/doctors');
    } catch (error) {
        console.error('Error adding doctor:', error);
        res.status(500).send('Error adding doctor');
    }
});

// Route to get patients page
router.get('/patients', async (req, res) => {
    try {
        const patients = await query('SELECT * FROM patients ORDER BY name ASC');
        res.render('patients', { patients });
    } catch (error) {
        console.error('Error fetching patients:', error);
        res.status(500).send('Error fetching patients');
    }
});

// Route to delete a service
router.post('/services/delete/:id', async (req, res) => {
    try {
        await query('DELETE FROM services WHERE service_id = ?', [req.params.id]);
        res.redirect('/services');
    } catch (error) {
        console.error('Error deleting service:', error);
        res.status(500).send('Error deleting service');
    }
});

// Route to delete a doctor
router.post('/doctors/delete/:id', async (req, res) => {
    try {
        await query('DELETE FROM doctors WHERE doctor_id = ?', [req.params.id]);
        res.redirect('/doctors');
    } catch (error) {
        console.error('Error deleting doctor:', error);
        res.status(500).send('Error deleting doctor');
    }
});

// Route to delete a patient
router.post('/patients/delete/:id', async (req, res) => {
    try {
        await query('DELETE FROM patients WHERE patient_id = ?', [req.params.id]);
        res.redirect('/patients');
    } catch (error) {
        console.error('Error deleting patient:', error);
        res.status(500).send('Error deleting patient');
    }
});

module.exports = router;