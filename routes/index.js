/**
 * @module route route de l'application
 * @file Fichier des routes de l'application
 * @copyright INAO 2018
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @version 1.0.0
 */

/**déclaration des varibales */
var express     = require('express');
var router      = express.Router();
const parcellesController = require('../controllers').parcelles; // controleur des parcelles
const communesController  = require('../controllers').communes; //controleur des communes
const lbl_AireController  = require('../controllers').lbl_Aires; //controleur des libelles aire
const zonesController     = require('../controllers').Zones; //controlleur pour les zones
const lienSiqoController  = require('../controllers').LienSiqos; // controleur pour le lien siqo
const requestController   = require('../controllers').Requests; //controleur pour les requetes des utilisaters

/**
 * Accès public : plus d'authentification, la page principale est servie directement.
 */
router.get('/', function (req, res) {
  res.render('index');
});

/**route pour la recherche (formulaire de recherche des appellations) */
router.route('/search')
  .post(lbl_AireController.findLibelle);

  /**healthcheck pour l'orchestration docker (probe / monitoring) */
router.get('/health', function (req, res) {
  res.status(200).send({ status: 'ok' });
});

/**route pour recupérer l'aire géo */
router.route('/zone/aire_geo/:id_aire')
  .get(zonesController.getAire);

/**recupère toute l'aire géo */
router.route('/aire_geo/:id_aire')
  .get(zonesController.findAireGeo);

/**récupère le périmètre API/ZPI (type_zone = 3), même modèle que l'aire géo */
router.route('/zone/aire_api/:id_aire')
  .get(zonesController.getAireAPI);

  /**recupère l'aire parcellaire */
router.route('/zone/aire_parcellaire/:id_aire')
  .get(zonesController.getParcellaire);


/**surface officielle de l'aire parcellaire, calcul PostGIS (EPSG:2154, mètres) */
router.route('/surface/:id_aire')
  .get(zonesController.getSurface);

/**extend de l'aire parcellaire */
router.get('/getExtendParcellaire/:id_aire', zonesController.getExtend);

/**recupere la liste des  communes recherchées */
router.route('/communes')
  .post(communesController.fetchCommunes);

/**recupère la commune qu'on veut afficher */
router.route('/communes/:insee')
  .get(communesController.getCommune);

/**liste des parcelles */
router.route('/parcelles')
  .post(parcellesController.fetchParcelles);

/**parcelle qu'on veut afficher */
router.route('/parcelles/:id')
  .get(parcellesController.getParcelle);

/**listes des appellations qui touchent des coordonnées  */
router.route('/listAppel/:x/:y')
  .get(zonesController.listAppellationOncoord);

/**outils d'interrogation au clic : aires du type choisi (type_zone=1 géographique, 2 parcellaire, 3 API/ZPI) touchant le point */
router.route('/listAires/:type_zone/:x/:y')
  .get(zonesController.listAiresOncoord);

/**lien vers les cahiers des charges */
router.route('/siqo/lien/:id_aire')
.get(lienSiqoController.getLien);

/**enregistre une ligne dans la table requete quand une appellation est cherchée (utilisateur public) */
router.route('/request/:id_aire')
.get(requestController.createRequest);

module.exports = router;
