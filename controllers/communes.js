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

module.exports = {
    fetchCommunes(req, res) {
        log('fetchCommunes %s', req.body.commune);
        return Commune
            .findAll({
                raw: true,
                where: {
                    nom_officiel: { [Op.iLike]: req.body.commune + '%' }
                },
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