/**
 * @file LienSiqo Controlleur pour le modele V_siqo_lien
 * @author Guiala Jean Roger
 * @version 1.0.0
 */

const db = require('../models');
const lienSiqo = db.v_siqo_lien;
const Sequelize = db.Sequelize;
const log = require('debug')('inao:siqo');

module.exports = {


getLien(req,res){
    return lienSiqo
    .findOne({
        where:{
            id_aire: parseInt(req.params.id_aire)
        }
    })
    .then(lien=>{
        if(!lien){
            return res.status(404).send('aucune appellation');
        }else{
            return res.status(200).send(lien);
        }
    }).catch(error=>res.status(400).send(error));
}

};