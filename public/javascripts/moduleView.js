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
/**
 * @function resetSearchPanel
 * @description réinitialise la boîte de recherche avancée : sélecteur
 * remis sur « Rechercher par… », formulaire vidé, résultats effacés.
 * Appelée à chaque fermeture du panneau.
 */
function resetSearchPanel() {
    $("#searchChooser").val('empty');
    $("#formloader").empty();
    $("#resultat").hide();
    $("#resultatable").empty();
}

/**
 * @function hidePopup
 * @author Jean Roger NIGOUMI Guiala
 * @description masque la fenetre de recherche avancée (parcelle et commune)
 * et la réinitialise pour la prochaine ouverture
 */
function hidePopup() {
    $("#AutreRecherche").on('click', () => {
        $("#popup").toggle();
        /* refermé : on réinitialise la recherche pour la prochaine ouverture */
        if (!$("#popup").is(":visible")) {
            resetSearchPanel();
        }
    });

    $("#hideAutreRecherche").on('click', () => {
        $("#popup").css("display", "none");
        resetSearchPanel();
    });

    /* fermeture au clavier : touche Échap (comportement "panneau macOS") */
    $(document).on('keydown', (e) => {
        if (e.key === 'Escape') {
            $("#popup").css("display", "none");
            resetSearchPanel();
        }
    });
}


/**
 * @function createAppelationRow
 * @description crée l'encart compact d'une appellation chargée.
 *
 * Design : carte plate sur une seule ligne dense
 *   [pastille couleur] Nom .......... [pinceau] [zoom] [œil groupe] [corbeille]
 *   puis une rangée de "chips" (une par type d'aire), chaque chip portant
 *   son propre bouton œil (visibilité individuelle).
 * L'œil groupe coche/décoche les 3 aires d'un coup.
 *
 * @param {Object} data id et libellé de l'appellation
 * @param {string} color couleur (hexadécimal) affectée à l'appellation
 */
function createAppelationRow(data, color) {
    /** une couche est ajoutée : on déplie le dock pour la rendre visible */
    if (typeof window.geoinaoOpenSidebar === 'function') {
        window.geoinaoOpenSidebar();
    }
    $("#couches").prepend(
        '<li class="geoinao-card" id="couche' + data.id_aire + '"' +
        ' style="list-style: none; margin: 0 0 6px 0; padding: 7px 9px 6px 10px; background: #ffffff;' +
        ' border-radius: 6px; border: 1px solid #e7eaec; border-left: 4px solid ' + color + ';' +
        ' box-shadow: 0 1px 2px rgba(0,0,0,0.06); font-size: 12px;">' +
        '<div style="display: flex; align-items: center; gap: 6px;">' +
        '<span class="geoinao-dot" title="couleur de l\'appellation"' +
        ' style="flex: none; width: 9px; height: 9px; border-radius: 50%; background: ' + color + '; border: 1px solid rgba(0,0,0,0.12);"></span>' +
        '<span title="' + data.lbl_aire + '"' +
        ' style="flex: 1 1 auto; font-weight: 600; color: #2f4050; font-size: 12.5px; line-height: 1.2;' +
        ' white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">' + data.lbl_aire + '</span>' +
        /* bouton info (liens réglementaires hors service) : conservé en commentaire
        '<a id="lien' + data.id_aire + '" href="#"><i class="fa fa-info"></i></a>' +
        */
        '<a href="#" id="cpApp' + data.id_aire + '" class="painter" title="Couleur (toutes les aires de l\'appellation)"' +
        ' style="flex: none; color: ' + color + '; padding: 1px 3px; text-decoration: none; cursor: pointer;">' +
        ' <i class="fa fa-1x fa-paint-brush"></i>' +
        ' </a>' +
        '<a href="#" id="appZoom' + data.id_aire + '" title="Zoom sur l\'aire géographique"' +
        ' style="flex: none; color: #1c84c6; padding: 1px 3px; text-decoration: none; cursor: pointer;">' +
        ' <i class="fa fa-1x fa-map-marker"></i>' +
        ' </a>' +
        '<a href="#" id="appVis' + data.id_aire + '" title="Afficher / masquer toutes les aires de l\'appellation"' +
        ' style="flex: none; color: #676a6c; padding: 1px 3px; text-decoration: none; cursor: pointer;">' +
        ' <i id="faAppVis' + data.id_aire + '" class="fa fa-1x fa-eye"></i>' +
        ' </a>' +
        '<a href="#" id="coucheDelete' + data.id_aire + '" title="Supprimer l\'appellation"' +
        ' style="flex: none; color: #ed5565; padding: 1px 3px; text-decoration: none; cursor: pointer;">' +
        ' <i class="fa fa-1x fa-trash"></i>' +
        ' </a>' +
        '</div>' +
        '<div id="options' + data.id_aire + '"' +
        ' style="display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px;">' +
        '</div>' +
        ' </li>'
    );
    coucheAppellationParams(data, color);
}

