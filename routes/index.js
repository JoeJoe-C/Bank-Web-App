const express = require('express');

// == Business logic ==

const router = express.Router();
// == routing ===

/**
 * Get: /
 * 
 * Home page of the web application
 * 
 */
router.get('/', (req, res, next) => {
    if (!req.isAuthenticated()) { 
        return res.render('homeviews/home'); 
    } else {
        //user is logged in render the home page but add dashboard link and also logout to navbar
        
        const props = { 
            user: req.user
        }

        return res.render('homeviews/home', props);
    }
})


module.exports = router;