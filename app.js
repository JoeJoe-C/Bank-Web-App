const express = require('express');
const connectDB = require('./config/db');
const session = require('express-session');
const authRoute = require('./routes/auth');
const indexRoute = require('./routes/index');
const bankRoute = require('./routes/bank-routes/bank');
const errorRoutes = require('./routes/errorRoutes/errors.js');
var passport = require('passport');
const app = express();

// == config files ==
require('./config/passport.js')

// == middleware ==
app.use(express.urlencoded({ extended: true })); //body parser
app.use(express.json());

//application setup
app.set('view engine', 'pug');
app.set('views/', './views');

//session setup
app.use(session({
    secret: 'SuperSecretKeySHHHH',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: false,
        // maxAge: 1000 * 60 * 60 * 24 //make it a day, might not be necessary
     }
}))

app.use(passport.initialize());
app.use(passport.session());

// == routes ==
app.use('/', indexRoute);
app.use('/', authRoute);
app.use('/dashboard', bankRoute);
app.use('/errors', errorRoutes);
app.use((req, res, next) => {
    //used for invalid routes
    res.render('errorviews/404');
})

// == start server ==
const PORT = 3000;
connectDB('local');
// connectDB('cloud');

app.listen(PORT, () => {
    console.log(`Running application on localhost:${PORT}`);
});