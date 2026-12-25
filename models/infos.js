const mongoose = require('mongoose');

const infosSchema = mongoose.Schema({

    id: { type: String, index: true }, // clé de toutes les recherches
    infos: [], 
});

const Info = mongoose.model('infos', infosSchema);

module.exports = Info;