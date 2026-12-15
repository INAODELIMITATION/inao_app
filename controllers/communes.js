/**
 * @file Commune.js
 * @description controlleur des communes
 * @author JEAN ROGER NIGOUMI GUIALA
 * @description controlleur pour les aire géographique
 */

const db = require('../models');
const Commune = db.commune;
const Sequelize = db.Sequelize;
const Op = Sequelize.Op;
const log = require('debug')('inao:communes');

/**
 * Normalise une saisie utilisateur pour la recherche de commune :
 * minuscules, sans accent, et tout séparateur (espace, tiret,
 * apostrophe, ponctuation) remplacé par le joker SQL « % ».
 * Ainsi « montceau les mines » retrouve « Montceau-les-Mines ».
 * @param {string} input saisie utilisateur
 * @returns {string} motif ILIKE (sans les jokers d'extrémité)
 */
function normaliserRechercheCommune(input) {
    return String(input || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '%')
        .replace(/^%+|%+$/g, '');
}

module.exports = {
    fetchCommunes(req, res) {
        log('fetchCommunes %s', req.body.commune);
        /** motif de recherche insensible à la casse, aux accents
            et aux séparateurs : « montceau les mines » → %montceau%les%mines% */
        const motif = '%' + normaliserRechercheCommune(req.body.commune) + '%';
        return Commune
            .findAll({
                raw: true,
                where: Sequelize.where(
                    /* côté base : minuscules + suppression des accents
                       via translate() (fonction PostgreSQL native) */
                    Sequelize.fn('translate',
                        Sequelize.fn('lower', Sequelize.col('nom_officiel')),
                        'áàâäãåéèêëíìîïóòôöõúùûüçœæñ',
                        'aaaaaaeeeeiiiiooooouuuucoan'),
                    { [Op.iLike]: motif }
                ),
                limit: 15,
                attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('nom_officiel')), 'commune'],'code_insee'],
                order: [
                   
                    ['nom_officiel', 'ASC'],
                ]
            })
            .then(communes => {
                if (!communes) {
                    return res.status(404).send({
                        message: 'communes pas trouvé',
                    });
                }
                return res.status(200).send(JSON.stringify(communes));

            })
            .catch(error => res.status(400).send(error));
    },
    getCommune(req, res) {
        log('getCommune %s', req.params.insee);
        return Commune
            .findOne({
                raw: true,
                where: {
                    code_insee: req.params.insee,
                },
                attributes: ['nom_officiel', 'code_insee','geom'],
                
            })
            .then(commune => {
                if (!commune) {
                    return res.status(404).send({
                        message: 'pas trouvé',
                    });
                }
                return res.status(200).send(commune );
            })
            .catch(error => res.status(400).send(error));
    }
};
