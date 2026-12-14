/**
 * @file View toutes les fonctions d'interaction et de création de vue
 * @copyright INAO 2018
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @version 1.0.0
 * @module ModuleView 
*/

/**
 * @author Jean Roger NIGOUMI Guiala
 * @function showMapButtons
 * @description affiche les boutons pour désinner et pour supprimer
 */
function showMapButtons() {
    $("#popup").appendTo(
        $('.ol-overlaycontainer')
    );
    $("#mesureur").appendTo(
        $('.ol-control')
    );
    $("#supprimeur").appendTo(
        $('.ol-control')
    );
    $("#mesureur").show();
    $("#supprimeur").show();
}

/**
 * @function hidePopup
 * @author Jean Roger NIGOUMI Guiala
 * @description masque la fenetre de recherche avancée (parcelle et commune)
 */
function hidePopup() {
    $("#AutreRecherche").on('click', () => {
        $("#popup").toggle();

      

    });

    $("#hideAutreRecherche").on('click', () => {
        $("#popup").css("display", "none");
    });
}


/**
 * @function createAppelationRow
 * @author Jean Roger NIGOUMI Guiala
 * @description crée l'encart d'une appellation chargée, avec une apparence moderne.
 * L'encart prend la couleur de l'appellation (bande latérale + pastille).
 * Boutons communs au groupe : couleur (pinceau) et zoom (repère).
 * Le bouton info est commenté (liens SIQOS hors service).
 * Seul le bouton œil (visibilité) reste propre à chaque aire.
 * @param {Object} data id et libellé de l'appellation
 * @param {string} color couleur (hexadécimal) affectée à l'appellation
 */
function createAppelationRow(data, color) {
    $("#couches").prepend(
        '<li class="success-element geoinao-card" id="couche' + data.id_aire + '"' +
        ' style="border-left: 5px solid ' + color + '; border-radius: 4px; margin: 0 0 10px 0; padding: 10px; background: #ffffff; box-shadow: 0 1px 3px rgba(0,0,0,0.08); list-style: none;">' +
        '<div style="display: flex; align-items: center; justify-content: space-between;">' +
        '<h3 style="margin: 0; font-size: 14px; font-weight: 600; color: #676a6c; line-height: 1.3;">' + data.lbl_aire + '</h3>' +
        '<span title="couleur de l\'appellation" style="flex: none; width: 12px; height: 12px; border-radius: 50%; display: inline-block; background: ' + color + '; border: 1px solid rgba(0,0,0,0.15);"></span>' +
        '</div>' +
        /* bouton info (liens réglementaires hors service) : conservé en commentaire
        '<a id="lien' + data.id_aire + '" href="#" type="button" class="btn btn-outline btn-xs btn-circle btn-info">' +
        ' <i class="fa fa-1x fa-info"></i>' +
        '</a>' +
        */
        '<div id="options' + data.id_aire + '" style="margin: 8px 0;">' +
        '</div>' +
        '<div class="agile-detail" style="border-top: 1px solid #e7eaec; padding-top: 8px; margin-top: 2px;">' +
        ' <a href="#" id="cpApp' + data.id_aire + '" class="painter btn btn-xs btn-success" title="Couleur (toutes les aires de l\'appellation)">' +
        ' <i class="fa fa-1x fa-paint-brush"></i>' +
        ' </a>' +
        ' <a href="#" id="appZoom' + data.id_aire + '" class="btn btn-xs btn-primary" title="Zoom sur l\'appellation">' +
        ' <i class="fa fa-1x fa-map-marker"></i>' +
        ' </a>' +
        ' <a href="#" id="coucheDelete' + data.id_aire + '" class="pull-right btn btn-xs btn-danger" title="Supprimer l\'appellation">' +
        ' <i class="fa fa-1x fa-trash"></i>' +
        ' </a>' +
        '</div>' +
        ' </li>'
    );
    coucheAppellationParams(data, color);
}

/**
 * @author Jean Roger NIGOUMI Guiala
 * @function coucheAppellationParams
 * @description parametre jquery pour l'interaction avec les fonctions au click.
 * Boutons communs au groupe : couleur et zoom.
 * @param {Object} data 
 * @param {string} color couleur (hexadécimal) de l'appellation
 */
