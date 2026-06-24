const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

//schema
const userSchema = new mongoose.Schema({
    customerId: { type: String, required: true, unique: true},
    password: { type: String, required: true },
    isAdmin: { type: Boolean, default: false, required: true }, //default is false
    fullName: { type: String, required: true},
    phoneNumber: { type: String, required: true },
    email: { type: String, required: true },
    status: {
        type: String, enum: ['Active', 'Inactive'], default: 'Active', required: true,
    }           
});

module.exports = mongoose.model("User", userSchema);