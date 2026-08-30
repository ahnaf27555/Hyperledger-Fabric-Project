'use strict';

const { Contract } = require('fabric-contract-api');

class EmployeeIdentity extends Contract {

    // Initialize the ledger with sample employee identities
    async initLedger(ctx) {
        console.info('============= START : Initialize Ledger ===========');
        const employees = [
            {
                department: 'HR',
                role: 'Manager',
                employee_name: 'Alice Johnson',
                clearance_status: 'Active',
                docType: 'employee'
            },
            {
                department: 'IT',
                role: 'Developer',
                employee_name: 'Bob Smith',
                clearance_status: 'Active',
                docType: 'employee'
            },
            {
                department: 'Finance',
                role: 'System Admin',
                employee_name: 'Charlie Brown',
                clearance_status: 'Suspended',
                docType: 'employee'
            },
            {
                department: 'IT',
                role: 'System Admin',
                employee_name: 'Diana Prince',
                clearance_status: 'Active',
                docType: 'employee'
            },
            {
                department: 'HR',
                role: 'Developer',
                employee_name: 'Eve Martinez',
                clearance_status: 'Revoked',
                docType: 'employee'
            },
            {
                department: 'Finance',
                role: 'Manager',
                employee_name: 'Frank Wilson',
                clearance_status: 'Active',
                docType: 'employee'
            }
        ];

        for (let i = 0; i < employees.length; i++) {
            // Create IDs like EMP001, EMP002, etc.
            const empId = 'EMP' + String(i + 1).padStart(3, '0');
            await ctx.stub.putState(empId, Buffer.from(JSON.stringify(employees[i])));
            console.info('Added <--> ', empId, employees[i]);
        }
        console.info('============= END : Initialize Ledger ===========');
    }

    // Query a single employee by ID
    async queryEmployee(ctx, employeeNumber) {
        const employeeAsBytes = await ctx.stub.getState(employeeNumber);
        if (!employeeAsBytes || employeeAsBytes.length === 0) {
            throw new Error(`${employeeNumber} does not exist`);
        }
        console.log(employeeAsBytes.toString());
        return employeeAsBytes.toString();
    }

    // Create a new employee identity
    async createEmployee(ctx, employeeNumber, department, role, employeeName, clearanceStatus) {
        console.info('============= START : Create Employee ===========');

        const employee = {
            department,
            role,
            employee_name: employeeName,
            clearance_status: clearanceStatus,
            docType: 'employee'
        };

        await ctx.stub.putState(employeeNumber, Buffer.from(JSON.stringify(employee)));
        console.info('============= END : Create Employee ===========');
    }

    // Query all employees
    async queryAllEmployees(ctx) {
        const startKey = '';
        const endKey = '';
        const allResults = [];
        for await (const {key, value} of ctx.stub.getStateByRange(startKey, endKey)) {
            const strValue = Buffer.from(value).toString('utf8');
            let record;
            try {
                record = JSON.parse(strValue);
            } catch (err) {
                console.log(err);
                record = strValue;
            }
            allResults.push({ Key: key, Record: record });
        }
        console.info(allResults);
        return JSON.stringify(allResults);
    }

    // Update clearance status of an employee
    async changeClearanceStatus(ctx, employeeNumber, newStatus) {
        console.info('============= START : changeClearanceStatus ===========');

        const employeeAsBytes = await ctx.stub.getState(employeeNumber);
        if (!employeeAsBytes || employeeAsBytes.length === 0) {
            throw new Error(`${employeeNumber} does not exist`);
        }
        const employee = JSON.parse(employeeAsBytes.toString());
        employee.clearance_status = newStatus;

        await ctx.stub.putState(employeeNumber, Buffer.from(JSON.stringify(employee)));
        console.info('============= END : changeClearanceStatus ===========');
    }

    // CouchDB rich query: Search employees by department
    async queryEmployeesByDepartment(ctx, department) {
        const queryString = JSON.stringify({
            selector: {
                docType: 'employee',
                department: department
            }
        });
        const results = await this._queryWithQueryString(ctx, queryString);
        return results;
    }

    // CouchDB rich query: Search employees by clearance status
    async queryEmployeesByStatus(ctx, clearanceStatus) {
        const queryString = JSON.stringify({
            selector: {
                docType: 'employee',
                clearance_status: clearanceStatus
            }
        });
        const results = await this._queryWithQueryString(ctx, queryString);
        return results;
    }

    // Helper function to execute CouchDB rich queries
    async _queryWithQueryString(ctx, queryString) {
        const allResults = [];
        const iterator = await ctx.stub.getQueryResult(queryString);
        let result = await iterator.next();
        while (!result.done) {
            const strValue = Buffer.from(result.value.value).toString('utf8');
            let record;
            try {
                record = JSON.parse(strValue);
            } catch (err) {
                console.log(err);
                record = strValue;
            }
            allResults.push({ Key: result.value.key, Record: record });
            result = await iterator.next();
        }
        return JSON.stringify(allResults);
    }
}

module.exports = EmployeeIdentity;