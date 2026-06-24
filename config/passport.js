const passport = require('passport');
const LocalStrategy = require('passport-local');
const verifyPassword = require('../controllers/auth').verifyPassword;
const hashPassword = require('../controllers/auth').hashPassword;
const Users = require('../models/user');

/**
 * This field is used by the forms of the login form. Their name will be a req.body
 */
const customFields = {
    usernameField: 'id',
    passwordField: 'password'
};

// verify function that is used to authenticate a user
const verifyCallback = (username, password, done) => { //username is actually the object id
    Users.findOne({customerId: username})
        .then((user) => {

            if (!user) { return done(null, false)}
            
            //user id is registered check password
            const isValid = verifyPassword(password, user.password);

            if (isValid) {
                //authenticated
                return done(null, user);
            } else {
                //valid user but not same password
                return done(null, false);
            }
        })
}

// strategy configuration
const strategy = new LocalStrategy(customFields, verifyCallback);

// serialize/deserialise

// serialise user to the session
passport.serializeUser((user, done) => {
    done(null, user.id);
})

//deserialises user from the session
passport.deserializeUser((id, done) => {
    Users.findById(id)
        .then((user) => {
            done(null, user);
        })
        .catch(err => done(null, false)) //user id is not found
})

passport.use(strategy);