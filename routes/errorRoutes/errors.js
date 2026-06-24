const express = require('express');
const router = express.Router();

router.get('/notfound', (req, res) => {
    const props = {
        user: req.user? req.user : null,
        error: req.session?.error? req.session.error.msg : null,
    }
    res.render('errorviews/404');
})

router.get('/unauthorised', (req, res) => {
    const props = {
        user: req.user? req.user : null,
        error: req.session?.error? req.session.error.msg : null
    }
    res.render('errorviews/401');
})

router.get('/badrequest', (req, res) => {
    res.send('Bad Request');
})

module.exports = router;