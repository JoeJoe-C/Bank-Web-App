const mongoose = require('mongoose');
const account = require('../../models/accounts');

const checkAccountOwnership = async (req, res, next) => {
    let accountId = req.params.id
    if (accountId && mongoose.Types.ObjectId.isValid(accountId)) {
        const acc = await account.findById(accountId);
        if (!acc) { return res.redirect('/errors/unauthorised')}

        if (acc.createdBy.equals(req.user.id)) {
            //account exists and user owns it
            return next(); //go next
        } else {
            return res.redirect('/errors/unauthorised');
        }
    } else {
        return res.redirect('/errors/unauthorised');
    }
    return res.redirect('/errors/unauthorised');
}

module.exports = checkAccountOwnership;