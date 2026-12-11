// Map tiles come from OpenFreeMap (free, no API key needed) and are drawn with MapLibre GL.
const map = new maplibregl.Map({
  container: 'map',
  style: 'https://tiles.openfreemap.org/styles/positron',
  center: [-96.8, 32.783],
  zoom: 13.2
});
map.addControl(new maplibregl.NavigationControl());

// A neutral sightseeing route between well-known public landmarks in downtown Dallas.
const stops = [
  { name: 'Union Station',            lngLat: [-96.8089, 32.7757] },
  { name: 'Dealey Plaza',             lngLat: [-96.8083, 32.7787] },
  { name: 'Old Red Museum',           lngLat: [-96.8058, 32.7799] },
  { name: 'Pegasus Plaza',            lngLat: [-96.7992, 32.7794] },
  { name: 'Main Street Garden',       lngLat: [-96.7985, 32.7810] },
  { name: 'Nasher Sculpture Center',  lngLat: [-96.7993, 32.7881] },
  { name: 'Klyde Warren Park',        lngLat: [-96.8017, 32.7893] }
];

// Draw the route line and a small dot at every stop.
map.on('load', () => {
  map.addSource('route', {
    type: 'geojson',
    data: { type: 'Feature', geometry: { type: 'LineString', coordinates: stops.map(s => s.lngLat) } }
  });
  map.addLayer({
    id: 'route', type: 'line', source: 'route',
    paint: { 'line-color': '#1f4fa3', 'line-width': 4, 'line-opacity': 0.7 }
  });
});
stops.forEach(s => {
  new maplibregl.Marker({ color: '#1f4fa3', scale: 0.6 })
    .setLngLat(s.lngLat)
    .setPopup(new maplibregl.Popup({ offset: 20 }).setText(s.name))
    .addTo(map);
});

// The red marker is the "bus".
const bus = new maplibregl.Marker({ color: 'red' }).setLngLat(stops[0].lngLat).addTo(map);

let running = false;
function ride() {
  if (running) return;
  running = true;
  let leg = 0;
  let start = null;
  const legMs = 2500;

  function frame(ts) {
    if (start === null) start = ts;
    const t = Math.min((ts - start) / legMs, 1);
    const a = stops[leg].lngLat, b = stops[leg + 1].lngLat;
    bus.setLngLat([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    if (t < 1) {
      requestAnimationFrame(frame);
    } else if (leg + 2 < stops.length) {
      leg++;
      start = null;
      requestAnimationFrame(frame);
    } else {
      running = false;
    }
  }
  bus.setLngLat(stops[0].lngLat);
  requestAnimationFrame(frame);
}

document.getElementById('go').addEventListener('click', ride);
