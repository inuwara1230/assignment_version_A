require('dotenv').config();

const express = require('express');
const mysql = require('mysql2');
const path = require('path');


const app = express();
const PORT = process.env.PORT || 5500;

app.use(express.urlencoded({ extended: true })); // Unpacks HTML form data
app.use(express.json());                         // Unpacks JSON data (THIS FIXES YOUR ERROR)
app.use(express.static(__dirname));



// 1. Create MySQL Database Connection
const db = mysql.createConnection({
    host: process.env.HOST,
    user: process.env.USER,
    password: process.env.PASSWORD,
    database: process.env.DATABASE
});

db.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Connected to MySQL Database!');
});

// 2. Handle the Login Request
app.post('/login', (req, res) => {
    const { username, password } = req.body;

    // 3. Query the database looking for an exact match of BOTH username and password
    // The ? marks are Prepared Statements, which still protect you from SQL Injection!
    const sql = 'SELECT * FROM users WHERE username = ? AND password = ?';
    
    db.query(sql, [username, password], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send("Database error");
        }

        // If results.length is greater than 0, a match was found
        if (results.length > 0) {
            const user = results[0];
            // Send a success message, or redirect to the inventory page
            
            res.redirect('/inventory.html');
        } else {
            // No match found
            res.status(401).send("<h2 style='color:red;'>Incorrect username or password</h2>");
        }
    });
});

app.get('/api/inventory', (req, res) => {
    db.query('SELECT * FROM inventory', (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

app.post('/api/inventory/update', (req, res) => {
    const newInventory = req.body.items; // This is the array sent from the frontend

    // Trick: We clear the table and reset the auto-increment IDs using TRUNCATE
    db.query('TRUNCATE TABLE inventory', (err) => {
        if (err) return res.status(500).send("Error clearing table");

        // If the array is empty (user deleted everything), just send success
        if (!newInventory || newInventory.length === 0) {
            return res.send("Database updated and cleared!");
        }

        // Format data for a bulk insert: [[val1, val2], [val1, val2]]
        const values = newInventory.map(item => [item.item_code, item.description, item.Qty, item.price]);

        // Bulk insert the new state
        const sql = 'INSERT INTO inventory (item_code, description, Qty, price) VALUES ?';
        db.query(sql, [values], (err) => {
            if (err) return res.status(500).send("Error inserting data");
            res.send("Database updated successfully!");
        });
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Open http://localhost:${PORT}/index.html in your browser`);
});