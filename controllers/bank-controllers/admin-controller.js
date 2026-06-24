const mongoose = require('mongoose');
const Accounts = require('../../models/accounts');
const Transactions = require('../../models/transactions');
const Users = require('../../models/user');

const logger = (message) => {
    console.log(`[Admin Controller: ${message}]`);
}

/**
 * 
 * @param {String} userId 
 * 
 * Activates a user given a userId, this is compared from the document in the database 
 */
const activateUser = async (req, res, next) => {
    if (req.body.selectedIds && req.body.selectedIds.length > 1) {
        let userDocs = await Users.updateMany({_id: {$in: req.body.selectedIds }}, {status: 'Active'});

        if (userDocs) {
            req.session.success = { msg: 'Successfully activated users'}
        }
        else {
            req.session.error = { msg: 'Could not update the users status'};
        }
    }
    else {
        let userDoc = await Users.findByIdAndUpdate(req.user.id, {status: "Active"}, {after: true}) 
        if (userDoc) {
            logger('Successfully activated user')
            req.session.success = { msg: 'Successfully activated user'}
        } else {
            logger('Unsuccessful in activating user, it could be user does not exist or there was an issue in the request');
            req.session.error = { msg: 'Could not activate user, user could not exist or there was an issue in the request'};
        }
    }
    next();
}

/**
 * 
 * @param {String} userId 
 * 
 * Deactivates the user given a userId, this is compared from the document in the database
 */
const deactivateUser = async (req, res, next) => {
    logger(`Deactivating the user with id: ${req.user.id} from the system`);
    if (req.body.selectedIds) {
        let userDocs = await Users.updateMany({_id: {$in: req.body.selectedIds }}, {status: 'Inactive'});

        if (userDocs) {
            req.session.success = { msg: 'Successfully deactivated users'}
        }
        else {
            req.session.error = { msg: 'Could not deactivate the users'};
        }
    }
    else {
        req.session.error = { msg: 'Could not perform user deactivation with empty body'}
    }
    next();
}

/**
 * 
 * @returns An array of user documents or an empty array
 * 
 * Gets all the users from the database as an array of objects
 */
const getAllUsers = async (req, res, next) => {
    logger('Retrieving all users');
    let users = await Users.find({}); //gets all users
    req.users = users;
    next();
}

/**
 * 
 * @returns An array of account documents or an empty array
 * 
 * Gets all the accounts from the database as an array of objects
 */
const getAllAccounts = async (req, res, next) => {
    logger('Retrieving all accounts');
    let accounts = await Accounts.find({}); //gets all accounts
    req.accounts = accounts;
    next();
}

/**
 * 
 * @param {String} accountId 
 * 
 * deactivates an account with the given accountId
 */
const deactivateAccount = async (req, res, next) => {
    if (req.body.selectedIds) {
        let accounts = await Accounts.updateMany({_id: {$in: req.body.selectedIds}}, {status: 'Inactive'});
        if (accounts) {
            req.session.success = { msg: 'Successfully deactivates selected accounts'};
        }
        else {
            req.session.error = { msg: 'Could not deactivate the selected accounts, please check connection or body in request headers'};
        }
    } else {
        req.session.error = { msg: 'Could not deactivate accounts due to empty body'};
    }
    next();
}

/**
 * 
 * @param {String} accountId 
 * 
 * activates the account given an accountId
 */
const activateAccount = async (req, res, next) => {
    if (req.body.selectedIds) {
        let accounts = await Accounts.updateMany({_id: {$in: req.body.selectedIds}}, {status: 'Active'});
        if (accounts) {
            req.session.success = { msg: 'Successfully activates selected accounts'};
        }
        else {
            req.session.error = { msg: 'Could not activate the selected accounts, please check connections or body in request headers'};
        }
    }
    else {
        req.session.error = { msg: 'Could not activate accounts due to empty body'}
    }
    next();
}

/**
 * 
 * @returns An array of transaction documents or an empty array
 * 
 * gets an array of transactions
 */
const getAllTransactions = async (req, res, next) => {
    logger('Retrieving all transactions');
    let filters = {};

    //simple searching through filters
    if (req.query.description) {
        filters.description = {$regex: req.query.description, $options: 'i'};
    }

    if (req.query.to && mongoose.Types.ObjectId.isValid(req.query.to)) {
        filters.to = req.query.to;
    }

    if (req.query.from && mongoose.Types.ObjectId.isValid(req.query.from)) {
        filters.from = req.query.from;
    }

    if (req.query.amount) {
        filters.amount = req.query.amount;
    }

    if (req.query.createdAt) {
        //due to how date and time are compared it will take the time by default of the client computer
        //to get the specific date and ignoring time we will need to put a range
        const start = new Date(req.query.createdAt).setHours(0, 0, 0, 0); //we say its at the very start of the day
        const end = new Date(req.query.createdAt).setHours(24, 0, 0, 0); //we say its at the very end of the day
        filters.createdAt = { $gt: start, $lt: end}; //set the filter in between the range we set
    }
    let transactions = await Transactions.find(filters); //get all transactions
    req.transactions = transactions;
    next();
}

module.exports.controller = { getAllUsers, getAllAccounts, getAllTransactions, activateUser, deactivateUser, activateAccount, deactivateAccount }
