const express = require('express');
const controller = require('../../controllers/bank-controllers/admin-controller').controller;
const router = express.Router();

// admin routes
const userAdminRoutes = require('./admin-users');
const accountAdminRoutes = require('./admin-accounts');
const transactionAdminRoutes = require('./admin-transactions');
//== middleware ==

//ensures that the user accessing it is an admin
const ensureAdminAuth = (req, res, next) => {
    if (req.isAuthenticated() && req.user.isAdmin) {
        next()
    } else {
        res.redirect('/login');
    }
}

//global use across all route endpoints
router.use(ensureAdminAuth);

router.get('/', (req, res) => {
    const props = {
        user: req.user
    }
    res.render('adminviews/dashboard-admin', props);
})

router.use('/users', userAdminRoutes);
router.use('/accounts', accountAdminRoutes);
router.use('/transactions', transactionAdminRoutes);
module.exports = router;