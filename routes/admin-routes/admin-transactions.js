const express = require('express');
const controller = require('../../controllers/bank-controllers/admin-controller').controller;
const joi = require('@hapi/joi');
const router = express.Router();

// == middlewares ==
const validateQueries = (req, res, next) => {
    const schema = joi.object({
        description: joi.string().allow(''), 
        from: joi.string().allow(''),
        to: joi.string().allow(''),
        createdAt: joi.date().allow(''), 
        amount: joi.number().allow('')
    })

    const result = schema.validate(req.query);
    
    if (result.error) {
        const error = result.error.details[0];
        req.session.error = { msg: error.message }
        return res.redirect('/admin/transactions');
    }
    next();
}

router.get('/', validateQueries, controller.getAllTransactions, (req, res) => {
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

    res.render('adminviews/transactions-view-admin', props)
})

module.exports = router;