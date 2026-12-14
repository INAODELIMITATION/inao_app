/**
 * @file Initializer 
 * @author Jean Roger NIGOUMI Guiala <mail@jrking-dev.com>
 * @module Initializer 
 */

/**
 * chargement des variables générale et des fonctions qui vont etre utilisé par d'autres pages JS
 */

var extent = [-20037508.34, -20037508.34, 20037508.34, 20037508.34];
var zoom = 6;
var proj3857 = ol.proj.get('EPSG:3857'); //recupération de la projection
proj3857.setExtent(extent);
var projectionExtent = proj3857.getExtent(); //recupération de l'étendu de la projection 
var variable = 21;
var resolutions = new Array(variable);
var matrixIds = new Array(variable);
var maxResolution = ol.extent.getWidth(projectionExtent) / 256; //recupérationd es résolutions
for (var i = 0; i < variable; ++i) {
  matrixIds[i] = 'EPSG:3857:' + i;
  resolutions[i] = parseFloat((maxResolution) / Math.pow(2, i));
}
//setup source couche qui va etre utilisé pour toute les aire parcellaires
var sourceL = new ol.source.VectorTile({
  tilePixelRatio: 1,
  format: new ol.format.MVT(),
  tileGrid: ol.tilegrid.createXYZ({
    extent: extent,
    resolutions: resolutions,
    origin: ol.extent.getTopLeft(projectionExtent),

  }),
  url: 'https://geoserver.sig-inao.fr/geoserver/gwc/service/tms/1.0.0/inao:aire_parcellaire@WebMercatorQuad@pbf/{z}/{x}/{-y}.pbf',
  crossOrigin: 'anonymous',
});
var view = new ol.View({
  projection: "EPSG:3857",
  center: [273516,5876918], //coord en 3857
  minZoom: 1.5,
  //maxZoom: 14,
  zoom: zoom
});
/**
 * Déclaration de la carte ici, ol::Map
 */
var map = new ol.Map({
  target: 'map',
  renderer: 'canvas', //canvas,WebGL,DOM
  view: view,
});

var compteur = false; //compteur pour activer désactiver mesure


var
  vectorSource = new ol.source.Vector(),
  vectorLayer = new ol.layer.Vector({
    source: vectorSource,
    opacity: 1,
  });

map.addLayer(vectorLayer);

var iconStyle = new ol.style.Style({
  image: new ol.style.Icon({
    anchor: [0.5, 32],
    anchorXUnits: 'fraction',
    anchorYUnits: 'pixels',
    opacity: 1,
    src: '/images/marker.png'
  })
});

function addMarker(coordinate) {
  vectorSource.clear();
  let feature = new ol.Feature(
    new ol.geom.Point(coordinate)
  );
  feature.setStyle(iconStyle);
  vectorSource.addFeature(feature);
}

function mapOnClick(evt) {

  addMarker(evt.coordinate);
  makeAppelList(map.getCoordinateFromPixel(evt.pixel));
}


map.on("singleclick", mapOnClick);


/* ==========================================================================
 * OUTIL DE MESURE D'AIRE (activé)
 * CALCUL : aire géodésique en WGS84 (ol.Sphere sur l'ellipsoïde), précise
 * en m². polygon.getArea() en EPSG:3857 serait faux d'un facteur 1/cos²(lat),
 * soit ~2,0 en France (distortion Web Mercator).
 * ========================================================================== */

// couche de dessin de la mesure
var source = new ol.source.Vector();

var vector = new ol.layer.Vector({
  source: source,
  opacity: 1,
  zindex: 100,
  style: new ol.style.Style({
    fill: new ol.style.Fill({
      color: 'rgba(255, 165, 0, 0.4)'
    }),
    stroke: new ol.style.Stroke({
      color: '#ffa500',
      width: 3
    }),
    image: new ol.style.Circle({
      radius: 7,
      fill: new ol.style.Fill({
        color: '#ffa500'
      })
    })
  })
});

// calcul géodésique : ol.Sphere.getArea est une méthode STATIQUE dans OpenLayers 4.x
// (elle calcule l'aire sphérique sur le rayon donné, ici l'ellipsoïde WGS84)

// Currently drawn feature.
var sketch;

// The help tooltip element.
var helpTooltipElement;

// Overlay to show the help messages.
var helpTooltip;

// The measure tooltip element.
var measureTooltipElement;

// Overlay to show the measurement.
var measureTooltip;

// Message to show when the user is drawing a polygon.
var continuePolygonMsg = 'Cliquer pour ajouter un sommet, clic droit pour finaliser l’aire';


var pointerMoveHandler = function (evt) {

  if (evt.dragging) {
    return;
  }
  var helpMsg = 'Cliquer pour poser le premier sommet de l’aire';
  var tooltipCoord = evt.coordinate;

  if (sketch) {
    var output;
    var geom = (sketch.getGeometry());
    if (geom instanceof ol.geom.Polygon) {

      output = formatArea(geom);
      helpMsg = continuePolygonMsg;
      tooltipCoord = geom.getInteriorPoint().getCoordinates();
    }
    measureTooltipElement.innerHTML = output;
    measureTooltip.setPosition(tooltipCoord);
  }

  helpTooltipElement.innerHTML = helpMsg;
  helpTooltip.setPosition(evt.coordinate);
};


