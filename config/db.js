const mongoose = require('mongoose');

// == local db ==
const localConnString = process.env.DB_LOCAL_CONNSTRING;

// == cloud atlas ==
const cloudConnString = process.env.DB_ATLAS_CONNSTRING;

const connectDB = (strategy) => {
    if (strategy === 'local') {
        mongoose.connect(localConnString)
            .then(() => console.log('Connected to Local MongoDB'))
            .catch( err => console.error('Could not connect to Local MongoDB', err))
    } else if (strategy === 'cloud') {
        mongoose.connect(cloudConnString)
            .then(() => console.log('Connected to Cloud Atlas MongoDB'))
            .catch( err => console.log('Could not connect to Cloud atlas MongoDB', err))
    }
}

module.exports = connectDB;