function coucheAppellationParams(data, color) {
    /* bouton info : liens SIQOS hors service, laissé désactivé
    $("#lien" + data.id_aire).on('click', () => {
        getlien(data.id_aire, lien => {
            let win = window.open("" + lien.lien_reglement + "");
            if (win) {
                win.focus();
            } else {
                alert('Autorisez les popup our ce site');
            }
        });
    });
    */

    /** couleur commune à toutes les aires de l'appellation */
    $('#cpApp' + data.id_aire).css({ 'background-color': color });
    $('#cpApp' + data.id_aire + '').colorpicker().on('changeColor', function (e) {
        changeAppellationColor(data.id_aire, e.color.toString('hex'), e.color.toString('rgba'));
        $('#cpApp' + data.id_aire).css({ 'background-color': e.color.toString('hex') });
        /** l'encart prend la nouvelle couleur */
        $('#couche' + data.id_aire).css({ 'border-left-color': e.color.toString('hex') });
        $('#couche' + data.id_aire).find('span[title="couleur de l\'appellation"]').css({ 'background': e.color.toString('hex') });
    });

    /** zoom commun : étendue globale de l'appellation */
    $("#appZoom" + data.id_aire).on('click', () => {
        zoomAppellationGroup(data.id_aire);
    });

    $("#coucheDelete" + data.id_aire).on('click', () => {
        deleteAppelationRow(data.id_aire);
    });
}

/**
 * @function rowInexistant
 *  @author Jean Roger NIGOUMI Guiala
 * @description Notifie que le type d'aire recherché n'existe pas
 * @param {String} typeAire //aire geographique, parcellaire ou API/ZPI
 */
function rowInexistant(typeAire) {
    return "<span><strong>" + typeAire + ":&nbsp; </strong><span class='badge badge-danger'> Absente</span><br><br>";
}

/**
 * @function airegeoRow
 * @author Jean Roger NIGOUMI Guiala
 * @description crée une ligne pour l'aire geographique : seul le bouton œil
 * (visibilité) est propre à chaque aire
 * @param {number} id_aire 
 */
function airegeoRow(id_aire) {
    let a =
        '<span><strong>Aire géographique:&nbsp;</strong>' +
        ' <a  href="#" class=" btn btn-xs btn-white" id="visGeo' + id_aire + '" title="Afficher / masquer l\'aire géographique">' +
        ' <i id="fageo' + id_aire + '" class="fa fa-1x fa-eye"></i>' +
        ' </a>' +
        '</span><br><br>';


    return a;
}

/**
 * @function aireAPIRow
 * @description crée une ligne pour l'aire API/ZPI : seul le bouton œil
 * (visibilité) est propre à chaque aire
 * @param {number} id_aire 
 */
function aireAPIRow(id_aire) {
    let a =
        '<span><strong>API/ZPI:&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</strong>' +
        ' <a  href="#" class=" btn btn-xs btn-white" id="visApi' + id_aire + '" title="Afficher / masquer l\'aire API/ZPI">' +
        ' <i id="faapi' + id_aire + '" class="fa fa-1x fa-eye"></i>' +
        ' </a>' +
        '</span><br><br>';


    return a;
}

/**
 * @function airePaRow
 * @author Jean Roger NIGOUMI Guiala
 * @description crée une ligne pour l'aire parcellaire : seul le bouton œil
 * (visibilité) est propre à chaque aire
 * @param {number} id_aire 
 */
function airePaRow(id_aire) {
    let message =
        '<span><strong>Aire parcellaire:&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</strong>' +
        ' <a  href="#" class=" btn btn-xs btn-white" id="visPar' + id_aire + '" title="Afficher / masquer l\'aire parcellaire">' +
        ' <i id="fa' + id_aire + '" class="fa fa-1x fa-eye"></i>' +
        ' </a>' +
        '</span><br><br>';

    return message;
}

/**
 * @function aireParcParams
 * @author Jean Roger NIGOUMI Guiala
 * @description Initialise les parametres de la couche aire parcellaire
 * (visibilité uniquement : couleur et zoom sont communs au groupe)
 * @param {Object} data la zone cherchée
 * @param {Object} color la couleur (rgba, hex)
 */
