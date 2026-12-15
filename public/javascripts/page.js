/**
 * @file fichier de lancement de l'application événement)
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @version 1.0.0
 * @module page 
 */



var clicked = 0;

window.addEventListener('beforeunload', (event) => {
    event.returnValue = `Are you sure you want to leave?`;
});

$(document).ready(() => {

    /**config geoportail */
    //GeoportailConfig();
    initialisation();
    $("#searchChooser").val('empty');
    /**affiche les boutons pour dessiner et supprimer */
    showMapButtons();
    /**fonction pour fermer la liste des appellations */
    closeList();


    $("#mesureur").on('click', mesureurOnclick);

    $("#supprimeur").on('click', supprimeurOnclick);

    /**outils d'interrogation au clic : choix du type d'aire à interroger */
    $("#btnAiresParcellaires").on('click', () => loadAiresByType(2));
    $("#btnAiresGeographiques").on('click', () => loadAiresByType(1));
    $("#btnAiresAPI").on('click', () => loadAiresByType(3));

    /**affiche et masque le popup (commune parcelle ) recherche avancée */
    hidePopup();
    //comment

    /**gestion liste des couches modifiable jquery */
    list();
    let libelle = [];
    /**formulaire recherche appellation */
    $('#search,#searchM').typeahead({
        minLength: 3,
        items: 18,
        source: function (query, result) {
            ajaxSearch(query, data => {
                result($.map(data, function (item) {
                    libelle[item.lbl_aire.trim()] = item.id_aire;
                    return item.lbl_aire.trim();
                }));
            });
        },
        matcher:  ()=> { return true; },

        updater:  (item)=> {
            let data = makeappelData(item,libelle);
            addRequest(data.id_aire);
            createAndSaveAppellation(data);
            libelle = [];
        }
    });


    enableDisableInteract();


    $("#searchChooser").change(function () {
        let option = $(this).val();
        formLoader(option);
        /* le curseur se place directement dans le champ commune, prêt à saisir */
        if (option === "commune" || option === "parcelle") {
            setTimeout(function () {
                $("#communeS").focus();
            }, 50);
        }
        /**formulaire recherche commune */
        $('#communeS').typeahead({
            minLength: 3,
            items: 15,
            source:  (query, result)=> {
                ajaxCommune(query,data=>{
                    result($.map(data, function (item) {
                        return '' + item.code_insee + '-' + (item.commune).trim();
                    }));
                });
            },
            /* comparaison insensible à la casse, aux accents et aux séparateurs :
               « montceau les mines » retrouve « 71306-Montceau-les-Mines » */
            matcher: function (item) {
                return normaliserTexte(item).indexOf(normaliserTexte(this.query)) !== -1;
            },
            updater: function (item) {
                Resarch(option, item);
            }
        });
    });
});

/**
 * Normalise un texte pour la comparaison : minuscules, sans accent,
 * sans séparateurs (espaces, tirets, apostrophes).
 * @param {string} s le texte à normaliser
 */
function normaliserTexte(s) {
    return String(s || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '');
}



function enableDisableInteract() {

    var dragPan, mousezoom;

    map.getInteractions().forEach(function (interaction) {
        if (interaction instanceof ol.interaction.DragPan) {
            dragPan = interaction;
        }
        if (interaction instanceof ol.interaction.MouseWheelZoom) {
            mousezoom = interaction;
        }

    }, this);

    $("#popup,#mesureur").on('mouseover', function () {

        if (dragPan) {
            map.removeInteraction(dragPan);

        }
        if (mousezoom) {
            map.removeInteraction(mousezoom);
        }
        map.un("dblclick", mapOnClick);
        map.un("singleclick", showDblclickHint);

    });
    // Re-enable dragging when user's cursor leaves the element
    $("#popup,#mesureur").on('mouseout', function () {
        map.addInteraction(dragPan);
        map.addInteraction(mousezoom);

        map.on("dblclick", mapOnClick);
        map.on("singleclick", showDblclickHint);

    });


}
