const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// MySQL Connection Configuration
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Kifayat@1', // <--- REPLACE WITH YOUR MYSQL PASSWORD
    database: 'seven_stars_travels_db'
});

db.connect((err) => {
    if (err) {
        console.error('====================================================');
        console.error('DATABASE CONNECTION ERROR:');
        console.error('Access Denied: Check your MySQL password in server.js on line 14.');
        console.error('Error Details:', err.message);
        console.error('====================================================');
        return;
    }
    console.log('Connected to Seven Star Travels Database successfully.');
});

// --- API ENDPOINTS ---

// 1. Search or Add Customer
app.post('/api/customers', (req, res) => {
    const { first_name, last_name, phone, email, passport_number } = req.body;
    
    db.query('SELECT * FROM customers WHERE phone = ?', [phone], (err, results) => {
        if (err) return res.status(500).json(err);
        if (results.length > 0) {
            return res.json({ message: 'Customer found', customer: results[0] });
        } else {
            const sql = 'INSERT INTO customers (first_name, last_name, phone, email, passport_number) VALUES (?, ?, ?, ?, ?)';
            db.query(sql, [first_name, last_name, phone, email, passport_number], (err, result) => {
                if (err) return res.status(500).json(err);
                res.json({ message: 'New customer registered', customer_id: result.insertId });
            });
        }
    });
});

// 2. Fetch Customer Transaction History
app.get('/api/customers/:id/history', (req, res) => {
    const customerId = req.params.id;
    const sql = `
        SELECT b.booking_id, s.service_type, b.amount_paid, b.booking_date
        FROM bookings b
        JOIN services s ON b.service_id = s.service_id
        WHERE b.customer_id = ?
        ORDER BY b.booking_date DESC
    `;
    db.query(sql, [customerId], (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// 3. Delete Customer Record
app.delete('/api/customers/:id', (req, res) => {
    const customerId = req.params.id;
    const sql = 'DELETE FROM customers WHERE customer_id = ?';
    
    db.query(sql, [customerId], (err, result) => {
        if (err) return res.status(500).json(err);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Customer not found.' });
        }
        res.json({ message: `Customer ID ${customerId} and all linked bookings/tasks deleted successfully.` });
    });
});

// 4. Record Booking / Sale
app.post('/api/bookings', (req, res) => {
    const { customer_id, service_id, amount_paid, booking_date } = req.body;
    const sql = 'INSERT INTO bookings (customer_id, service_id, amount_paid, booking_date) VALUES (?, ?, ?, ?)';
    db.query(sql, [customer_id, service_id, amount_paid, booking_date], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: 'Booking successfully logged into Seven Star Travels database!' });
    });
});

// 5. Log Pending Task (Passport/Visa Processing)
app.post('/api/queries', (req, res) => {
    const { customer_id, query_title } = req.body;
    const sql = 'INSERT INTO queries_and_tasks (customer_id, query_title, query_status) VALUES (?, ?, "Pending")';
    db.query(sql, [customer_id, query_title], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: 'Pending task registered successfully!' });
    });
});

// 6. Retrieve Active Pending Work
app.get('/api/queries/pending', (req, res) => {
    const sql = `
        SELECT q.query_id, CONCAT(c.first_name, ' ', c.last_name) AS customer_name, c.phone, q.query_title, q.created_date
        FROM queries_and_tasks q
        JOIN customers c ON q.customer_id = c.customer_id
        WHERE q.query_status = 'Pending'
        ORDER BY q.created_date ASC
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// 7. Settle Task
app.put('/api/queries/:id/settle', (req, res) => {
    const queryId = req.params.id;
    const sql = 'UPDATE queries_and_tasks SET query_status = "Settled" WHERE query_id = ?';
    db.query(sql, [queryId], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: 'Task marked as Settled!' });
    });
});

// 8. Monthly Sales Summary
app.get('/api/analytics/monthly', (req, res) => {
    const sql = `
        SELECT s.service_type, COUNT(b.booking_id) AS total_sold, SUM(b.amount_paid) AS total_revenue
        FROM bookings b
        JOIN services s ON b.service_id = s.service_id
        WHERE MONTH(b.booking_date) = MONTH(CURRENT_DATE()) AND YEAR(b.booking_date) = YEAR(CURRENT_DATE())
        GROUP BY s.service_type
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Seven Star Travels Server active on http://localhost:${PORT}`);
});