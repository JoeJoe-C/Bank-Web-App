const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    to: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        //can be nullable
    },
    from: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        //can be nullable
    },
    amount: {
        type: Number,
        required: true,
        default: 0
    },
    description: {
        type: String
    },
    createdAt: {type: Date, default: Date.now}
})

module.exports = mongoose.model('Transaction', transactionSchema);