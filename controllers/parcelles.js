/**
 * @file controlleur pour les parcelles
 * @author JEAN ROGER NIGOUMI GUIALA
 * @version 1.0.0
 */

const db = require('../models');
const Parcelle = db.parcelle;
const Sequelize = db.Sequelize;
const Op = Sequelize.Op;
const sequelize = db.sequelize;
const log = require('debug')('inao:parcelles');

function changeUndefined(variable) {
    if (!variable) {
        variable = '';
    }
    return variable;
}

module.exports = {
    getAll(req, res) {
        return Parcelle
            .findOne({ attributes: { exclude: ['geom'] } })
            .then(parcelles => res.status(200).send(parcelles))
            .catch(error => res.status(400).send(error));
    },

    /**
     * @method fetchParcelles
     * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
     * @description Fonction qui recupère une liste de parcelle, connaissant déja l'INSEE et en fonction de la section et du numéro de parcelle, vide ou rempli 
     * @param {*} req 
     * @param {*} res 
     */
    fetchParcelles(req, res) {
        return Parcelle
            .findAll({
                raw: true,
                where: {
                    [Op.and]: [
                        {
                            insee: req.body.insee,
                            section: { [Op.iLike]: '%' + changeUndefined(req.body.section) + '%' }
                        },
                        sequelize.where(sequelize.cast(sequelize.col('parcelle.numpar'), 'varchar'),
                            { [Op.iLike]: '%' + changeUndefined(req.body.numpar) + '%' }),
                    ],
                },
                attributes: { exclude: ['geom'] },
                limit: 50,
                order: [
                   
                    ['numpar', 'ASC'],
                ]
            })
            .then(parcelles => {
                if (!parcelles) {
                    return res.status(404).send({
                        message: 'pas trouvé',
                    });
                }
                return res.status(200).send((JSON.stringify(parcelles)));
            })
            .catch(error => res.status(400).send(error));
    },

    /**
     * @method getParcelle
     * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
     * @param {*} req 
     * @param {*} res 
     */
    getParcelle(req,res){
        return Parcelle
        .findOne({
            where:{
                id: req.params.id
            }
        })
        .then(parcelle =>{
            if(!parcelle){
                return res.status(404).send({
                    message: "pas trouvé"
                });
            }
            return res.status(200).send(parcelle);
        })
        .catch(error=> res.status(400).send(error));
    }

};
