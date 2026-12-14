/**
 * @file controlleur pour les requetes
 * @author JEAN ROGER NIGOUMI GUIALA
 * @version 1.0.0
 */

const Request = require('../models').t_request;
const User = require('../models').t_user;
const Sequelize = require('sequelize');
const Op = Sequelize.Op;
var env = process.env.NODE_ENV || 'development';
var config = require(__dirname + '/../config/config.json')[env];
var sequelize = new Sequelize(config.database, config.username, config.password, config);

module.exports = {

    /**
     * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
     * @description crée la requete faite par l'utilisateur.
     * L'application est publique : l'activité est enregistrée sous l'utilisateur "public".
     * @param {*} req 
     * @param {*} res 
     */
    createRequest(req,res){
        console.log("debut fonction ajout requete");
        User
        .findOrCreate({ where: { login: 'public' }, defaults: { login: 'public', mdp: '' } })
        .then(([publicUser]) => {
            return Request
                .build({ id_aire: req.params.id_aire, date: new Date().toISOString().slice(0,10), id_user: publicUser.id })
                .save();
        })
        .then(request=>{
            if(!request){
                return res.status(400).send({message:"erreur"});
            }
            else{
                return res.status(200).send({message: "enregistré avec succees"});
            }
        }).catch(error=>res.status(400).send(error));
    },

};
