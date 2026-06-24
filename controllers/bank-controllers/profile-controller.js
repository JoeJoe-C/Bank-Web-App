const Users = require('../../models/user');


const updateProfile = async (req, res, next) => {
    await Users.findByIdAndUpdate(req.user.id, req.body, {after: true})
        .then((user) => {
            //successfully updated
            req.session.profileSuccess = { msg: 'Successfully updated your profile' };
        })
        .catch((err) => {
            req.session.profileError = { msg: 'Something went wrong while updating your profile' };
        })
        .finally(() => {
            next()
        })
}

module.exports.controller = { updateProfile }