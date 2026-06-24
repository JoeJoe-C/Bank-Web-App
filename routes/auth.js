const express = require('express');
const joi = require('@hapi/joi');
var passport = require('passport');
const Users = require('../models/user');
const hash = require('../controllers/auth').hashPassword;

const adminRoutes = require('./admin-routes/admin');

var router = express.Router();

// == middleware ==
const redirectLogin = (req, res, next) => {
    //if a user is authenticated they will go through this middleware
    if (req.user.isAdmin) {
        res.redirect('/admin');
    } else {
        res.redirect('/dashboard');
    }
}
/**
 * GET: /login
 * 
 * renders HTML form for user to prompt id and password. When user submits the form,
 * request is sent to POST /login route
 */
router.get('/login', (req, res, next) => {
    if (req.isAuthenticated()) {
        res.redirect('/dashboard');
    } 
    else {
        const props = { err: null, registerSuccess: null }

        //checks if any error messages from POST: /login
        if (req.session.messages) { 
            props.err = req.session.messages
            req.session.messages = null;
        }
        //checks if there is a success from POST: /register
        if (req.session.registerSuccess) { 
            props.registerSuccess = req.session.registerSuccess.msg;
            req.session.registerSuccess = null;
        }
        res.render('authviews/login', { err: props.err, registerSuccess: props.registerSuccess });
    }
})

/**
 * POST: /login
 * 
 * id and password are submitted to this route via form.
 * password and id is authenticated via local strategy,
 * strategy parse the id and password.
 * 
 */
router.post('/login', passport.authenticate('local', {
        failureRedirect: '/login',
        failureMessage: "Incorrect Id or Password" //need to change to failureFlash and configure
    }), redirectLogin); 

/**
 * POST: /logout
 * 
 * lets the user logout, this requires to empty the session id back to null
 */
router.post('/logout', (req, res, next) => {
    req.logout((err) => {
        if (err) { return next(err)}
        res.redirect('/');
    });
});

/**
 * GET: /register
 * 
 * renders a registration form, user enters their intial profile details.
 * When user submits the form, a request will be sent to the POST /register route
 */
router.get('/register', (req, res, next) => {
    const prop = { 
        error: req.session.registerError ? req.session.registerError.msg : null,
        success: req.session.registerSuccess ? req.session.registerSuccess.msg : null
    }
    
    if (req.session.registerError) {
        req.session.registerError = null;
    }

    if (req.session.registerSuccess) {
        req.session.registerSuccess = null;
    }


    res.render('authviews/register', prop);
})

/**
 * POST: /register
 * 
 * creates a new user login details and profile.
 * The password is hashed using bcrypt and then inserted into the database
 */
router.post('/register', async (req, res, next) => {
    const schema = joi.object().keys({
        customerId: joi.string().max(100),
        password: joi.string().min(8).required(), //no password policy in place
        fullName: joi.string().min(9).required(), //simple
        phoneNumber: joi.string().min(10).regex(/^[0-9]{10}$/).required(), //simple phonenumber that validates a minimum of 10 characters all of which are numbers
        email: joi.string().email().required()
    });

    const result = schema.validate(req.body);

    if (result.error) {
        const error = result.error.details[0];
        req.session.registerError = { msg: error.message };
        res.redirect('/register');
        return;
    } else {
        //success add user to db
        const userExists = await Users.exists({customerId: req.body.customerId});
        if (!userExists) {
            hash(req.body.password)
                .then((hashed) => {
                    const newUser = new Users({
                        customerId: req.body.customerId,
                        password: hashed,
                        fullName: req.body.fullName,
                        phoneNumber: req.body.phoneNumber,
                        email: req.body.email
                    })
                    const id = newUser.customerId;
                    req.session.registerSuccess = { msg: `Created a user with customer id: ${id}` };
                    newUser.save();
                    res.redirect('/login');
                })
                .catch(err => console.log("Error while hashing password", err))
        } else {
            req.session.registerError = { msg: 'Cannot create the user because the customer id already exists'};
            res.redirect('/register');
        }
    }
})

router.use('/admin', adminRoutes);

module.exports = router;
