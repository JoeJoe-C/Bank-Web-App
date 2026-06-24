const Accounts = require('../../models/accounts');

const getAccounts = async (req, res, next) => {
    let accounts = await Accounts.find({createdBy: req.user.id})
    if (accounts) {
        req.accounts = accounts;
    }
    next();
}

const getActiveAccounts = async (req, res, next) => {
    let accounts = await Accounts.find({createdBy: req.user.id, status: 'Active'})
    if (accounts) {
        req.accounts = accounts;
    }
    next();
}

const closeAccount = async (req, res, next) => {
    let account = await Accounts.findByIdAndUpdate(req.params.id, {status: 'Inactive'});
    if (account) {
        req.session.accountSuccess = { msg: 'Successfully closed the account'};
    }
    else {
        req.session.accountError = { msg: 'An error occurred while trying to close the account'};
    }
    next();
}

const createAccount = async (req, res, next) => {
    await Accounts.create({createdBy: req.user.id, accountType: req.body.accountType})
        .then((accDoc) => {
            req.session.accountSuccess = { msg: 'Opened a new account'};
        })
        .catch((err) => {
            req.session.accountError = { msg: 'An error occurred while Opening a new account'};
        })
        .finally(() => {
            next();
        })
}
module.exports.controller = { getAccounts, getActiveAccounts, closeAccount, createAccount }