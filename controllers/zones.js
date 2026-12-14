/**
 * @file zone.js
 * @author JEAN ROGER NIGOUMI GUIALA
 */

const db = require('../models');
const Zone = db.v_lst_zone;
const Sequelize = db.Sequelize;
const Op = Sequelize.Op;
const sequelize = db.sequelize;
const log = require('debug')('inao:zones');

module.exports = {

    findAireGeo(req,res){
        return Zone
        .findOne({
            where:{
                id_aire : req.params.id_aire,
                type_zone:1
            },
            attributes: { exclude: ['geom'] },
        })
        .then(aire_geo=>{
            if(!aire_geo){
                res.status(200).send(false);
            }else{
                return res.status(200).send(aire_geo);
            }
           
        })
        .catch(error => {
            log('error %o', error.message);
            res.status(400).send(error);
        });
    },
    
    /**
     * récuper l'extend d'une denomination/appellation
     * @param {*} req 
     * @param {*} res 
     */
    getAire(req, res) {
        log('getAire id_aire=%s', req.params.id_aire);
        return sequelize
            .query("SELECT v_lst_zone.id_aire, v_lst_zone.lbl_aire, ST_AsGeoJSON(v_lst_zone.geom) as geom from  metier_inao.v_lst_zone where id_aire = $id_aire AND type_zone=$type_zone LIMIT 1;",
                {
                    bind: { 
                        id_aire: req.params.id_aire,
                        type_zone:1
                    },
                    type: Sequelize.QueryTypes.SELECT
                })
            .then(aire_geo => {
                if (aire_geo.length == 0) {
                    return res.status(200).send(false);
                }else{
                  
                    return res.status(200).send(aire_geo);
                }
                

            })
            .catch(error => res.status(400).send(error));
    },

    /**
     * Perimetre API/ZPI : meme modele que l'aire geographique, type_zone = 3.
     * @param {*} req 
     * @param {*} res 
     */
    getAireAPI(req, res) {
        log('getAireAPI id_aire=%s', req.params.id_aire);
        return sequelize
            .query("SELECT v_lst_zone.id_aire, v_lst_zone.lbl_aire, ST_AsGeoJSON(v_lst_zone.geom) as geom from  metier_inao.v_lst_zone where id_aire = $id_aire AND type_zone=$type_zone LIMIT 1;",
                {
                    bind: {
                        id_aire: req.params.id_aire,
                        type_zone: 3
                    },
                    type: Sequelize.QueryTypes.SELECT
                })
            .then(aire_api => {
                if (aire_api.length == 0) {
                    return res.status(200).send(false);
                } else {
                    return res.status(200).send(aire_api);
                }
            })
            .catch(error => {
                log('getAireAPI error %o', error.message);
                res.status(400).send(error);
            });
    },

   
     /**
     * récuper l'extend d'une denomination/appellation
     * @param {*} req 
     * @param {*} res 
     */
    getExtend(req, res) {
        return sequelize
            .query("SELECT ST_XMIN(ST_EXTENT(ST_TRANSFORM(v_lst_zone.geom,3857))), ST_YMIN(ST_EXTENT(ST_TRANSFORM(v_lst_zone.geom,3857))), ST_XMAX(ST_EXTENT(ST_TRANSFORM(v_lst_zone.geom,3857))), ST_YMAX(ST_EXTENT(ST_TRANSFORM(v_lst_zone.geom,3857))) from  metier_inao.v_lst_zone where id_aire = $id_aire AND type_zone =$type_zone;",
                {
                    bind: {
                         id_aire: req.params.id_aire ,
                         type_zone: 2,
                        },
                    type: Sequelize.QueryTypes.SELECT
                })
            .then(extend => {
                if (!extend) {
                    return res.status(404).send({
                        message: 'Not found'
                    });
                }
                return res.status(200).send(extend);

            })
            .catch(error => res.status(400).send(error));
    },

    /**
     * surface officielle de l'aire parcellaire, calculée par PostGIS.
     * geom est stocké en EPSG:2154 (Lambert-93, unité = mètres) : ST_Area rend directement des m².
     */
    getSurface(req, res) {
        return sequelize
            .query("SELECT lbl_aire, ST_Area(geom) AS surface_m2 FROM metier_inao.v_lst_zone WHERE id_aire = $id_aire AND type_zone = $type_zone;",
                {
                    bind: {
                        id_aire: req.params.id_aire,
                        type_zone: 2
                    },
                    type: Sequelize.QueryTypes.SELECT
                })
            .then(result => {
                if (!result || result.length === 0) {
                    return res.status(404).send({ message: 'aire parcellaire non trouvée' });
                }
                return res.status(200).send(result[0]);
            })
            .catch(error => {
                log('getSurface error %o', error.message);
                res.status(400).send(error);
            });
    },

    /**
     * Outil d'interrogation au clic : liste les aires du type demandé
     * (type_zone = 1 : aire géographique, 2 : aire parcellaire,
     *  3 : périmètre API/ZPI) qui contiennent le point cliqué
     * (ST_INTERSECTS). Requête paramétrée.
     */
    listAiresOncoord(req,res){
        var type_zone = parseInt(req.params.type_zone, 10);
        if (type_zone !== 1 && type_zone !== 2 && type_zone !== 3) {
            return res.status(400).send({ message: 'type d\'aire invalide' });
        }
        return sequelize
        .query("SELECT DISTINCT vlst.lbl_aire,  vlst.id_aire"+
       " FROM metier_inao.v_lst_lbl_aire vlst"+
       " LEFT JOIN metier_inao.v_lst_zone vzone USING(id_aire)"+
        " WHERE ST_INTERSECTS(ST_TRANSFORM(ST_GEOMFROMTEXT($wkt,3857),2154),vzone.geom) AND type_zone = $type_zone;",{
            bind: {
                wkt: 'POINT(' + req.params.x + ' ' + req.params.y + ')',
                type_zone: type_zone
            },
             type: Sequelize.QueryTypes.SELECT
        })
        .then(list_appel=>{
            if(!list_appel){
                return res.status(404).send('aucune aire');
            }else{
                return res.status(200).send(list_appel);
            }
        }).catch(error => {
            log('listAiresOncoord error %o', error.message);
            res.status(400).send(error);
        });
    },

    getParcellaire(req,res){
        return Zone
        .findOne({
            where:{
                id_aire : req.params.id_aire,
                type_zone:2
            },
            attributes: { exclude: ['geom'] },
        })
        .then(aire_parcellaire=>{
            if(!aire_parcellaire){
                res.status(200).send(false);
            }else{
                return res.status(200).send(aire_parcellaire);
            }
           
        })
        .catch(error => res.status(400).send(error));
    },

    /**
     * Requête 100% paramétrée (bind) : plus de concaténation des coordonnées
     * dans le SQL, l'injection n'est plus possible. Les coordonnées sont
     * passées comme WKT unique, en paramètre.
     */
    listAppellationOncoord(req,res){
        return sequelize
        .query("SELECT DISTINCT vlst.lbl_aire,  vlst.id_aire"+
       " FROM metier_inao.v_lst_lbl_aire vlst"+
       " LEFT JOIN metier_inao.v_lst_zone vzone USING(id_aire)"+
        " WHERE ST_INTERSECTS(ST_TRANSFORM(ST_GEOMFROMTEXT($wkt,3857),2154),vzone.geom) AND type_zone = 2;",{
            bind: {
                wkt: 'POINT(' + req.params.x + ' ' + req.params.y + ')'
            },
             type: Sequelize.QueryTypes.SELECT
        })
        .then(list_appel=>{
            if(!list_appel){
                return res.status(404).send('aucune appellation');
            }else{
                return res.status(200).send(list_appel);
            }
        }).catch(error=>res.status(400).send(error));
    }

};