function aireParcParams(data, color) {
    $("#options" + data.id_aire).append(
        '' + airePaRow(data.id_aire)
    );
    $("#visPar" + data.id_aire).on('click', () => {
        layerVisibilitySwitcher(data.id_aire, 'fa', 'airePar');
    });
}

/**
 * @function airegeoParams
 * @author Jean Roger NIGOUMI Guiala
 * @description Initialise les parametres de la couche aire géographique
 * (visibilité uniquement : couleur et zoom sont communs au groupe)
 * @param {number} id_aire l'id de la zone
 * @param {string} color la couleur 
 */
function airegeoParams(id_aire, color) {
    $("#options" + id_aire).prepend(
        '' + airegeoRow(id_aire)
    );
    $("#visGeo" + id_aire).on('click', () => {
        layerVisibilitySwitcher(id_aire, 'fageo', 'geo');
    });
}

/**
 * @function aireAPIParams
 * @description Initialise les parametres de la couche API/ZPI
 * (visibilité uniquement : couleur et zoom sont communs au groupe)
 * @param {number} id_aire l'id de la zone
 * @param {string} color la couleur 
 */
function aireAPIParams(id_aire, color) {
    $("#options" + id_aire).append(
        '' + aireAPIRow(id_aire)
    );
    $("#visApi" + id_aire).on('click', () => {
        layerVisibilitySwitcher(id_aire, 'faapi', 'api');
    });
}

/**
 * @function layerVisibilitySwitcher
 * @author Jean Roger NIGOUMI Guiala
 * @description Modifie la visibilité d'une couche
 * @param {number} id 
 * @param {string} fa 
 * @param {string} precede 
 */
function layerVisibilitySwitcher(id, fa, precede) {
    let name = precede + '' + id;
    try {
        let vectLayer = getLayer(name);
        if (vectLayer.getVisible() == true) {
            vectLayer.setVisible(false);
            $("#" + fa + '' + id).removeClass('fa-eye').addClass('fa-eye-slash');
        } else {
            vectLayer.setVisible(true);
            $("#" + fa + '' + id).removeClass('fa-eye-slash').addClass('fa-eye');
        }
    } catch (error) {
        console.log(error);
    }
}

/**
 * @function ignLayerswitcher
 * @author Jean Roger NIGOUMI Guiala
 * @description affiche ou masque une couche ign
 * @param {String} name 
 */
function ignLayerswitcher(name) {

    let little = name.slice(-4);
    try {
        let vectLayer = getLayer(name);

        if (vectLayer.getVisible() == true) {
            vectLayer.setVisible(false);
            $("#slider" + little).prop('disabled', true);

        } else {
            vectLayer.setVisible(true);
            $("#slider" + little).prop('disabled', false);

        }
    } catch (error) {
        console.log(error);
    }
}

/**
 * @function deleteAppelationRow
 * @author Jean Roger NIGOUMI Guiala
 * @description supprime une appellation chargée (aire geo, API/ZPI et aire parcellaire )
 * @param {number} id_aire 
 */
function deleteAppelationRow(id_aire) {
    deleteAire(id_aire, "geo");
    deleteAire(id_aire, "api");
    deleteAire(id_aire, "par");
    $("#couche" + id_aire).remove();
    storagedeleterAppel(id_aire);

}



function clickSidebar() {
    $('#sidebarmenu').click();


}





/**
 * @function list
 * @author Jean Roger NIGOUMI Guiala
 * @description Fonction qui permet de déclarer la liste des couches et les rendres triable (modification ordre)
 */
function list() {
    $("#couches").sortable({
        connectWith: ".connectList",
        update: function (event, ui) {
            let couches = $("#couches").sortable("toArray");
            tabid = makeID(couches);
            changePositions(tabid);
        }
    }).disableSelection();
}



/**
 *@function modalInfo
 * @author Jean Roger NIGOUMI Guiala
 * @description Fonction qui au clique affiche un modal contenant les infos sur l'aire
 */
