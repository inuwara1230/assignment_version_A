require('dotenv').config();

const express = require('express');
const mysql = require('mysql2');
const path = require('path');


const app = express();
const PORT = process.env.PORT || 5500;

app.use(express.urlencoded({ extended: true })); 
app.use(express.json());                         
app.use(express.static(__dirname));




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


app.post('/login', (req, res) => {
    const { username, password } = req.body;

    
    
    const sql = 'SELECT * FROM users WHERE username = ? AND password = ?';
    
    db.query(sql, [username, password], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send("Database error");
        }

        
        if (results.length > 0) {
            const user = results[0];
           
            
            res.redirect('/inventory.html');
        } else {
            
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
    const newInventory = req.body.items; 

   
    db.query('TRUNCATE TABLE inventory', (err) => {
        if (err) return res.status(500).send("Error clearing table");

       
        if (!newInventory || newInventory.length === 0) {
            return res.send("Database updated and cleared!");
        }

        
        const values = newInventory.map(item => [item.item_code, item.description, item.Qty, item.price]);

        
        const sql = 'INSERT INTO inventory (item_code, description, Qty, price) VALUES ?';
        db.query(sql, [values], (err) => {
            if (err) return res.status(500).send("Error inserting data");
            res.send("Database updated successfully!");
        });
    });
});


app.listen(PORT, () => {
    console.log(`Server on http://localhost:${PORT}`);
    console.log(`Open http://localhost:${PORT}/index.html in browser`);
});