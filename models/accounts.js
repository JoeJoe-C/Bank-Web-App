const mongoose = require('mongoose');


const accountSchema = new mongoose.Schema({
    accountType: {type: String, enum: ['Savings', 'Checking', 'Business'], required: true},
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' , required: true},
    balance: { type: Number, default: 0, required: true },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    createdAt: { type: Date, default: Date.now },
    transactions: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Transaction'
    }]
});

module.exports = mongoose.model("Account", accountSchema);