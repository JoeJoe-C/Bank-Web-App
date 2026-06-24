const mongoose = require('mongoose');
const Accounts = require('../../models/accounts');
const Transactions = require('../../models/transactions');

const getTransactions = async (req, res, next) => {
    let accIds = await Accounts.find({createdBy: req.user.id}, {_id: 1});
    let transactions = await searchTransactions(accIds, req.user.id, req.query);
    req.transactions = transactions;
    next();
}

const createTransfer = async (req, res, next) => {
    const session = await mongoose.startSession();
    try {
        session.startTransaction();

        //fetch src and destination accounts
        const srcAcc = await Accounts.findById(req.body.srcId);
        const destAcc = await Accounts.findById(req.body.destId);

        //prechecks

        //check if both accounts exist
        if (!srcAcc || !destAcc) {
            throw new Error('One of the accounts does not exist in the system');
        }

        //checks if same account
        if (srcAcc._id.equals(destAcc._id)) {
            throw new Error('Cannot perform a transaction on the same account');
        }
        
        //checks balances of src account
        if (srcAcc.balance < req.body.amount) {
            throw new Error('From Account has insufficient balance');
        }

        //check if accounts are active
        if (srcAcc.status === 'Inactive' || destAcc.status === 'Inactive') {
            throw new Error('From Account or To Account are Inactive');
        }

        // can transfer now
        srcAcc.balance -= parseFloat(req.body.amount);
        destAcc.balance += parseFloat(req.body.amount);
        
        // saves changes to the session
        await srcAcc.save({session});
        await destAcc.save({session});

        // create the record for the transactions
        const tranDoc = new Transactions({
            to: destAcc._id,
            from: srcAcc._id,
            amount: parseFloat(req.body.amount),
            description: req.body.description
        });

        //assign the transaction to a var since we need to update the references to the accounts
        const transactionId = tranDoc._id

        await tranDoc.save({session});

        //add transaction id to the accounts
        srcAcc.transactions.push(transactionId);
        destAcc.transactions.push(transactionId);

        //save session and commit the transaction to db
        await session.commitTransaction()
        session.endSession();
        req.session.success = { msg: 'Successfully transferred funds'};
    } catch (err) {
        await session.abortTransaction;
        req.session.error = { msg: err.message };
    } finally {
        next();
    }
}

const getAccountTransactions = async (req, res, next) => {
    let transactions = await Transactions.find({
        $or: [
            {to: req.params.id},
            {from: req.params.id}
        ]
    })
    req.transactions = transactions;
    next();
}

const searchTransactions = async (accountIds, userId, {description=null, account=null, startDate=null, endDate=null, amount=null}) => {
    let filter = {
        $or: [
            {to: {$in: accountIds}},
            {from: {$in: accountIds}}
        ] //on by default to default to getTransactions
    }

    if (description) {
        filter.description = {$regex: description, $options: 'i'} //ignore case when matching, m does multiline, can extend with x as well
    }

    if (account && mongoose.Types.ObjectId.isValid(account)) {
        let acc = await Accounts.findById(account, {createdBy: userId});
        //use the accountid
        if (acc) {
            //if the account was found 
            filter.$or = [
                {to: {$in: acc._id}},
                {from: {$in: acc._id}}
            ] // this replaces the default
        } 
    }

    if (startDate || endDate) {
        filter.createdAt = {}
        if (startDate) { 
            filter.createdAt.$gte = new Date(startDate)
        }
        if (endDate) {
            filter.createdAt.$lte = new Date(endDate)
        }
    }

    if (amount) {
        filter.amount = parseFloat(amount);
    }

    let transactions = await Transactions.find(filter); //it will only get transactions where all the conditions are satisfied (AND)
    return transactions;
}

module.exports.controller = { getTransactions, createTransfer, getAccountTransactions }