/**
 * @file Plugin toutes les fonctions métier
 * @copyright INAO 2018
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @version 1.0.0
 * @module ModulePlugin 
 */

/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function initialisation
 * @description Fonction d'initialisation de notre carte lors du lancement de l'application.
 * Fond OSM à 50 % d'opacité ; toutes les couches IGN sont désactivées par défaut
 * (activables individuellement dans l'onglet "Fonds de carte").
 */
function initialisation() {

    createOSM("opensmap", "OpenstreetMap", true, 0.5);
    
 
    try {
        setIgnLayer('https://data.geopf.fr/wmts','GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2', 0.7, 'Plan IGN', false);
        /**
         * SCAN 25 (accès restreint) : les anciennes adresses wxs.ign.fr ne répondent
         * plus depuis la bascule Géoplateforme. Pour le réactiver : créer une clé
         * HASH sur cartes.gouv.fr (compte Géoplateforme INAO) puis utiliser
         * https://data.geopf.fr/private/wmts?...&apikey=[CLE_HASH]
         * Exemple (à décommenter avec votre clé) :
         * setIgnLayer('https://data.geopf.fr/private/wmts?apikey=[CLE_HASH]','GEOGRAPHICALGRIDSYSTEMS.MAPS.SCAN25TOUR', 0.7, 'Scan25 IGN', false);
         */
        setIgnLayer('https://data.geopf.fr/wmts','ORTHOIMAGERY.ORTHOPHOTOS', 0.7, 'Ortho', false);
        /**
         * CADASTRALPARCELS.PARCELLAIRE_GRAPHIQUE (raster) a été retirée du
         * catalogue Géoplateforme : le cadastre est couvert par le PCI Vecteur
         * (CADASTRALPARCELS.PARCELLAIRE_EXPRESS) ci-dessous.
         * setIgnLayer('https://data.geopf.fr/wmts','CADASTRALPARCELS.PARCELLAIRE_GRAPHIQUE', 0.4, 'Cadastre (parcellaire graphique)', false);
         */
        setIgnLayer('https://data.geopf.fr/wmts','CADASTRALPARCELS.PARCELLAIRE_EXPRESS', 0.7, 'PCI Vecteur', false);
        /* Limites administratives : plus distribuée en WMTS sur la Géoplateforme,
           on passe par le service WMS-Raster (ADMIN EXPRESS COG carto) */
        setIgnWmsLayer('https://data.geopf.fr/wms-r','ADMINEXPRESS-COG-CARTO-PE.2025', 0.7, 'Limites administratives', false);

    } catch (error) {
        console.log(error);
    }

    LoadLayers();

    //map.getView().fit(extent, map.getSize());


}


/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function createOSM
 * @description crée la couche OSM
 * @param {String} name nom de la couche
 * @param {String} libelle nom qui s'affiche a l'écran
 * @param {Boolean} visibility visibilité prend la valeur true ou false
 * @param {float} opacity opacité entre 0 et 1
 */
function createOSM(name, libelle, visibility, opacity) {

    /**
     * Source OSM officielle, conforme a la politique d'utilisation des tuiles OSMF :
     * https://operations.osmfoundation.org/policies/tiles/
     * - URL exacte : https://tile.openstreetmap.org/{z}/{x}/{y}.png
     * - attribution visible "© OpenStreetMap contributors"
     * - referer envoyé par le navigateur (helmet : strict-origin-when-cross-origin)
     * - cache navigateur respecté (pas de no-cache)
     */
    map.addLayer(new ol.layer.Tile({
        name: name,
        source: new ol.source.OSM({
            url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
            attributions: "© <a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noopener\">OpenStreetMap</a> contributors"
        }),
        opacity: opacity,
        visible: visibility
    }));
    appendIgnparams(name, libelle, visibility);

}



/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function fail en cas d'echec de chargement 
 */
function fail() {
    swal({
        title: "ERREUR!",
        text: "Service  indisponible!!! Veuillez contacter votre administrateur (BDDC)",
        type: "warning",
        showConfirmButton: false,
    });
}


/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function checkformat En fonction du format, initialise la carte IGN
 * @param {String} name nom de la couche 
 */
function checkformat(name) {
    let format;
    switch (name) {
        case "CADASTRALPARCELS.PARCELLAIRE_GRAPHIQUE": { format= "image/png"; break;}
        case "ORTHOIMAGERY.ORTHOPHOTOS": { format= "image/jpeg"; break;}
        case "GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2": { format= "image/png"; break;}
        case "CADASTRALPARCELS.PARCELLAIRE_EXPRESS": { format= "image/png"; break;}
        case "LIMITES.ADMINISTRATIVES": { format= "image/png"; break;}
        case "GEOGRAPHICALGRIDSYSTEMS.MAPS.SCAN25TOUR": { format= "image/jpeg"; break;}
        default: {  format= "image/jpeg"; }
    }
    return format;
}


/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function setIgnLayer Fonction qui initialise une couche de l'IGN
 * @param {string} name  nom de la couche
 * @param {Float} opacity Opacité, valeur entre 0 et 1
 * @param {string} libelle nom de la couche affiché à l'écran
 * @param {Boolean} visibility visibilité
 */
function setIgnLayer(url,name, opacity, libelle, visibility) {
    format = checkformat(name);
    map.addLayer(
        new ol.layer.Tile({
            name: name,
            source : new ol.source.WMTS({
                url: url,
                layer: name,
                matrixSet: 'PM',
                format: format,
                style: 'normal',
                tileGrid : new ol.tilegrid.WMTS({
                    origin: [-20037508,20037508],// topLeftCorner
                    resolutions: [ 
                        156543.03392804103,
                        78271.5169640205,
                        39135.75848201024,
                        19567.879241005125,
                        9783.939620502562,
                        4891.969810251281,
                        2445.9849051256406,
                        1222.9924525628203,
                        611.4962262814101,
                        305.74811314070485,
                        152.87405657035254,
                        76.43702828517625,
                        38.218514142588134,
                        19.109257071294063,
                        9.554628535647034,
                        4.777314267823517,
                        2.3886571339117584,
                        1.1943285669558792,
                        0.5971642834779396,
                        0.29858214173896974,
                        0.14929107086948493,
                        0.07464553543474241], // résolutions
                    matrixIds: ["0","1","2","3","4","5","6","7","8","9","10","11","12","13","14","15","16","17","18","19"]// ids des TileMatrix
                }),
            }),
            visible: visibility,
            opacity: opacity
        })

    );
    appendIgnparams(name, libelle, visibility);
}

/**
 * @function setIgnWmsLayer Initialise une couche IGN servie en WMS-Raster
 * (utilisé pour les couches qui ne sont plus diffusées en WMTS sur la
 * Géoplateforme, ex. Limites administratives / ADMIN EXPRESS).
 * @param {string} url    service WMS (ex. https://data.geopf.fr/wms-r)
 * @param {string} name   nom technique de la couche
 * @param {Float} opacity opacité, entre 0 et 1
 * @param {string} libelle nom affiché à l'écran
 * @param {Boolean} visibility visibilité initiale
 */
function setIgnWmsLayer(url, name, opacity, libelle, visibility) {
    map.addLayer(
        new ol.layer.Tile({
            name: name,
            source: new ol.source.TileWMS({
                url: url,
                params: {
                    'LAYERS': name,
                    'VERSION': '1.3.0',
                    'FORMAT': 'image/png'
                },
                crossOrigin: 'anonymous'
            }),
            visible: visibility,
            opacity: opacity
        })
    );
    appendIgnparams(name, libelle, visibility);
}

/**
 *  @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function changeOpacity
 * @description change l'opacité d'une couche
 * @param {String} name nom de la couche
 * @param {Float} opacity Opacité, valeur entre 0 et 1
 */
function changeOpacity(name, opacity) {
    let lay = getLayer(name);
    if (lay) {
        lay.setOpacity(opacity);
    }
}


/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function appendIgnparams
 * @description ajoute dans le volet de droite la visibilité
 * @param {String} name nom de la couche
 * @param {String} libelle nom de la couche qui s'affiche à l'écran
 * @param {Boolean} visibility visibilité de la couche prend les valeurs {true} ou false
 */
function appendIgnparams(name, libelle, visibility) {
    /**le nom réduit de la couche utilisé comme id du champ */
    let little = name.slice(-4);
    little.slice()
    let inp;
    if (visibility == true) {
        inp = ' <input type="checkbox" checked  name="collapsemenu" class="onoffswitch-checkbox" id="' + little + '">';
    } else {
        inp = ' <input type="checkbox"    name="collapsemenu" class="onoffswitch-checkbox" id="' + little + '">';
    }

    appendIgn(libelle, little, inp, name, visibility);

}






/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function LoadLayers
 * @description Charge la carte de base et affiche les couches en session si il y en a 
 */
function LoadLayers() {
    try {
        /**liste des couches chargées en local sur le navigateur */
        let layersData = JSON.parse(window.localStorage.getItem("layers"));
       
      
        
        if (!layersData) {
            layersData = [];
        } else {
            layersData.reverse();
            layersData.forEach((item, i) => {
                if (item.type == "appellation") {
                    /**si c'est une appellation, alors on appelle la fonction qui crée l'appellation */
                    LayerCreator(item);
                }
                if (item.type == "parcelle") {
                    /**si c'est une parcelle, alors on appelle la fonction qui crée la parcelle */
                    makeParcelle(item.id);
                }
                if (item.type == "commune") {
                    /**si c'est une commune, alors on appelle la fonction qui crée la commune */
                    makeCommune(item.id);
                }
            });
        }
        /** en cas d'erreur */
    } catch (error) {

    }



}




/**
 *  @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function successMessage
 * @description Fonction qui affiche un message une fois que la carte a chargé pour la premiere fois.
 * @param {libelle} string titre du message
 * @param {valeur} string contenu du message
 */
function successMessage(libelle, valeur) {
    setTimeout(function () {
        toastr.options = {
            closeButton: true,
            progressBar: true,
            showMethod: 'slideDown',
            timeOut: 2500
        };
        toastr.success(libelle, valeur);
    }, 1300);
}





/**
 *  @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function sidebarClicked
 * @description vérifie si on a cliqué ou pas sur la barre de menu
 *
 */
function sidebarClicked() {
    if (this.clicked == 0) {
        clickSidebar();
        this.clicked = 1;
    }
    if (this.clicked == 1) {
        clickSidebar();
        clickSidebar();
    }
}

/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function storageAdder
 * @description ajoute en cache une couche chargée
 * @param {JSON} data  couche a achouté
 */
function storageAdder(data) {
    try {
        /**liste des couches chargées en local sur le navigateur */
        let layersData = JSON.parse(window.localStorage.getItem("layers"));
        if (!layersData) {
            layersData = [];
        }
        layersData.push(data);
        window.localStorage.setItem("layers", JSON.stringify(layersData));

    } catch (error) {

    }


}

/**
 *  @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function storagedeleterAppel
 * @description supprime en cahce une appellation
 * @param {int} id_aire identifiant de la zone
 */
function storagedeleterAppel(id_aire) {
    /**liste des couches chargées en local sur le navigateur */
    let layersData = JSON.parse(window.localStorage.getItem("layers"));
    if (layersData) {
        let filtered = layersData.filter(layer => layer.id_aire != id_aire);
        window.localStorage.setItem("layers", JSON.stringify(filtered));
    }
}
/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function storagedeleterOther
 * @description supprime en cache une parcelle ou une commune
 * @param {int} id id dela commune ou la parcelle
 */
function storagedeleterOther(id) {
    let layersData = JSON.parse(window.localStorage.getItem("layers"));
    if (layersData) {
        let filtered = layersData.filter(layer => layer.id != id);
        window.localStorage.setItem("layers", JSON.stringify(filtered));
    }
}

/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function LayerCreator
 * @description crée une couche d'appellation (aire géo, API/ZPI et/ou aire parcellaire)
 * sans recentrer la vue : le zoom courant est conservé
 * @param {Array} data id nom et type de la couche
 */
function LayerCreator(data) {
    let color = RandomcolorHexRgba();
    createAppelationRow(data, color.hex1);
    aire_geoCreator(data.id_aire, color.hex1);
    aire_apiCreator(data.id_aire, color.hex1);
    aire_parcellaireCreator(data.id_aire, color);
    successMessage("ajout termnié avec succès", "ajout de la couche " + data.lbl_aire);
}



/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function aire_geoCreator
 * @description crée une aire géographique
 * @param {int} id_aire id de la zone 
 * @param {String} color couleur en hexadécimal
 */
function aire_geoCreator(id_aire, color) {
    getAire_geo(id_aire, aire_geo => {
        if (aire_geo == false) {
            $("#options" + id_aire).prepend(
                '' + rowInexistant("Aire géo")
            );
            ordonnerChipsAppellation(id_aire);
        } else {
            /**création de l'aire géographique */
            makeLayerTypeByCoord(aire_geo[0].geom, color, "geo", aire_geo[0].id_aire);
            /**Paramétres couleur et visibilité */
            airegeoParams(id_aire, color);
           

        }
    });
}

/**
 * @function aire_apiCreator
 * @description crée une aire API/ZPI (type_zone = 3)
 * même modèle que l'aire géographique, rendu en pointillé
 * @param {int} id_aire id de la zone
 * @param {String} color couleur en hexadécimal
 */
function aire_apiCreator(id_aire, color) {
    getAire_api(id_aire, aire_api => {
        if (aire_api == false) {
            $("#options" + id_aire).append(
                '' + rowInexistant("API/ZPI")
            );
            ordonnerChipsAppellation(id_aire);
        } else {
            /**création de l'aire API/ZPI (style pointillé) */
            makeLayerTypeByCoordDashed(aire_api[0].geom, color, "api", aire_api[0].id_aire);
            /**Paramétres couleur et visibilité */
            aireAPIParams(id_aire, color);
        }
    });
}

/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function tileLayerCreator
 * @description crée une couche de vectorTile (sans recentrage automatique)
 * @param {*} data parametre de la couche 
 * @param {*} color couleur
 */
function tileLayerCreator(data, color) {
    let name = "airePar" + data.id_aire;
    try {
        map.addLayer(new ol.layer.VectorTile({
            opacity: 0.8,
            source: sourceL,
            name: name, // nom dela couche
            style: (feature => {
                if (feature.get("id_aire") === data.id_aire) {
                    return styleColorFill(color.rgba);
                } else {
                    return new ol.style.Style({});
                }
            }),
        }));
    } catch (e) {
        swal({
            title: "ERREUR lors du chargement de la couche : " + data.lbl_aire + " " + e,
            text: "Transmettre l'erreur ci-dessus à votre administrateur ou éssayez de réactualiser la page.",
            type: "warning",
            showConfirmButton: true,
        });
    }
}

/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function aire_parcellaireCreator
 * @description crée une aire parcellaire
 * @param {int} id_aire id de la zone
 * @param {String} color couleur
 */
function aire_parcellaireCreator(id_aire, color) {
    getAireParcellaire(id_aire, aire => {
        if (aire == false) {
            $("#options" + id_aire).append(
                '' + rowInexistant("Parcellaire")
            );
            ordonnerChipsAppellation(id_aire);
        } else {
            tileLayerCreator(aire, color);

            aireParcParams(aire, color);
        }
    });
}
/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function getAireParcellaire
 * @description recupere une aire parcellaire si elle existe
 * @param {int} id_aire id de la zone
 * @param {callback} callback callback pour exécuter une fonction par la suite lors de l'appel
 */
function getAireParcellaire(id_aire, callback) {
    $.ajax({
        url: "/zone/aire_parcellaire/" + id_aire,
        type: 'GET',
        dataType: "json",
        success: function (data) {
            callback(data);
        }
    });
}

/**
 *  @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function addRequest
 * @description ajoute dans la table request la requete de l'utilisateur
 * @param {int} id_aire id de la zone
 */
function addRequest(id_aire) {
   
    $.ajax({
        url: "/request/" + id_aire,
        type: 'GET',
        dataType: "json",
        success: function (data) {
          //ajout requete
        }
    });
}

/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function getextent
 * @description recupére l'extend d'une aire parcellaire
 * @param {int} id_aire id de la zone qui est recherché
 * 
 */
function getextent(id_aire) {
    $.ajax({
        url: "/getExtendParcellaire/" + id_aire,
        type: 'GET',
        dataType: "json",
        success: function (data) {

            var ex = [data[0].st_xmin, data[0].st_ymin, data[0].st_xmax, data[0].st_ymax];

            map.getView().fit(ex, map.getSize());
        }
    });

}

/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function getAire_geo
 * @description recupere l'aire géo si elle existe
 * @param {int} id_aire id de la zone
 * @param {callback} callback callback pour exécuter une opération lors de l'appel de la fonction par la suite lors de l'appel de la fonction
 */
function getAire_geo(id_aire, callback) {
    $.ajax({
        url: "/zone/aire_geo/" + id_aire,
        type: 'GET',
        dataType: "json",
        success: function (data) {
            callback(data);

        }
    });
}

/**
 * @function getAire_api
 * @description recupere l'aire API/ZPI (type_zone = 3) si elle existe
 * @param {int} id_aire id de la zone
 * @param {callback} callback callback pour exécuter une opération à la suite de l'appel
 */
function getAire_api(id_aire, callback) {
    $.ajax({
        url: "/zone/aire_api/" + id_aire,
        type: 'GET',
        dataType: "json",
        success: function (data) {
            callback(data);

        }
    });
}

/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function airegeoExist
 * @description vérifie si l'aire géographique existe
 * @param {int} id_aire id de la zone
 * @param {callback} callback callback pour exécuter une opération lors de l'appel de la fonction par la suite lors de l'appel de la fonction
 */
function airegeoExist(id_aire, callback) {
    $.ajax({
        url: "/aire_geo/" + id_aire,
        type: 'GET',
        dataType: "json",
        success: function (data) {
            callback(data);

        }
    });
}



/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function getLayer
 * @description Retourne la couche vectorielle en fonction de son nom
 * @param {String} name nom de la couche
 */
function getLayer(name) {
    let couche;
    map.getLayers().forEach(layer => {

        if (layer.get('name') != undefined && layer.get('name') == name) {
            couche = layer;
        }

    });
    return couche;
}

/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @description retire une couche une fois qu'on a son nom
 * @function layerRemover
 * @param {String} nom nom de la couche
 */
function layerRemover(nom) {
    try {
        /**récupération de la couche à partir de son nom */
        let layer = getLayer(nom);
        if (layer != undefined) {
            map.removeLayer(layer);
        }
        map.updateSize();

    } catch (error) {
        console.log(error);
    }
}

/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function tileLayerColorChanger
 * @description change la couleur d'une couche (MVT)
 * @param {number} id_aire id aire
 * @param {string} name libelle 
 * @param {string} color couleur que prendra la couche
 */
function tileLayerColorChanger(id_aire, name, color) {
    let layer = getLayer(name);
    if (layer != undefined) {
        let style = styleColorFill(color);
        layer.setStyle((feature => {
            if (feature.get("id_aire") === id_aire) {
                return style;
            } else {
                return new ol.style.Style({});
            }
        }));
        map.updateSize();
    }
}
/**
 * @description Change la couleur de l'aire géographique
 *  @author Jean Roger NIGOUMI Guiala
 * @function changeAireColor
 * @param {string} layerName nom de la couche
 * @param {string} code couleur en hexadécimal
 */
function changeAireColor(layerName, code) {

    let layer = getLayer(layerName);

    if (layer != undefined) {

        let style = styleColorStroke(code);
        layer.setStyle((feature => {
            return style;
        }));
        map.updateSize();
    } else {

    }
}

/**
 * @description Change la couleur d'une aire en pointillé (API/ZPI),
 * en conservant le style pointillé
 * @function changeAireColorDashed
 * @param {string} layerName nom de la couche
 * @param {string} code couleur en hexadécimal
 */
function changeAireColorDashed(layerName, code) {

    let layer = getLayer(layerName);

    if (layer != undefined) {

        let style = styleColorStrokeDash(code);
        layer.setStyle((feature => {
            return style;
        }));
        map.updateSize();
    } else {

    }
}

/**
 * @function changeAppellationColor
 * @description change la couleur de TOUTES les aires d'une appellation
 * (aire parcellaire, aire géographique et API/ZPI) : le bouton couleur est commun au groupe
 * @param {number} id_aire id de la zone
 * @param {string} hex couleur en hexadécimal (aires géo et API/ZPI)
 * @param {string} rgba couleur en rgba (aire parcellaire)
 */
function changeAppellationColor(id_aire, hex, rgba) {
    changeAireColor("geo" + id_aire, hex);
    changeAireColorDashed("api" + id_aire, hex);
    tileLayerColorChanger(id_aire, "airePar" + id_aire, rgba);
}

/**
 * @function zoomAppellationGroup
 * @description zoome sur l'étendue de l'aire géographique de l'appellation uniquement
 * @param {number} id_aire id de la zone
 */
function zoomAppellationGroup(id_aire) {
    let layer = getLayer("geo" + id_aire);
    if (layer != undefined) {
        let extent = layer.getSource().getExtent();
        if (extent && !ol.extent.isEmpty(extent)) {
            map.getView().fit(extent, map.getSize());
            map.updateSize();
        }
    }
}


/**
 *  @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function makeLayerTypeByCoord crée une couche à partir de données GEOJSON
 * sans recentrer la vue : le zoom courant est conservé
 * @param {GeoJSON} coord coordonnée de la couche
 * @param {string} couleur couleur que prendra la couche
 * @param {string} type type de couche
 * @param {int} id id de la couche
 */
function makeLayerTypeByCoord(coord, couleur, type, id) {
    /**création du nom de la couche en concaténant le type et l'id */
    let name = String(type + '' + id);
    try {
        map.addLayer(new ol.layer.Vector({
            projection: "EPSG:3857",
            name: name,
            source: new ol.source.Vector({
                projection: "EPSG:3857",
                features: (new ol.format.GeoJSON({
                    defaultDataProjection:'EPSG:2154'
                })).readFeatures(coord,{
                    dataProjection:'EPSG:2154',
                    featureProjection: 'EPSG:3857'
                })
            }),
            style: styleColorStroke(couleur),
        }));
    } catch (e) {
        console.log("erreur " + e);
    }
}


/**
 * @function makeLayerTypeByCoordDashed crée une couche à partir de données GEOJSON,
 * avec un rendu en pointillé (utilisé pour les aires API/ZPI),
 * sans recentrer la vue : le zoom courant est conservé
 * @param {GeoJSON} coord coordonnée de la couche
 * @param {string} couleur couleur que prendra la couche
 * @param {string} type type de couche
 * @param {int} id id de la couche
 */
function makeLayerTypeByCoordDashed(coord, couleur, type, id) {
    /**création du nom de la couche en concaténant le type et l'id */
    let name = String(type + '' + id);
    try {
        map.addLayer(new ol.layer.Vector({
            projection: "EPSG:3857",
            name: name,
            source: new ol.source.Vector({
                projection: "EPSG:3857",
                features: (new ol.format.GeoJSON({
                    defaultDataProjection:'EPSG:2154'
                })).readFeatures(coord,{
                    dataProjection:'EPSG:2154',
                    featureProjection: 'EPSG:3857'
                })
            }),
            style: styleColorStrokeDash(couleur),
        }));
    } catch (e) {
        console.log("erreur " + e);
    }
}


/**
 * @function deleteAire
 * @description supprime une aire geographique, une aire API/ZPI ou une aire parcellaire en fonction du type
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @param  {number} id_aire id de la zone
 * @param  {string} type type de couche
 */
function deleteAire(id_aire, type) {
    if (type == "geo") {
        getAire_geo(id_aire, aire_geo => {
            if (aire_geo != false) {
                let nom = "geo" + id_aire;
                layerRemover(nom);
            }
        });
    }
    if (type == "api") {
        getAire_api(id_aire, aire_api => {
            if (aire_api != false) {
                let nom = "api" + id_aire;
                layerRemover(nom);
            }
        });
    }
    if (type == "par") {
        getAireParcellaire(id_aire, aire => {
            if (aire != false) {
                let nom = "airePar" + id_aire;
                layerRemover(nom);
            }
        });
    }
}


/** 
 * 
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function fetchCommune recupère la parcelle
 * @param {string} insee insee de la commune
 * @param {callback} callback  callback pour éxécuter des actions lors de l'appel de la fonction
 **/
function fetchCommune(insee, callback) {
    $.ajax({
        url: "/communes/" + insee,
        type: 'GET',
        dataType: "json",
        success: commune => {
            callback(commune);

        }
    });
}




/** 
 * @function fetchParcelle recupère la parcelle
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @param {int} id id de la parcelle
 * @param {callback} callback callback pour éxécuter des actions lors de l'appel de la fonction
 **/
function fetchParcelle(id, callback) {
    $.ajax({
        url: "/parcelles/" + id,
        type: 'GET',
        dataType: "json",
        success: parcelle => {
            callback(parcelle);

        }
    });
}



/** @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function retourne la liste des parcelles en fonction de la recherche
 **/
function AjaxParcelle() {
    $.ajax({
        url: "/parcelles",
        data: {
            'insee': $("#sectionID").val(),
            'section': $("#Parsection").val(),
            'numpar': $("#numpar").val()
        },
        dataType: "json",
        type: "POST",
        success: function (data) {
            resetParcelleSearch();
            data.forEach((parcelle) => {

                appendParcelle(parcelle);
            });

        }

    });
}

/**
 *  @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function makeCommune fonction qui crée une commune a partir de son insee
 * @param {string} insee insee de la commune
 */
function makeCommune(insee) {
    /**on récupére la commune et callback pour appeller la fonction qui crée la commune */
    fetchCommune(insee, commune => {
        makeLayerTypeByCoord(commune.geom, "#f8ac59", "com", commune.code_insee);
        /**on crée la ligne pour la commune */
        SearchRow(commune, "commune");
    });
}

/**
 *  @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function loadCommune charge la commune
 * @param {string} insee insee de la commune
 */
function loadCommune(insee) {
    makeCommune(insee);
    let data = {
        id: insee,
        type: "commune"
    };
    storageAdder(data);
}

/**
 *  @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function zoomExtentVectorLayer zoom sur l'etendu du couche vectorielle
 * @param {String} name nom de la couche
 */
function zoomExtentVectorLayer(name) {
    try {
        let couche = getLayer(name);
        if (couche) {
            let extent = couche.getSource().getExtent();
            map.getView().fit(extent, map.getSize());
            map.updateSize();
        }
    } catch (error) {
        console.log(error);
    }

}

/**
 *  @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function makeParcelle crée une parcelle
 * @param {integer} id id de la parcelle
 */
function makeParcelle(id) {
    fetchParcelle(id, parcelle => {
        makeLayerTypeByCoord(parcelle.geom, "#f8ac59", "par", parcelle.id);
        SearchRow(parcelle, "parcelle");

    });
}

/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function loadParcelle charge la parcelle
 * @param {number} id id de la parcele
 */
function loadParcelle(id) {
    makeParcelle(id);
    let data = {
        id: id,
        type: "parcelle"
    };
    storageAdder(data);
    map.updateSize();

}




/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function changeIndexLayer change la position d'une couche en fonction du nom de la couche et la position
 * @param {String} nom nom de la couche
 * @param {number} position position à prendre par la couche
 */
function changeIndexLayer(nom, position) {
    try {
        let couche = getLayer(nom);
        couche.setZIndex(position);
    } catch (error) {
        console.log(error);
    }
}

/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function changeIndexCommune change la position d'une couche commune
 * @param {Object} layersData couches en cache
 * @param {Object} element element qui change de position
 */
function changeIndexCommune(layersData, element) {
    let commune = layersData.filter(layer => layer.type == "commune");

    if (commune.length > 0) {
        commune.forEach(communes => {
            if (communes.id == parseInt(element.id)) {
                changeIndexLayer("com" + communes.id, element.position);
            }


        });
    }
}

/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function changeIndexParcelle change la position d'une couche parcelle
 * @param {JSON} layersData couches en cache
 * @param {JSON} element element qui change de position
 */
function changeIndexParcelle(layersData, element) {
    let parce = layersData.filter(layer => layer.type == "parcelle");
    if (parce.length > 0) {
        parce.forEach(parces => {
            if (parces.id == parseInt(element.id)) {
                changeIndexLayer("par" + parces.id, element.position);
            }
        });
    }
}

/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function changeIndexParcellaire change la position d'une couche d'aire parcellaire
 * @param {JSON} element element qui change de position
 */
function changeIndexParcellaire(element) {
    getAireParcellaire(element.id_aire, aire => {
        if (aire == false) {
        } else {
            changeIndexLayer("airePar" + aire.id_aire, element.position);
        }
    });
}

/**
 *  @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function changeIndexAireGeo change la position d'une couche d'aire geographique
 * @param {JSON} element  element qui change de position
 */
function changeIndexAireGeo(element) {
    airegeoExist(parseInt(element.id_aire), aire => {
        if (aire == false) {
        } else {
            changeIndexLayer("geo" + element.id_aire, element.position);
        }
    });
}
/**
 *  @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 *@function changePositions change les positions de la liste des couches
 * @param {JSON} tableau  Tableau contenant les élements qui change de position ainsi que leur position
 */
function changePositions(tableau) {
    tableau.forEach(element => {
        if (element.type == "appellation") {
            changeIndexParcellaire(element);
            changeIndexAireGeo(element);

        } else {
            let layersData = JSON.parse(window.localStorage.getItem("layers"));
            changeIndexParcelle(layersData, element);

            changeIndexCommune(layersData, element);
        }

    });
}
/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function makeID constitue un tableau des elements et positions en fonctions des id des couches
 * @param {Array} tableauID 
 */
function makeID(tableauID) {
    let tab = [];
    tableauID.forEach(element => {
        tab.push(element);
    });
    tab = tab.reverse();
    let tablePositions = makepositionTable(tab);
    return tablePositions;
}

/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function makepositionTable
 * @description crée le tableau des positions
 * @param {Array} tab tableau de couche en session
 */
function makepositionTable(tab) {
    let data = [];
    tab.forEach((element, i) => {
        if (element.startsWith("couche")) {
            data.push({
                id_aire: element.substring(6),
                type: "appellation",
                position: i
            });
        }
        if (element.startsWith("autrecouche")) {
            data.push({
                id: element.substring(11),
                type: "autre",
                position: i
            });
        }

    });
    return data;
}


/**
 * @function makeAppelList
 * @description après un clic sur la carte : propose à l'utilisateur
 * d'interroger les aires parcellaires, les aires géographiques ou API/ZPI.
 * @param {Array} coordinate coordonnée de l'endroit cliqué
 */
var lastClickCoordinate = null;

function makeAppelList(coordinate) {
    lastClickCoordinate = coordinate;
    $("#listContent").empty();
    $("#listContent").append(
        '<li class="text-muted"><em>Choisissez le type d\'aires à interroger :</em></li>'
    );
    $("#listappel").show();
}

/**
 * @function loadAiresByType
 * @description interroge les aires du type choisi (ST_INTERSECTS au clic)
 * et les propose ; un clic sur une aire l'ajoute aux couches.
 * @param {number} type_zone 1 = aire géographique, 2 = aire parcellaire, 3 = API/ZPI
 */
function loadAiresByType(type_zone) {
    if (!lastClickCoordinate) return;
    $("#listContent").empty();
    $("#listappel").show();
    $("#listContent").append('<li><em>Recherche en cours…</em></li>');

    $.ajax({
        url: "listAires/" + type_zone + "/" + lastClickCoordinate[0] + "/" + lastClickCoordinate[1],
        dataType: "json",
        type: "GET",
        success: (data) => {
            $("#listContent").empty();
            if (!data || data.length === 0) {
                $("#listContent").append(
                    '<li class="text-muted"><em>Aucune aire ' +
                    (type_zone == 2 ? 'parcellaire' : (type_zone == 3 ? 'API/ZPI' : 'géographique')) +
                    ' à cet endroit.</em></li>'
                );
                return;
            }
            data.forEach(element => {
                $("#listContent").append(
                    '<li><a id="appel' + element.id_aire + '">' + element.lbl_aire + '</a></li>'
                );
                $("#appel" + element.id_aire).on('click', () => {
                    try {
                        LayerCreator(element);
                        storageAdder(element);
                    } catch (error) {
                        console.log(error);
                    }
                });
            });
        },
        error: () => {
            $("#listContent").empty();
            $("#listContent").append(
                '<li class="text-danger"><em>Erreur lors de l\'interrogation, réessayez.</em></li>'
            );
        }
    });
}

/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function closeList
 * @description ferme la liste des appellations à un endroit
 */
function closeList() {
    $("#closerlist").on('click', () => {
        vectorSource.clear();
        $("#listappel").hide();
    });
}



/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function getlien
 * @description recupere le lien vers la description d'une appellation
 * @param {int} id_aire id de la zone
 * @param {callback} callback callback pour éxécuter des actions lors de l'appel de la fonction
 */
function getlien(id_aire, callback) {
    $.ajax({
        url: "/siqo/lien/" + id_aire,
        dataType: "json",
        type: "GET",
        success: (lien) => {
            callback(lien);
        }
    });
}

/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function ajaxSearch
 * @description recupère la liste des appellations qui correspondent au terme entré
 * @param {string} query terme tapé par l'utilisateur
 * @param {callback} callback fonction qui va gérer le resultat
 */
function ajaxSearch(query, callback) {
    $.ajax({
        url: "/search",
        data: 'libelle=' + query,
        dataType: "json",
        type: "POST",
        success: function (data) {
            callback(data);

        }
    });
}

/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function makeappelData
 * @description crée un objet contenant l'id, le libelle et le type 
 * @param {JSON} item 
 * @param {Array} libelle 
 * @returns {Object} object appellation
 */
function makeappelData(item,libelle) {
    return {
        id_aire: libelle[item],
        lbl_aire: item,
        type: "appellation"
    };
}

/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function createAndSaveAppellation
 * @description crée la couche appellation et enregistre dans le navigateur
 * @param {JSON} data 
 */
function createAndSaveAppellation(data){
    try {
        LayerCreator(data);
        storageAdder(data);

    } catch (error) {
        console.log(error);
    }

}

/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @function ajaxCommune
 * @description recupère la liste des communes
 * @param {string} query terme saisi
 * @param {callback} callback fonction qui gère le resultat
 */
function ajaxCommune(query,callback){
    $.ajax({
        url: "/communes/",
        data: 'commune=' + query,
        dataType: "json",
        type: "POST",
        success:  (data) => {
            callback(data);
        }
    });
}
