/**
 * @file index.js index des controlleurs
 */
const parcelles     = require('./parcelles');
const communes      = require('./communes');
const lbl_Aires     = require('./libelleAire');
const Zones         = require('./zones');
const LienSiqos     = require('./lienSiqos');
const Requests      = require('./requests');
module.exports = {
    parcelles,
    communes,
    lbl_Aires,
    Zones,
    LienSiqos,
    Requests
};
