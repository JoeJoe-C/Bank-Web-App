const express = require('express');
const joi = require('@hapi/joi');
const controller = require('../../controllers/bank-controllers/profile-controller').controller;

const router = express.Router();

// == middlewares ==
const profileLogger = (req, res, next) => {
    console.log(`[Profile Logger: ${req.method} ${req.originalUrl}]`);
    next();
}

const validateUpdate = (req, res, next) => {
    const schema = joi.object({
            fullName: joi.string().min(9).required().messages({
                'string.empty': 'Full Name cannot be empty',
                'string.min': 'Full Name must be min 9 characters long (including spaces)'
                }), //simple
            phoneNumber: joi.string().min(10).regex(/^[0-9]{10}$/).required().messages({
                'string.pattern.base': 'Phone number must be consecutive digits that are 10 characters long'
            }), //simple phonenumber that validates a minimum of 10 characters all of which are numbers
            email: joi.string().email().required().messages({
                'any.only': 'Email must be in the format: foo@bar.extension'
            })
    });

    const result = schema.validate(req.body);

    if (result.error) {
        const error = result.error.details[0];
        req.session.profileError = { msg: error.message };
        res.redirect('/dashboard/profile');
    }
    next();
}

//use logger before every request
router.use(profileLogger); 

/**
 * GET: /profile
 */
router.get('/', (req, res) => {
    const props = {
        user: req.user,
        error: req.session.profileError ? req.session.profileError.msg : null,
        success: req.session.profileSuccess ? req.session.profileSuccess.msg : null 
    }

    if (req.session.profileError) {
        req.session.profileError = null;
    }

    if (req.session.profileSuccess) {
        req.session.profileSuccess = null;
    }

    res.render('authviews/profile-details', props);
})

/**
 * POST: /dashboard/profile
 * 
 * Updates profile
 */
router.post('/', validateUpdate, controller.updateProfile, (req, res) => {
    res.redirect('/dashboard/profile');
})

module.exports = router;