// Harta de bază: date OpenStreetMap prin OpenFreeMap, desenate în culorile site-ului, ca semnele tactice să iasă în față.
const T = {
  zi: { fond: '#eef0ee', oras: '#e6e9e8', ind: '#e0e3e4', iarba: '#dde8d6', padure: '#cbdcc5', apa: '#b3cfe8', rau: '#8fb9de', cl: '#cdd3d7', clc: '#a4aeb5', dr: '#ffffff', drc: '#b9c2c8', mare: '#ffefbd', marec: '#c9b06a', cale: '#94a0a8', tren: '#7f8b93', tx: '#26323a', tx2: '#55636c', h: '#ffffff', nr: '#5b6972', lim: '#98a3aa', apat: '#2b5f92', ext: '#c3cad0' },
  noapte: { fond: '#10171b', oras: '#151d22', ind: '#1a2328', iarba: '#14231a', padure: '#13291c', apa: '#12314c', rau: '#1b466c', cl: '#26323a', clc: '#43535d', dr: '#3b4a54', drc: '#0a0f12', mare: '#5b5030', marec: '#0a0f12', cale: '#4e5e69', tren: '#5b6a74', tx: '#d5dee3', tx2: '#9fadb5', h: '#0b1013', nr: '#93a2ab', lim: '#54636d', apat: '#8cc2ff', ext: '#31404a' },
};
const z = (...p) => ['interpolate', ['exponential', 1.5], ['zoom'], ...p];
const cls = (...c) => ['match', ['get', 'class'], c, true, false];
const F = ['700 Sofia Sans'], F5 = ['550 Sofia Sans'], FC = ['750 Sofia Sans Condensed'];

