const express = require('express');
const checkAccountOwnership = require('../../controllers/bank-controllers/auth-controller')
const controller = require('../../controllers/bank-controllers/transaction-controller').controller;
const joi = require('@hapi/joi');
const router = express.Router();

// == middlewares ==

const validateTransactionForm = (req, res, next) => {
    const schema = joi.object({
        srcId: joi.string().required().messages({
            'string.empty': 'From Account cannot be empty',
            'any.required': 'From Account is required'
        }),
        destId: joi.string().required().messages({
            'string.empty': 'To Account cannot be empty',
            'any.required': 'To Account is required'
        }),
        amount: joi.number().positive().min(0.01).required().messages({
            'number.positive': 'Amount must be a positive value',
            'number.min': 'Amount must be a minimum of 1 cent',
            'any.required': 'Amount is required'
        }),
        description: joi.string().allow('')
    })

    const result = schema.validate(req.body);

    if (result.error) {
        const error = result.error.details[0];
        req.session.error = { msg: error.message };
        return res.redirect('/dashboard/transactions/create')
    }
    else {
        //success 
        next()
    }
}

const validateQueries = (req, res, next) => {
    if (req.query && Object.keys(req.query).length > 0) {
        const schema = joi.object({
            description: joi.string().allow(''),
            account: joi.string().allow(''), 
            startDate: joi.date().allow(''),
            endDate: joi.date().allow(''), 
            amount: joi.number().allow(''), 
        })

        const result = schema.validate(req.query);

        if (result.error) {
            const error = result.error.details[0];
            req.session.error = { msg: error.message };
            return res.redirect('/dashboard/transactions');
        }
    }
    next(); //pass on to next controller
}

//logger
const transactionLogger = (req, res, next) => {
    console.log(`[Transaction Logger: ${req.method} ${req.originalUrl}]`);
    next();
}

router.use(transactionLogger);

router.get('/', validateQueries, controller.getTransactions, (req, res) => {
    const props = {
        user: req.user,
        transactions: req.transactions ? req.transactions : [],
        error: req.session.error ? req.session.error.msg : null,
        success: req.session.success ? req.session.success.msg : null
    }

    if (req.session.error) {
        req.session.error = null;
    }

    if (req.session.success) {
        req.session.success = null;
    }

    res.render('authviews/transactions', props);
})

router.get('/create', (req, res) => {
    const props = {
        error: req.session.error ? req.session.error.msg : null,
        success: req.session.success ? req.session.success.msg : null
    }

    if (req.session.error) {
        req.session.error = null;
    }

    if (req.session.success) {
        req.session.success = null;
    }

    res.render('authviews/accounts-transact', props);
});

/**
 * POST: /transaction/create
 */
router.post('/create', (req, res, next) => {
    req.params.id = req.body.srcId;
    next()
}, checkAccountOwnership, validateTransactionForm, controller.createTransfer, (req, res, next) => {
    //called after controller finishes transfer either success or failure
    res.redirect('/dashboard/transactions/create')
});


/**
 * GET: /transactions/:id
 * 
 * Gets all the transactions where the {id} is from or to an account
 */
router.get('/:id', checkAccountOwnership, controller.getAccountTransactions, (req, res) => {
    const props = {
        user: req.user,
        accountId: req.params.id ? req.params.id : null,
        transactions: req.transactions ? req.transactions : [],
        error: req.session.error ? req.session.error.msg : null,
        success: req.session.success ? req.session.success.msg : null,
    }

    if (req.session.error) {
        req.session.error = null;
    }

    if (req.session.success) {
        req.session.success = null;
    }
    
    res.render('authviews/account-transactions', props)
});

module.exports = router;