function modalInfo(aire_geo) {

    let modal =
        '<div class="modal inmodal fade" id="myModal6" tabindex="-1" role="dialog"  aria-hidden="true">' +
        '<div class="modal-dialog modal-sm">' +
        ' <div class="modal-content">' +
        ' <div class="modal-header">' +
        '<button type="button" class="close" data-dismiss="modal"><span aria-hidden="true">&times;</span><span class="sr-only">Close</span></button>' +
        '<h4 class="modal-title">Aire Géographique</h4>' +
        ' </div>' +
        '<div class="modal-body">' +
        '<ul>' +
        '<li><strong>Nom: </strong> ' + aire_geo.aire_geo.denomination + ' </li>' +
        '<li><a href="' + aire_geo.aire_geo.url_fiche + '" target="_blank">fiche <i class="fa fa-1x fa-link"></i></a> </li>' +
        '<li><a href="' + aire_geo.aire_geo.url_cdc + '" target="_blank"> cahier des charges<i class="fa fa-1x fa-link"></i></a></li>' +
        '</ul>' +
        '</div>' +
        '<div class="modal-footer">' +

        '<button type="button" class="btn btn-primary">Fermer</button>' +
        '</div>' +
        ' </div>' +
        '</div>' +
        '</div>';

    return modal;

}


/**
 * @function advanceForm
 * @author Jean Roger NIGOUMI Guiala
 * @description Pour la recherche avancée
 * 
*/
function advanceForm() {
    const formulaire =
        '<form onsubmit="return false;" class="form-horizontal" name="advanceForm" id="parcelle" >' +
        '<div class="form-group">' +
        ' <label class="col-sm-3">Commune:</label>' +
        '<div class="col-sm-9">' +
        '<input class="form-control typeahead" placeholder="commune" type="text" id="communeS" autocomplete="off">' +
        '</div>' +
        '</div>' +
        '<div class="form-group" >' +
        '<div class="col-sm-12 alert alert-success" style="display:none" id="alertCommune">' +
        '<h4>Commune :' +
        '<span  id="communecherche" ></span>' +
        '</h4>' +
        '</div>' +
        '<div class="row" style="display:none" id="paramParcelle">' +
        '<div class="col-sm-5" id="parcellerInput">' +
        '<input class="form-control rondeur " id="Parsection" placeholder="Section" type="text" >' +
        '</div>' +
        '<div class="col-sm-5">' +
        '<input class="form-control rondeur " id="numpar" placeholder="numParcelle" type="text" >' +
        '</div>' +
        '<div class="">' +
        '<input class="form-control rondeur " id="sectionID" placeholder="numParcelle" type="text" style="display:none;" >' +
        '</div>' +
        '<div class="col-sm-2">' +
        '<button class="btn-primary btn btn-sm btn-rounded " id="parcelleSearcher"placeholder="commune" type="text" >OK' +
        '</button>' +
        '</div>' +
        '<div class="col-sm-12 " id="erreurParcelle" style="display:none">' +
        '<br><h5 class="text-danger"  >[Erreur] Remplir au moins l\'un des champs!!!</h5>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '</form>';

    return formulaire;
}



/**
 * @function formLoader
 *  @author Jean Roger NIGOUMI Guiala
 * @description Affiche le formulaire en fonction de l'élément choisi
 * @param {String} option 
 */
function formLoader(option) {
    $("#formloader").empty();
    $("#resultat").hide();
    if (option == "commune" || option == "parcelle") {
        $("#formloader").append(advanceForm() + '');
    }

}

/**
 * @function Resarch
 *  @author Jean Roger NIGOUMI Guiala
 *@description Effectue la recherche soit pour les communes, soit pour les parcelles
 * @param {String} option 
 * @param {JSON} item 
 */
function Resarch(option, item) {
    if (option == "commune") {

        resetCommuneForm();
        let pieces = item.split(/[\s-]+/);
        let number = String(pieces[0]);
        $("#alertCommune").show();
        $("#communecherche").append(item);

        loadCommune(number);
    }
    if (option == "parcelle") {
        resetParcelleForm();
        setSection(item);
        searchParcelle(item);
    }
}

/**
 * @function resetCommuneForm
 * @author Jean Roger NIGOUMI Guiala
 *@description  Efface tous les champs pour recommencer la recherche
 */
