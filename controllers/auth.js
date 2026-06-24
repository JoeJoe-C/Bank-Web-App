const bcrypt = require('bcryptjs');

const SALT = 10;

// uses bcrypt to verify password
const verifyPassword = (inputPassword, password) => {
    return bcrypt.compare(inputPassword, password);
};

const hashPassword = (inputPassword) => {
    return bcrypt.hash(inputPassword, SALT);
}

module.exports.verifyPassword = verifyPassword;
module.exports.hashPassword = hashPassword;