/**
 * @function coucheAppellationParams
 * @description interactions de l'encart appellation.
 * Boutons communs au groupe : couleur (pinceau), zoom (repère),
 * œil de groupe (affichage des 3 aires d'un coup).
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

    /** couleur commune à toutes les aires de l'appellation ;
        le sélecteur s'ouvre avec la couleur actuelle déjà active */
    $('#cpApp' + data.id_aire + '').colorpicker({ color: color }).on('changeColor', function (e) {
        let hex = e.color.toString('hex');
        changeAppellationColor(data.id_aire, hex, e.color.toString('rgba'));
        /** l'encart prend la nouvelle couleur : bordure, pastille, pinceau */
        $('#couche' + data.id_aire).css({ 'border-left-color': hex });
        $('#couche' + data.id_aire).find('.geoinao-dot').css({ 'background': hex });
        $('#cpApp' + data.id_aire).css({ 'color': hex });
    });

    /** zoom : recentre sur l'aire géographique uniquement */
    $("#appZoom" + data.id_aire).on('click', () => {
        zoomAppellationGroup(data.id_aire);
    });

    /** œil de groupe : coche/décoche les 3 aires d'un coup */
    $("#appVis" + data.id_aire).on('click', () => {
        toggleAppellationVisibility(data.id_aire);
    });

    $("#coucheDelete" + data.id_aire).on('click', () => {
        deleteAppelationRow(data.id_aire);
    });
}

/**
 * @function toggleAppellationVisibility
 * @description bascule l'affichage de TOUTES les aires d'une appellation d'un coup :
 * si au moins une aire est masquée, tout est affiché ; si tout est affiché, tout est masqué.
 * Les chips individuelles (icône œil + intensité) suivent.
 * @param {number} id_aire id de la zone
 */
function toggleAppellationVisibility(id_aire) {
    let aires = [
        { prefix: "geo", fa: "fageo" },
        { prefix: "api", fa: "faapi" },
        { prefix: "airePar", fa: "fa" }
    ];
    let layers = aires
        .map(a => getLayer(a.prefix + id_aire))
        .filter(l => l != undefined);
    if (layers.length == 0) return;

    let allVisible = layers.every(l => l.getVisible());

    /* on bascule chaque aire dont l'état ne correspond pas déjà à la cible */
    aires.forEach(a => {
        let l = getLayer(a.prefix + id_aire);
        if (l != undefined && l.getVisible() == allVisible) {
            layerVisibilitySwitcher(id_aire, a.fa, a.prefix);
        }
    });

    /* l'œil de groupe reflète l'état commun */
    $("#faAppVis" + id_aire).removeClass('fa-eye fa-eye-slash')
        .addClass(allVisible ? 'fa-eye-slash' : 'fa-eye');
}

/**
 * @function chipStyle
 * @description style commun des "chips" d'aire (pastille compacte une ligne).
 * La chip entière est cliquable (bascule d'affichage de l'aire).
 * @returns {string} attributs style
 */
