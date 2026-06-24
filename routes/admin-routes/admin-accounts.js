const express = require('express');
const controller = require('../../controllers/bank-controllers/admin-controller').controller;
const router = express.Router();

router.get('/', controller.getAllAccounts, (req, res) => {
    const props = {
        user: req.user,
        accounts: req.accounts ? req.accounts : [],
        error: req.session.error ? req.session.error.msg : null,
        success: req.session.success ? req.session.success.msg : null
    }

    if (req.session.error) {
        req.session.error = null
    }

    if (req.session.success) {
        req.session.success = null
    }

    res.render('adminviews/accounts-view-admin', props);
})

router.post('/activate', controller.activateAccount, (req, res) => {
    res.redirect('/admin/accounts')
})

router.post('/deactivate', controller.deactivateAccount, (req, res) => {
    res.redirect('/admin/accounts')
})
module.exports = router;