/**
 * @file controlleur pour les requetes
 * @author JEAN ROGER NIGOUMI GUIALA
 * @version 1.0.0
 */

const db = require('../models');
const Request = db.t_request;
const User = db.t_user;
const log = require('debug')('inao:requests');

module.exports = {

    /**
     * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
     * @description crée la requete faite par l'utilisateur.
     * L'application est publique : l'activité est enregistrée sous l'utilisateur "public".
     * @param {*} req 
     * @param {*} res 
     */
    createRequest(req,res){
        log('createRequest id_aire=%s', req.params.id_aire);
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
