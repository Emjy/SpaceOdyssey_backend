// Importe (ou met à jour) le catalogue du système solaire dans la base.
// Usage : CONNECTION_STRING dans .env, SOLAR_API_KEY si l'API la demande, puis `npm run import:bodies`.
// Relançable sans risque : chaque corps est mis à jour selon son id, jamais dupliqué.
require('dotenv').config();

const mongoose = require('mongoose');
const Body = require('../models/bodies');

const SOURCE = 'https://api.le-systeme-solaire.net/rest/bodies';

async function main() {
    const { CONNECTION_STRING, SOLAR_API_KEY } = process.env;
    if (!CONNECTION_STRING) throw new Error('CONNECTION_STRING manquante');

    const headers = SOLAR_API_KEY ? { Authorization: `Bearer ${SOLAR_API_KEY}` } : {};
    const response = await fetch(SOURCE, { headers });
    if (!response.ok) throw new Error(`Source indisponible (${response.status})`);
    const { bodies } = await response.json();

    await mongoose.connect(CONNECTION_STRING, { connectTimeoutMS: 2000 });
    const { upsertedCount, modifiedCount } = await Body.bulkWrite(bodies.map((body) => ({
        updateOne: { filter: { id: body.id }, update: { $set: body }, upsert: true },
    })));
    console.log(`${bodies.length} corps lus, ${upsertedCount} ajoutés, ${modifiedCount} mis à jour`);
}

main()
    .catch((error) => { console.error(error.message); process.exitCode = 1; })
    .finally(() => mongoose.disconnect());