function resetCommuneForm() {
    $(".resultPar").empty();
    $(".resultPar").hide();
    $("#paramParcelle").hide();
    $("#alertCommune").hide();
    $("#communecherche").empty();
    $("#parcellerInput").hide();
    //suites
}

/**
 * @function resetParcelleForm
 * @author Jean Roger NIGOUMI Guiala
 * @description efface tous les champs pour recommencer la recherche sur les parcelles
 */
function resetParcelleForm() {
    $("#paramParcelle").show();
    $("#communecherche").empty();
    $("#resultatable").empty();
    $("#resultatable").hide();
    $("#Parsection").val('');
    $("#numpar").val('');
    $("#resultat").hide();
}


/**
 * @function setSection
 * @author Jean Roger NIGOUMI Guiala
 * @description Initialize la section
 * @param {Object} item 
 */
function setSection(item) {
    let pieces = item.split(/[\s-]+/);
    let number = String(pieces[0]);
    $("#alertCommune").show();
    $("#communecherche").append(item);
    $("#sectionID").val(number);

}

/**
 * @function resetParcelleForm
 * @author Jean Roger NIGOUMI Guiala
 * @description reinitialise les champs resultats
 */
function resetParcelleSearch() {
    $("#resultatable").empty();
    $("#resultatable").show();
    $("#resultat").show();
    $("#alertCommune").show();
}

/**
 * @function errorParcelleSearch
 * @author Jean Roger NIGOUMI Guiala
 * @description Affiche ou non le message d'erreur pour qu'un champ soit rempli
 */
function errorParcelleSearch(option) {
    if (option == "yes") {
        $("#paramParcelle").addClass('has-error');
        $("#erreurParcelle").show();
    } else {
        $("#erreurParcelle").hide();
        $("#paramParcelle").removeClass('has-error');
    }

}

/**
 * @author Jean Roger NIGOUMI Guiala
 * @function appendParcelle
 * @description ajoute la parcelle menu couche
 * @param {Object} parcelle 
 */
function appendParcelle(parcelle) {
    $("#resultatable").append(
        '<tr class="resultPar">' +
        '<td><a href="#" id="loaderPar' + parcelle.id + '">' + parcelle.idu + '</a></td>' +
        '<td> [' + parcelle.insee + '] ' + parcelle.commune + '</td>' +
        '</tr>'
    );
    $("#loaderPar" + parcelle.id).on('click', () => {
        loadParcelle(parcelle.id);
    });
}

/**
 * @function searchParcelle
 * @author Jean Roger NIGOUMI Guiala
 * @description gère la recherche sur les parcelles
 */
function searchParcelle() {
    $("#parcelleSearcher").on('click', () => {
        if (!$("#Parsection").val() && !$("#numpar").val()) {
            errorParcelleSearch("yes");
        }
        else {
            errorParcelleSearch("no");
            AjaxParcelle();
        }

    });

}

/**
 *  @author Jean Roger NIGOUMI Guiala
 * @function SearchRow
 * @description crée la ligne pour les parcelles et commune
 * @param {*} data 
 * @param {*} type 
 */
function SearchRow(data, type) {
    let element = returnElement(data, type);
    let str = type.substring(0, 3);

    $("#couches").append(
        '<li class="warning-element" id="autrecouche' + element.id + '">' +
        '<h3 class="text-center"> ' + element.valeur.replace(/^\w/, c => c.toUpperCase()) + '<small class="badge badge-warning"> ' + type + '</small>' +
        '</h3>' +
        '<div class="agile-detail">' +
        ' <a  href="#" class=" btn btn-xs btn-white" id="visAutre' + element.id + '" >' +
        ' <i id="fa' + str + element.id + '" class="fa fa-1x fa-eye"></i>' +
        ' </a>' +
        ' <a href="#" id="cpo' + element.id + '" class=" btn btn-xs btn-warning"  >' +
        ' <i class="fa fa-1x fa-paint-brush"></i>' +
        ' </a>' +
        ' <a href="#" class="pull-right btn btn-xs btn-danger" id="remAutre' + element.id + '">' +
        ' <i class="fa fa-1x fa-trash"></i>' +
        ' </a>' +
        ' <a href="#"  class=" btn btn-xs btn-primary" id="zoomAutre' + element.id + '">' +
        ' <i class="fa fa-1x fa-map-marker"></i>' +
        ' </a>' +
        '</div>' +
        ' </li>'
    );
    searchRomParams(element.id, str);
}