function chipStyle() {
    return 'display: inline-flex; align-items: center; gap: 4px; background: #f3f3f4;' +
        ' border-radius: 12px; padding: 2px 8px 2px 4px; font-size: 11px; color: #676a6c;' +
        ' line-height: 1.4; white-space: nowrap; cursor: pointer; user-select: none;';
}

/**
 * @function ordonnerChipsAppellation
 * @description réordonne les chips d'une appellation dans un ordre fixe,
 * indépendamment de l'ordre d'arrivée des résultats (asynchrones) :
 * Parcellaire, puis Aire géo, puis API/ZPI.
 * @param {number} id_aire id de la zone
 */
function ordonnerChipsAppellation(id_aire) {
    var ordre = ['Parcellaire', 'Aire géo', 'API/ZPI'];
    var $cont = $("#options" + id_aire);
    if ($cont.length === 0) {
        return;
    }
    $cont.children('span').sort(function (a, b) {
        var ta = $.trim($(a).text().replace(/\s+/g, ' '));
        var tb = $.trim($(b).text().replace(/\s+/g, ' '));
        var ra = ordre.indexOf(ta);
        var rb = ordre.indexOf(tb);
        if (ra === -1) { ra = ordre.length; }
        if (rb === -1) { rb = ordre.length; }
        return ra - rb;
    }).appendTo($cont);
}

/**
 * @function bindChip
 * @description rend toute la chip cliquable (pas seulement l'icône œil) :
 * un clic n'importe où sur la pastille bascule l'affichage de l'aire.
 * @param {number} id_aire id de la zone
 * @param {string} eyeId id de l'ancre contenant l'icône œil
 * @param {string} fa préfixe de l'icône œil
 * @param {string} layerPrefix préfixe du nom de couche
 */
function bindChip(id_aire, eyeId, fa, layerPrefix) {
    $("#" + eyeId).parent('span').on('click', function (e) {
        e.preventDefault();
        layerVisibilitySwitcher(id_aire, fa, layerPrefix);
    });
}

/**
 * @function rowInexistant
 * @description chip "absente" pour un type d'aire inexistant
 * @param {String} typeAire libellé court (Aire géo, Parcellaire, API/ZPI)
 */
function rowInexistant(typeAire) {
    return '<span style="' + chipStyle() + ' color: #c0392b; background: #fdf7f6; cursor: default;">' +
        ' <a style="color: #c0392b; padding: 1px; cursor: default;"><i class="fa fa-ban"></i></a>' +
        ' ' + typeAire +
        '</span>';
}

/**
 * @function airegeoRow
 * @description chip de l'aire géographique (cliquable sur toute la pastille)
 * @param {number} id_aire 
 */
function airegeoRow(id_aire) {
    return '<span style="' + chipStyle() + '" title="Afficher / masquer l\'aire géographique">' +
        ' <a href="#" id="visGeo' + id_aire + '"' +
        ' style="color: #676a6c; padding: 1px; text-decoration: none; cursor: pointer;">' +
        ' <i id="fageo' + id_aire + '" class="fa fa-1x fa-eye"></i>' +
        ' </a>' +
        ' Aire géo' +
        '</span>';
}

/**
 * @function aireAPIRow
 * @description chip de l'aire API/ZPI (cliquable sur toute la pastille)
 * @param {number} id_aire 
 */
function aireAPIRow(id_aire) {
    return '<span style="' + chipStyle() + '" title="Afficher / masquer l\'aire API/ZPI">' +
        ' <a href="#" id="visApi' + id_aire + '"' +
        ' style="color: #676a6c; padding: 1px; text-decoration: none; cursor: pointer;">' +
        ' <i id="faapi' + id_aire + '" class="fa fa-1x fa-eye"></i>' +
        ' </a>' +
        ' API/ZPI' +
        '</span>';
}

