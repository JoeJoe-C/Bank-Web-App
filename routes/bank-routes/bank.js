const express = require('express');
const accounts = require('../../models/accounts');
const users = require('../../models/user');
const joi = require('@hapi/joi');

//router routes
const profileRoutes = require('./bank-profiles');
const accountRoutes = require('./bank-accounts');
const transactionRoutes = require('./bank-transactions');

const router = express.Router();

// == middlewares == 
const ensureAuth = (req, res, next) => {
    if (req.isAuthenticated()) {
        if (req.user.isAdmin) {
            return res.redirect('/admin');
        } else {
            return next();
        }
    }
    else {
        return res.redirect('/login');
    }
}

router.use(ensureAuth);


// == routes ==

/**
 * GET: /dashboard/
 */
router.get('/', ensureAuth, (req, res) => {
    const id = req.user.id
    const props = {
        user: req.user,
        id: id,
    }
    res.render('authviews/dashboard', props)
}) 

router.use('/profile', profileRoutes);
router.use('/accounts', accountRoutes);
router.use('/transactions', transactionRoutes);

module.exports = router;