/**
 *  @author Jean Roger NIGOUMI Guiala
 * @function searchRomParams
 * @description parametre jquery pour les fonctions d'interaction au click
 * @param {int} id id de la couche
 * @param {string} str type reduit a 3 caractere (com pour commune, par pour parcelle)
 */
function searchRomParams(id, str) {
    let fa = 'fa' + str;
    let name = str + '' + id;
    $('#cpo' + id + '').colorpicker().on('changeColor', function (e) {
        changeAireColor(name, e.color.toString('hex'));
        $('#cpo' + id).css({ 'background-color': e.color.toString('hex') });
    });
    $("#visAutre" + id).on('click', () => {
        layerVisibilitySwitcher(id, fa, str);
    });
    $("#remAutre" + id).on('click', () => {
        removerOther(name, id);
    });
    $("#zoomAutre" + id).on('click', () => {
        zoomExtentVectorLayer(name);
    });


}

/**
 *  @author Jean Roger NIGOUMI Guiala
 * @function retourne l'element, soit parcelle soit commune
 * @param {Object} data données de la couche
 * @param {string} type type de la couche: commune ou parcelle
 */
function returnElement(data, type) {
    if (type == "parcelle") {
        return {
            id: data.id,
            valeur: data.idu
        };
    }
    if (type == "commune") {
        return {
            id: data.code_insee,
            valeur: data.nom_officiel
        };
    }

}
/**
 * @author Jean Roger NIGOUMI Guiala
 * @function removerOther
 * @description retire la couche 
 * @param {string} name nom de la couche
 * @param {int} id id de la couche
 */
function removerOther(name, id) {
    layerRemover(name);
    storagedeleterOther(id);
    $("#autrecouche" + id).remove();
}

/**
 *  @author Jean Roger NIGOUMI Guiala
 * @function enableswitcherIgn
 * @description visibilité de la couche ign
 * @param {string} little nom réduit de la couche
 * @param {string} name nom de la couche
 */
function enableswitcherIgn(little, name) {
    $("#" + little + "").on('click', () => {
        ignLayerswitcher(name);
    });
}

/**
 * @author Jean Roger NIGOUMI Guiala
 * @function enableOpacityChangeIgn
 * @description changement opacité activé ou non
 * @param {string} little nom réduit de la couche
 * @param {string} name nom de la couche 
 */
function enableOpacityChangeIgn(little, name) {
    $("#slider" + little).on("input change", () => {
        let opacity = parseFloat($("#slider" + little).val());
        $("#value" + little).text(opacity * 100 + "%");
        changeOpacity(name, opacity);
    });

}

/**
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com> 
 * @function appendIgn
 * @description crée la couche dans la vue
 * @param {string} libelle libelle de la couche
 * @param {string} little nom reduit de la couche
 * @param {string} inp balise html contenant la regle pour la visibilité
 * @param {string} name nom de la couche
 * @param {boolean} visibility visibilité
 */
function appendIgn(libelle, little, inp, name, visibility) {
    $("#coucheIGN").append(
        ' <div class=" setings-item">' +
        ' <span>' +
        libelle +
        ' </span>' +
        ' <div class="switch">' +
        ' <div class="onoffswitch">' +
        inp +
        ' <label class="onoffswitch-label" for="' + little + '">' +
        '     <span class="onoffswitch-inner"></span>' +
        '   <span class="onoffswitch-switch"></span>' +
        '    </label>' +
        '    </div>' +
        ' </div><br><br>' +
        '<div class="row form-group">' +
        '<div class="col-sm-6">' +
        '<input class="form-control"  id="slider' + little + '" type="range" min="0" max="1" step="0.1" value="0.7"  >' +
        '</div>' +
        '<div class="col-sm-3">' +
        '<span id="value' + little + '"  class="form-control"  >70%</span>' +
        '</div>' +
        '</div>' +
        '   </div>'
    );
    if (visibility == false) {
        $("#slider" + little).prop('disabled', true);
    }
    enableswitcherIgn(little, name);
    enableOpacityChangeIgn(little, name);
}