/**
 * @function airePaRow
 * @description chip de l'aire parcellaire (cliquable sur toute la pastille)
 * @param {number} id_aire 
 */
function airePaRow(id_aire) {
    return '<span style="' + chipStyle() + '" title="Afficher / masquer l\'aire parcellaire">' +
        ' <a href="#" id="visPar' + id_aire + '"' +
        ' style="color: #676a6c; padding: 1px; text-decoration: none; cursor: pointer;">' +
        ' <i id="fa' + id_aire + '" class="fa fa-1x fa-eye"></i>' +
        ' </a>' +
        ' Parcellaire' +
        '</span>';
}

/**
 * @function aireParcParams
 * @description Initialise la visibilité de la couche aire parcellaire
 * (couleur et zoom sont communs au groupe)
 * @param {Object} data la zone cherchée
 * @param {Object} color la couleur (rgba, hex)
 */
function aireParcParams(data, color) {
    $("#options" + data.id_aire).append(
        '' + airePaRow(data.id_aire)
    );
    bindChip(data.id_aire, 'visPar' + data.id_aire, 'fa', 'airePar');
    ordonnerChipsAppellation(data.id_aire);
}

/**
 * @function airegeoParams
 * @description Initialise la visibilité de la couche aire géographique
 * (couleur et zoom sont communs au groupe)
 * @param {number} id_aire l'id de la zone
 * @param {string} color la couleur 
 */
function airegeoParams(id_aire, color) {
    $("#options" + id_aire).prepend(
        '' + airegeoRow(id_aire)
    );
    bindChip(id_aire, 'visGeo' + id_aire, 'fageo', 'geo');
    ordonnerChipsAppellation(id_aire);
}

/**
 * @function aireAPIParams
 * @description Initialise la visibilité de la couche API/ZPI
 * (couleur et zoom sont communs au groupe)
 * @param {number} id_aire l'id de la zone
 * @param {string} color la couleur 
 */
function aireAPIParams(id_aire, color) {
    $("#options" + id_aire).append(
        '' + aireAPIRow(id_aire)
    );
    bindChip(id_aire, 'visApi' + id_aire, 'faapi', 'api');
    ordonnerChipsAppellation(id_aire);
}