var type = "Polygon";
var draw = new ol.interaction.Draw({
  source: source,
  type: (type),
  style: new ol.style.Style({
    fill: new ol.style.Fill({
      color: 'rgba(255, 255, 255, 0.4)'
    }),
    stroke: new ol.style.Stroke({
      color: 'rgba(0, 0, 0, 1)',
      lineDash: [10, 10],
      width: 2
    }),
    image: new ol.style.Circle({
      radius: 5,
      stroke: new ol.style.Stroke({
        color: 'rgba(0, 0, 0, 0.7)'
      }),
      fill: new ol.style.Fill({
        color: 'rgba(255, 255, 255, 0.4)'
      })
    })
  })
});


// Finalise le polygone en cours au clic droit pendant la numérisation
function finalizeOnRightClick(evt) {
  if (sketch) {
    evt.originalEvent.preventDefault();
    draw.finishDrawing();
  }
}

function addInteraction() {
  map.un("singleclick", mapOnClick);

  createHelpTooltip();
  createMeasureTooltip();
  map.addInteraction(draw);
  // curseur en croix : on attend un clic pour poser un sommet
  map.getViewport().style.cursor = 'crosshair';
  // le clic droit finalise la numérisation
  map.on('contextmenu', finalizeOnRightClick);
  draw.on('drawstart',
    function (evt) {
      map.un("singleclick", mapOnClick);
      // set sketch
      sketch = evt.feature;
    }, this);
  map.on('pointermove', pointerMoveHandler);
  draw.on('drawend',
    function (evt) {
      measureTooltipElement.className = 'tooltip tooltip-static';
      measureTooltip.setOffset([0, -7]);
      // rappel de suppression dans l'infobulle
      measureTooltipElement.innerHTML += '<br /><small><i>Cliquez sur l’icône corbeille pour supprimer les calculs d’aire</i></small>';
      // unset sketch
      sketch = null;
      // unset tooltip so that a new one can be created
      measureTooltipElement = null;
      createMeasureTooltip();
    }, this);

}
map.addLayer(vector);
vector.setZIndex(100);

// Creates a new help tooltip
function createHelpTooltip() {
  if (helpTooltipElement) {
    helpTooltipElement.parentNode.removeChild(helpTooltipElement);
  }
  helpTooltipElement = document.createElement('div');
  helpTooltipElement.className = 'tooltip-help';
  helpTooltip = new ol.Overlay({
    element: helpTooltipElement,
    offset: [15, 0],
    positioning: 'center-left'
  });
  map.addOverlay(helpTooltip);
}


// Creates a new measure tooltip
function createMeasureTooltip() {
  if (measureTooltipElement) {
    measureTooltipElement.parentNode.removeChild(measureTooltipElement);
  }
  measureTooltipElement = document.createElement('div');
  measureTooltipElement.className = 'tooltip tooltip-measure';
  measureTooltip = new ol.Overlay({
    element: measureTooltipElement,
    offset: [0, -15],
    positioning: 'bottom-center'
  });
  map.addOverlay(measureTooltip);
}


// Calcul de l'aire : GÉODÉSIQUE en WGS84, précis en m².
// On clone le polygone (transform modifie la géométrie) puis on le
// transforme de la projection de la carte (3857) vers EPSG:4326.
// Aire sphérique calculée par la formule de Chamberlain & Duquette
// (même algorithme que turf.js), en pur JS : indépendant de la
// version d'OpenLayers et de la distortion de Web Mercator.
var EARTH_RADIUS = 6371008.8; // rayon moyen terrestre (m)
var rad = function (deg) { return deg * Math.PI / 180; };

// aire d'un anneau [ [lon,lat], ... ] en degrés WGS84 -> m²
function ringArea(coords) {
  var total = 0;
  if (coords.length > 2) {
    for (var i = 0; i < coords.length; i++) {
      var p1 = coords[i];
      var p2 = coords[(i + 1) % coords.length];
      var p3 = coords[(i + 2) % coords.length];
      total += (rad(p3[0]) - rad(p1[0])) * Math.sin(rad(p2[1]));
    }
    total = total * EARTH_RADIUS * EARTH_RADIUS / 2;
  }
  return Math.abs(total);
}

var formatArea = function (polygon) {
  var sourceProj = map.getView().getProjection(); // EPSG:3857
  var geom = polygon.clone().transform(sourceProj, 'EPSG:4326'); // WGS84
  var rings = geom.getCoordinates(); // [anneau extérieur, trous...]
  var area = ringArea(rings[0]);
  for (var r = 1; r < rings.length; r++) {
    area -= ringArea(rings[r]); // on retranche les trous
  }
  area = Math.abs(area);
  var output;
  if (area > 10000) {
    // en hectares au dessus de 10 000 m²
    output = (Math.round(area / 10000 * 100) / 100) + ' ' + 'ha';
  } else {
    output = (Math.round(area * 100) / 100) + ' ' + 'm<sup>2</sup>';
  }
  return output;
};

function supprimeurOnclick(evt) {
  $("#popup").css("display", "none");
  source.clear();
  vectorSource.clear();
  map.removeInteraction(draw);
  map.removeOverlay(helpTooltip);
  map.un('contextmenu', finalizeOnRightClick);
  map.getViewport().style.cursor = '';
  $(".tooltip-static").detach();

  map.on("singleclick", mapOnClick);
  compteur = false;
  $("#listappel").css("display", "none");
}

function mesureurOnclick(evt) {
  if (!compteur) {

    addInteraction();
  }
  else {
    map.removeOverlay(helpTooltip);
    map.removeInteraction(draw);
    map.un('contextmenu', finalizeOnRightClick);
    map.getViewport().style.cursor = '';
    map.on("singleclick", mapOnClick);

  }
  compteur = !compteur;
}
