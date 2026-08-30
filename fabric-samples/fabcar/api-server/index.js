/*
 * Module dependencies
 */
const express = require('express');
const cors = require('cors');
const query = require('./query');
const createEmployee = require('./createCar');
const changeClearance = require('./changeOwner');
const bodyParser = require('body-parser');

const app = express();

// To control CORS
app.use(cors());
app.options('*', cors());

// To parse encoded data
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// GET: Get all employees OR search/filter
app.get('/get-employee', function (req, res) {
    query.main(req.query)
        .then(result => {
            const parsedData = JSON.parse(result);
            let employeeList;

            // If searching for a single employee by ID
            if (req.query.key) {
                employeeList = [{
                    Key: req.query.key,
                    Record: { ...parsedData }
                }];
                res.send(employeeList);
                return;
            }

            // If filtered results (department or clearance status)
            if (req.query.department || req.query.clearanceStatus) {
                employeeList = parsedData;
                res.send(employeeList);
                return;
            }

            // Default: all employees
            employeeList = parsedData;
            res.send(employeeList);
        })
        .catch(err => {
            console.error({ err });
            res.send('FAILED TO GET DATA!');
        });
});

// POST: Create a new employee identity
app.post('/create', function (req, res) {
    createEmployee.main(req.body)
        .then(result => {
            res.send({ message: 'Employee created successfully' });
        })
        .catch(err => {
            console.error({ err });
            res.send('FAILED TO CREATE EMPLOYEE!');
        });
});

// POST: Update clearance status
app.post('/update', function (req, res) {
    changeClearance.main(req.body)
        .then(result => {
            res.send({ message: 'Clearance status updated successfully' });
        })
        .catch(err => {
            console.error({ err });
            res.send('FAILED TO UPDATE CLEARANCE STATUS!');
        });
});

app.listen(3000, () => console.log('Server is running at port 3000'));