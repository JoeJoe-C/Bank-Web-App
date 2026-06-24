const express = require('express');
const controller = require('../../controllers/bank-controllers/admin-controller').controller
const router = express.Router();

// == middlewares 

router.get('/', controller.getAllUsers, (req, res) => {
    const props = {
        user: req.user,
        users: req.users ? req.users : [],
        error: req.session.error ? req.session.error.msg : null,
        success: req.session.success ? req.session.success.msg : null
    }

    if (req.session.error) {
        req.session.error = null
    }

    if (req.session.success) {
        req.session.success = null
    }

    res.render('adminviews/users-view-admin', props);
})

//activate user
router.post('/activate', controller.activateUser, (req, res) => {
    res.redirect('/admin/users');
})

//deactivate user
router.post('/deactivate', controller.deactivateUser, (req, res) => {
    res.redirect('/admin/users');
})

module.exports = router;