/**
 * @function layerVisibilitySwitcher
 * @author Jean Roger NIGOUMI Guiala
 * @description Modifie la visibilité d'une couche.
 * La chip de l'aire est foncée quand l'aire est affichée,
 * éclaircie (atténuée) quand elle est masquée.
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
            /** aire masquée : chip éclaircie */
            $("#" + fa + '' + id).closest('span').css('opacity', '0.45');
        } else {
            vectLayer.setVisible(true);
            $("#" + fa + '' + id).removeClass('fa-eye-slash').addClass('fa-eye');
            /** aire affichée : chip foncée (pleine intensité) */
            $("#" + fa + '' + id).closest('span').css('opacity', '1');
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
        '<div class="form-group">' +
        '<div class="col-sm-12 alert alert-success" style="display:none" id="alertCommune">' +
        '<h4>Commune :' +
        '<span  id="communecherche" ></span>' +
        '</h4>' +
        '</div>' +
        '</div>' +
        '<div class="form-group">' +
        '<div class="col-sm-12">' +
        '<div class="row" style="display:none" id="paramParcelle">' +
        '<div class="col-sm-5" id="parcellerInput">' +
        '<input class="form-control rondeur " id="Parsection" placeholder="Section" type="text" >' +
        '</div>' +
        '<div class="col-sm-5">' +
        '<input class="form-control rondeur " id="numpar" placeholder="N° de parcelle" type="text" >' +
        '</div>' +
        /* champ technique masqué, hors de la grille : ne casse plus l'alignement */
        '<input class="form-control rondeur " id="sectionID" placeholder="numParcelle" type="text" style="display:none;" >' +
        '<div class="col-sm-2">' +
        '<button class="btn-primary btn btn-sm btn-rounded " id="parcelleSearcher" type="button" >OK' +
        '</button>' +
        '</div>' +
        '<div class="col-sm-12 " id="erreurParcelle" style="display:none">' +
        '<h5 class="text-danger"  >[Erreur] Remplir au moins l\'un des champs!!!</h5>' +
        '</div>' +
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
    /** une couche est ajoutée : on déplie le dock pour la rendre visible */
    if (typeof window.geoinaoOpenSidebar === 'function') {
        window.geoinaoOpenSidebar();
    }
    /** couleur initiale des couches commune / parcelle */
    let color = '#f8ac59';
    let libelle = (type === 'commune') ? 'Commune' : 'Parcelle';

    /** encart harmonisé avec les fiches d'appellation :
        carte 2 lignes : nom + icônes, puis chip cliquable avec son œil */
    $("#couches").append(
        '<li class="geoinao-card" id="autrecouche' + element.id + '"' +
        ' style="list-style: none; margin: 0 0 6px 0; padding: 7px 9px 6px 10px; background: #ffffff;' +
        ' border-radius: 6px; border: 1px solid #e7eaec; border-left: 4px solid ' + color + ';' +
        ' box-shadow: 0 1px 2px rgba(0,0,0,0.06); font-size: 12px;">' +
        '<div style="display: flex; align-items: center; gap: 6px;">' +
        '<span id="dotAutre' + element.id + '" title="couleur de la couche"' +
        ' style="flex: none; width: 9px; height: 9px; border-radius: 50%; background: ' + color + '; border: 1px solid rgba(0,0,0,0.12);"></span>' +
        '<span title="' + element.valeur + '"' +
        ' style="flex: 1 1 auto; font-weight: 600; color: #2f4050; font-size: 12.5px; line-height: 1.2;' +
        ' white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">' +
        element.valeur.replace(/^\w/, c => c.toUpperCase()) +
        '</span>' +
        '<a href="#" id="cpo' + element.id + '" title="Couleur de la couche"' +
        ' style="flex: none; color: ' + color + '; padding: 1px 3px; text-decoration: none; cursor: pointer;">' +
        ' <i class="fa fa-1x fa-paint-brush"></i>' +
        ' </a>' +
        '<a href="#" id="zoomAutre' + element.id + '" title="Zoom sur la couche"' +
        ' style="flex: none; color: #1c84c6; padding: 1px 3px; text-decoration: none; cursor: pointer;">' +
        ' <i class="fa fa-1x fa-map-marker"></i>' +
        ' </a>' +
        '<a href="#" id="remAutre' + element.id + '" title="Supprimer la couche"' +
        ' style="flex: none; color: #ed5565; padding: 1px 3px; text-decoration: none; cursor: pointer;">' +
        ' <i class="fa fa-1x fa-trash"></i>' +
        ' </a>' +
        '</div>' +
        '<div id="optionsAutre' + element.id + '"' +
        ' style="display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px;">' +
        '<span style="' + chipStyle() + '" title="Afficher / masquer la couche">' +
        ' <a href="#" id="visAutre' + element.id + '"' +
        ' style="color: #676a6c; padding: 1px; text-decoration: none; cursor: pointer;">' +
        ' <i id="fa' + str + element.id + '" class="fa fa-1x fa-eye"></i>' +
        ' </a>' +
        ' ' + libelle +
        '</span>' +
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
    $('#cpo' + id + '').colorpicker({ color: '#f8ac59' }).on('changeColor', function (e) {
        changeAireColor(name, e.color.toString('hex'));
        /** l'encart prend la nouvelle couleur : bordure, pastille, pinceau */
        $('#autrecouche' + id).css({ 'border-left-color': e.color.toString('hex') });
        $('#dotAutre' + id).css({ 'background': e.color.toString('hex') });
        $('#cpo' + id).css({ 'color': e.color.toString('hex') });
    });
    /* la chip entière est cliquable, comme pour les aires des appellations */
    bindChip(id, "visAutre" + id, fa, str);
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