export function stil(tema, baza) {
  const c = T[tema === 'noapte' ? 'noapte' : 'zi'], v = b => ({ visibility: b.split(' ').includes(baza) ? 'visible' : 'none' }), H = 'harta', S = 'satelit', nume = ['coalesce', ['get', 'name'], ['get', 'name:latin']];
  const om = (id, type, layer, filter, paint, o = {}) => ({ id, type, source: 'om', 'source-layer': layer, ...(filter ? { filter } : {}), paint, metadata: { b: o.b || H }, ...o.l, layout: { ...v(o.b || H), ...(o.layout || {}) } });
  const linie = ['all', ['==', ['geometry-type'], 'LineString'], ['!=', ['get', 'brunnel'], 'tunnel']];
  const MARI = ['motorway', 'trunk', 'primary'], MED = ['secondary', 'tertiary'], MICI = ['minor', 'service', 'track', 'busway', 'raceway'], rot = { 'line-cap': 'round', 'line-join': 'round' };
  const halo = { 'text-color': baza === S ? '#fff' : c.tx, 'text-halo-color': baza === S ? 'rgba(0,0,0,.75)' : c.h, 'text-halo-width': 1.6 };
  return {
    version: 8, glyphs: 'litere://{fontstack}/{range}',
    sources: {
      om: { type: 'vector', url: 'https://tiles.openfreemap.org/planet', attribution: '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' },
      sat: { type: 'raster', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 18, attribution: 'Imagini © Esri, Maxar, Earthstar Geographics' },
      relief: { type: 'raster-dem', tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], tileSize: 256, maxzoom: 14, encoding: 'terrarium', attribution: 'Relief: Mapzen, AWS' },
      relief2: { type: 'raster-dem', tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], tileSize: 256, maxzoom: 14, encoding: 'terrarium' },
    },
    layers: [
      { id: 'fond', type: 'background', paint: { 'background-color': baza === 'foaie' ? (tema === 'noapte' ? '#12191d' : '#ffffff') : c.fond } },
      om('oras', 'fill', 'landuse', cls('residential', 'suburb', 'neighbourhood', 'commercial', 'retail'), { 'fill-color': c.oras }),
      om('ind', 'fill', 'landuse', cls('industrial', 'garages', 'railway', 'quarry', 'military'), { 'fill-color': c.ind }),
      om('iarba', 'fill', 'landcover', cls('grass', 'farmland', 'wetland'), { 'fill-color': c.iarba, 'fill-opacity': .7 }), om('parc', 'fill', 'park', null, { 'fill-color': c.iarba, 'fill-opacity': .6 }), om('padure', 'fill', 'landcover', cls('wood'), { 'fill-color': c.padure }),
      om('apa', 'fill', 'water', ['!=', ['get', 'brunnel'], 'tunnel'], { 'fill-color': c.apa }), om('rau', 'line', 'waterway', ['!=', ['get', 'brunnel'], 'tunnel'], { 'line-color': c.rau, 'line-width': z(9, .8, 14, 2, 18, 6) }),
      { id: 'sat', type: 'raster', source: 'sat', metadata: { b: S }, layout: v(S), paint: { 'raster-fade-duration': 150 } },
      om('cl', 'fill', 'building', null, { 'fill-color': c.cl, 'fill-outline-color': c.clc }, { l: { minzoom: 13 } }), om('cls', 'line', 'building', null, { 'line-color': '#fff', 'line-opacity': .55, 'line-width': 1 }, { b: S, l: { minzoom: 15 } }),
      om('cale', 'line', 'transportation', ['all', linie, cls('path', 'pedestrian')], { 'line-color': c.cale, 'line-width': z(13, .6, 16, 1.4, 20, 5), 'line-dasharray': [2.5, 1.6] }, { l: { minzoom: 13 } }),
      om('drc1', 'line', 'transportation', ['all', linie, cls(...MICI)], { 'line-color': c.drc, 'line-width': z(12, .8, 14, 3, 17, 13, 19, 42, 21, 160) }, { layout: rot, l: { minzoom: 12 } }), om('drc2', 'line', 'transportation', ['all', linie, cls(...MED)], { 'line-color': c.drc, 'line-width': z(9, 1, 14, 5.5, 17, 18, 19, 54, 21, 200) }, { layout: rot, l: { minzoom: 9 } }), om('drc3', 'line', 'transportation', ['all', linie, cls(...MARI)], { 'line-color': c.marec, 'line-width': z(6, 1.2, 10, 2.6, 14, 7.5, 17, 22, 19, 64, 21, 230) }, { layout: rot, l: { minzoom: 5 } }),
      om('dr1', 'line', 'transportation', ['all', linie, cls(...MICI)], { 'line-color': c.dr, 'line-width': z(12, .4, 14, 1.8, 17, 10.5, 19, 38, 21, 154) }, { layout: rot, l: { minzoom: 12 } }), om('dr2', 'line', 'transportation', ['all', linie, cls(...MED)], { 'line-color': c.dr, 'line-width': z(9, .4, 14, 4, 17, 15.5, 19, 50, 21, 194) }, { layout: rot, l: { minzoom: 9 } }), om('dr3', 'line', 'transportation', ['all', linie, cls(...MARI)], { 'line-color': c.mare, 'line-width': z(6, .6, 10, 1.6, 14, 5.8, 17, 19, 19, 60, 21, 224) }, { layout: rot, l: { minzoom: 5 } }),
      om('tren', 'line', 'transportation', ['all', linie, cls('rail', 'transit')], { 'line-color': c.tren, 'line-width': z(10, .8, 14, 1.6, 18, 4) }), om('tren2', 'line', 'transportation', ['all', linie, cls('rail', 'transit')], { 'line-color': c.tren, 'line-width': z(13, 3, 16, 7, 19, 14), 'line-dasharray': [.18, 2.4] }, { l: { minzoom: 13 } }),
      om('drs', 'line', 'transportation', ['all', linie, cls(...MARI, ...MED, ...MICI)], { 'line-color': '#fff', 'line-opacity': .3, 'line-width': z(10, .6, 14, 1.4, 18, 3) }, { b: S }),
      om('lim', 'line', 'boundary', ['<=', ['get', 'admin_level'], 6], { 'line-color': c.lim, 'line-width': z(6, .7, 12, 1.6), 'line-dasharray': [4, 2] }),
      { id: 'umbre', type: 'hillshade', source: 'relief2', layout: { visibility: 'none' }, paint: { 'hillshade-exaggeration': .28, 'hillshade-shadow-color': tema === 'noapte' ? '#000' : '#41505a', 'hillshade-highlight-color': tema === 'noapte' ? '#33424b' : '#fff' } },
      { ...om('cl3', 'fill-extrusion', 'building', ['!=', ['get', 'hide_3d'], true], { 'fill-extrusion-color': baza === S ? '#dfe4e7' : c.ext, 'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 5], 'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0], 'fill-extrusion-opacity': .92, 'fill-extrusion-vertical-gradient': true }, { l: { minzoom: 13.5 } }), layout: { visibility: 'none' }, metadata: {} },
      om('t-str', 'symbol', 'transportation_name', null, { ...halo, 'text-color': baza === S ? '#fff' : c.tx }, { b: 'harta satelit', l: { minzoom: 13.5 }, layout: { 'symbol-placement': 'line', 'text-field': ['coalesce', ['get', 'name'], ['get', 'ref']], 'text-font': FC, 'text-size': z(13, 12, 16, 15, 19, 19), 'text-max-angle': 38, 'symbol-spacing': 320 } }),
      om('t-nr', 'symbol', 'housenumber', null, { ...halo, 'text-color': baza === S ? '#fff' : c.nr }, { b: 'harta satelit', l: { minzoom: 16.5 }, layout: { 'text-field': ['get', 'housenumber'], 'text-font': F5, 'text-size': z(16.5, 11, 19, 15) } }),
      om('t-poi', 'symbol', 'poi', cls('hospital', 'fire_station', 'police', 'school', 'college', 'fuel', 'town_hall', 'railway', 'place_of_worship', 'stadium', 'lodging', 'castle', 'museum'), { ...halo, 'text-color': baza === S ? '#fff' : c.tx2 }, { b: 'harta satelit', l: { minzoom: 15 }, layout: { 'text-field': nume, 'text-font': F5, 'text-size': 13, 'text-max-width': 8, 'symbol-sort-key': ['match', ['get', 'class'], ['hospital', 'fire_station', 'police', 'fuel'], 0, ['school', 'college'], 1, 2] } }),
      om('t-apa', 'symbol', 'waterway', ['has', 'name'], { ...halo, 'text-color': baza === S ? '#d9ecff' : c.apat }, { b: 'harta satelit', l: { minzoom: 12 }, layout: { 'symbol-placement': 'line', 'text-field': nume, 'text-font': F5, 'text-size': 13, 'symbol-spacing': 420 } }),
      om('t-loc', 'symbol', 'place', cls('city', 'town', 'village', 'suburb', 'quarter', 'neighbourhood', 'hamlet', 'locality', 'isolated_dwelling'), halo, { b: 'harta satelit', l: { maxzoom: 16.5 }, layout: { 'text-field': nume, 'text-font': F, 'text-size': ['interpolate', ['linear'], ['zoom'], 8, ['match', ['get', 'class'], 'city', 17, 'town', 14, 11], 14, ['match', ['get', 'class'], 'city', 26, 'town', 23, 'village', 18, 14]], 'text-max-width': 8, 'symbol-sort-key': ['get', 'rank'] } }),
    ],
  };
}
export const F_SEMN = F, F_LINIE = FC;
