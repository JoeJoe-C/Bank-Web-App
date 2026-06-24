const express = require('express');
const checkAccountOwnership = require('../../controllers/bank-controllers/auth-controller');
const controller = require('../../controllers/bank-controllers/account-controller').controller;
const joi = require('@hapi/joi');
const Accounts = require('../../models/accounts');

const router = express.Router();

// == middlewares == 
// used to validating accounts/close form
const validateClosingForm = (req, res, next) => {
    const schema = joi.object().keys({
        id: joi.string().messages({
            'string.empty': 'Id cannot be empty'
        })
    })

    const result = schema.validate({id: req.params.id})
    
    if (result.error) {
        const error = result.error.details;
        req.session.accountError = { msg: error.message };
        return res.redirect('/dashboard/accounts/close');
    } else {
        next();
    }
}

// used to validating accounts/open form
const validateCreatingForm = (req, res, next) => {
    const schema = joi.object({
        accountType: joi.string().valid('Savings', 'Checking', 'Business').required().messages({
            'string.empty': 'Account Type cannot be empty',
        })
    })

    const result = schema.validate(req.body);

    if (result.error) {
        const error = result.error.details[0];
        req.session.accountError = { msg: error.message };
        return res.redirect('/dashboard/accounts/create');
    } else {
        next();
    }
}

const accountLogger = (req, res, next) => {
    console.log(`[Account Logger: ${req.method} ${req.originalUrl}]`); 
    next();
}

//use logger before every request
router.use(accountLogger);
/**
 * GET: /accounts
 */
router.get('/', controller.getAccounts, (req, res) => {
    const props = {
        user: req.user,
        error: req.session.accountError ? req.session.accountError.msg : null,
        success: req.session.accountSuccess ? req.session.accountSuccess.msg : null,
        accounts: req.accounts ? req.accounts : []
    }

    if (req.session.accountError) {
        req.session.accountError = null;
    }

    if (req.session.accountSuccess) {
        req.session.accountSuccess = null;
    }

    res.render('authviews/accounts-view', props);
})

/**
 * GET: /close
 */
router.get('/close', controller.getActiveAccounts, (req, res) => {
    const props = {
        user: req.user,
        accounts: req.accounts ? req.accounts : [],
        error: req.session.accountError ? req.session.accountError.msg : null,
        success: req.session.accountSuccess ? req.session.accountSuccess.msg : null
    }

    if (req.session.accountError) {
        req.session.accountError = null
    }

    if (req.session.accountSuccess) {
        req.session.accountSuccess = null
    }

    res.render('authviews/accounts-close', props)
})

/**
 * POST: /accounts/close/:id
 * 
 * Closes an account with an id
 */
router.post('/close/:id', validateClosingForm, checkAccountOwnership, controller.closeAccount, (req, res, next) => {
    res.redirect('/dashboard/accounts/close');
})


/**
 * GET: /create
 */
router.get('/create', (req, res) => {
    const props = {
        user: req.user,
        error: req.session.accountError ? req.session.accountError.msg : null,
        success: req.session.accountSuccess ? req.session.accountSuccess.msg : null,
    }

    if (req.session.accountSuccess) {
        req.session.accountSuccess = null
    }

    if (req.session.accountError) {
        req.session.accountError = null
    }

    res.render('authviews/accounts-open', props);
})

/**
 * POST: /create
 */
router.post('/create', validateCreatingForm, controller.createAccount, async (req, res) => {
    res.redirect('/dashboard/accounts/create');
})

module.exports = router;