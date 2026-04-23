// map.js — MapLibre GL JS interactive wildfire globe (no API key needed)

function initMap() {
    const container = document.getElementById('globe-container');
    if (!container) return;

    // Tooltip element
    const tooltip = document.createElement('div');
    tooltip.className = 'map-tooltip';
    document.body.appendChild(tooltip);

    const map = new maplibregl.Map({
        container: 'globe-container',
        style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
        center: [-40, 20],
        zoom: 1.5,
        pitch: 0,
        attributionControl: false
    });

    // Disable default rotation to use our own
    map.dragRotate.disable();
    map.touchZoomRotate.disableRotation();

    let isSpinning = true;
    let activeToggle = 'all'; // Track current filter

    map.on('load', () => {
        // --- DATA SOURCES ---
        map.addSource('wildfire-zones', {
            type: 'geojson',
            data: 'assets/data/wildfire-zones.geojson'
        });

        map.addSource('fire-incidents', {
            type: 'geojson',
            data: 'assets/data/fire-incidents.json'
        });

        map.addSource('protected-zones', {
            type: 'geojson',
            data: { type: 'FeatureCollection', features: [] }
        });

        map.addSource('search-marker', {
            type: 'geojson',
            data: { type: 'FeatureCollection', features: [] }
        });

        // --- LAYERS ---

        // Risk zone fills
        map.addLayer({
            id: 'risk-zones-fill',
            type: 'fill',
            source: 'wildfire-zones',
            paint: {
                'fill-color': '#FF5B1F',
                'fill-opacity': [
                    'interpolate', ['linear'], ['zoom'],
                    1, 0.25,
                    5, 0.45
                ]
            }
        });

        // Risk zone borders
        map.addLayer({
            id: 'risk-zones-line',
            type: 'line',
            source: 'wildfire-zones',
            paint: {
                'line-color': '#FF5B1F',
                'line-width': 1,
                'line-opacity': 0.6
            }
        });

        // Active fire outer glow
        map.addLayer({
            id: 'active-fires-glow',
            type: 'circle',
            source: 'fire-incidents',
            paint: {
                'circle-radius': 12,
                'circle-color': '#E63946',
                'circle-opacity': 0.15,
                'circle-blur': 1
            }
        });

        // Active fire dots
        map.addLayer({
            id: 'active-fires',
            type: 'circle',
            source: 'fire-incidents',
            paint: {
                'circle-radius': 5,
                'circle-color': '#E63946',
                'circle-opacity': 0.9,
                'circle-stroke-width': 1.5,
                'circle-stroke-color': 'rgba(255,255,255,0.6)'
            }
        });

        // Protected zone ring
        map.addLayer({
            id: 'protected-ring',
            type: 'circle',
            source: 'protected-zones',
            paint: {
                'circle-radius': 30,
                'circle-color': 'transparent',
                'circle-stroke-width': 3,
                'circle-stroke-color': '#6FCF97',
                'circle-opacity': 0.8
            }
        });

        // Search marker
        map.addLayer({
            id: 'search-marker-layer',
            type: 'circle',
            source: 'search-marker',
            paint: {
                'circle-radius': 8,
                'circle-color': '#ffffff',
                'circle-stroke-width': 3,
                'circle-stroke-color': '#0A0F1C'
            }
        });

        // --- HOVER TOOLTIPS ---
        map.on('mouseenter', 'risk-zones-fill', (e) => {
            map.getCanvas().style.cursor = 'pointer';
            map.setPaintProperty('risk-zones-fill', 'fill-opacity', 0.55);
            if (e.features.length) {
                const p = e.features[0].properties;
                tooltip.innerHTML = `<strong>${p.name}</strong><br><span style="opacity:.7">Pop at risk: ${p.population}</span><br><span style="opacity:.7">Recent fires: ${p.recent_fires}</span>`;
                tooltip.style.opacity = '1';
            }
        });

        map.on('mousemove', 'risk-zones-fill', (e) => {
            tooltip.style.left = (e.originalEvent.pageX + 14) + 'px';
            tooltip.style.top = (e.originalEvent.pageY + 14) + 'px';
        });

        map.on('mouseleave', 'risk-zones-fill', () => {
            map.getCanvas().style.cursor = '';
            map.setPaintProperty('risk-zones-fill', 'fill-opacity', 0.35);
            tooltip.style.opacity = '0';
        });

        // --- FIRE DOT PULSE ANIMATION ---
        let pulseGrowing = true;
        let pulseRadius = 5;
        function pulseFires() {
            pulseRadius += pulseGrowing ? 0.06 : -0.06;
            if (pulseRadius > 7) pulseGrowing = false;
            if (pulseRadius < 5) pulseGrowing = true;
            if (map.getLayer('active-fires')) {
                map.setPaintProperty('active-fires', 'circle-radius', pulseRadius);
            }
            requestAnimationFrame(pulseFires);
        }
        pulseFires();

        // --- AUTO PAN (slow drift) ---
        function spinGlobe() {
            if (isSpinning && map.getZoom() < 4) {
                const center = map.getCenter();
                center.lng -= 0.03;
                map.setCenter(center);
            }
            requestAnimationFrame(spinGlobe);
        }
        spinGlobe();

        // Pause spin on user interaction
        ['mousedown', 'touchstart', 'wheel'].forEach(evt => {
            map.on(evt, () => { isSpinning = false; });
        });

        // --- TOGGLE PILLS ---
        document.querySelectorAll('.toggle-pill').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.toggle-pill').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const type = btn.dataset.type;
                activeToggle = type;

                if (map.getLayer('risk-zones-fill')) {
                    if (type === 'residential') {
                        map.setFilter('risk-zones-fill', null);
                        map.setFilter('risk-zones-line', null);
                    } else if (type === 'construction') {
                        // Demo: just show one area for construction
                        map.setFilter('risk-zones-fill', ['==', ['get', 'name'], 'Santa Monica Mtns']);
                        map.setFilter('risk-zones-line', ['==', ['get', 'name'], 'Santa Monica Mtns']);
                    } else if (type === 'hoa') {
                        // Demo: just show another area for HOA
                        map.setFilter('risk-zones-fill', ['==', ['get', 'name'], 'Malibu Canyon']);
                        map.setFilter('risk-zones-line', ['==', ['get', 'name'], 'Malibu Canyon']);
                    }
                }
            });
        });

        // Default: show all zones
        if (map.getLayer('risk-zones-fill')) {
            map.setFilter('risk-zones-fill', null);
            map.setFilter('risk-zones-line', null);
        }
    });

    // Handle source load errors gracefully
    map.on('error', (e) => {
        if (e.error && e.error.status === 0) {
            console.warn('Map data source failed to load (likely file:// protocol). Serving from a local server will fix this.');
        }
    });

    // --- SEARCH & GEOCODING ---
    const searchForm = document.getElementById('map-search-form');
    const searchInput = document.getElementById('map-search-input');
    const suggestionsList = document.getElementById('search-suggestions');
    const infoCard = document.getElementById('risk-info-card');
    let debounceTimer;

    searchInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        const q = e.target.value.trim();
        if (q.length < 3) { suggestionsList.style.display = 'none'; return; }

        debounceTimer = setTimeout(async () => {
            try {
                const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=5`);
                const data = await res.json();
                suggestionsList.innerHTML = '';
                if (data.length) {
                    data.forEach(item => {
                        const li = document.createElement('li');
                        li.textContent = item.display_name;
                        li.addEventListener('click', () => selectLocation(item.lat, item.lon, item.display_name));
                        suggestionsList.appendChild(li);
                    });
                    suggestionsList.style.display = 'block';
                } else {
                    suggestionsList.style.display = 'none';
                }
            } catch (err) { console.error('Geocoding failed', err); }
        }, 400);
    });

    document.addEventListener('click', (e) => {
        if (!searchInput.contains(e.target) && !suggestionsList.contains(e.target))
            suggestionsList.style.display = 'none';
    });

    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (suggestionsList.children.length > 0) suggestionsList.children[0].click();
    });

    function selectLocation(lat, lon, name) {
        searchInput.value = name.split(',')[0];
        suggestionsList.style.display = 'none';
        isSpinning = false;

        const lngLat = [parseFloat(lon), parseFloat(lat)];

        // Place search marker
        map.getSource('search-marker').setData({
            type: 'Feature',
            geometry: { type: 'Point', coordinates: lngLat }
        });

        // Cinematic fly-to
        map.flyTo({
            center: lngLat,
            zoom: 10,
            pitch: 50,
            bearing: 30,
            duration: 2500,
            essential: true
        });

        // Show risk card after flight
        setTimeout(() => calculateAndDisplayRisk(lngLat), 2600);
    }

    function calculateAndDisplayRisk(lngLat) {
        infoCard.classList.add('visible');

        let risk = 1;
        const lon = lngLat[0], lat = lngLat[1];

        if ((lon > -125 && lon < -110 && lat > 32 && lat < 49) ||
            (lon > 110 && lon < 155 && lat < -10 && lat > -45) ||
            (lon > -10 && lon < 30 && lat > 35 && lat < 45)) {
            risk = Math.floor(Math.random() * 3) + 8;
        } else if (Math.random() > 0.5) {
            risk = Math.floor(Math.random() * 4) + 4;
        } else {
            risk = Math.floor(Math.random() * 3) + 1;
        }

        const scoreText = document.getElementById('risk-score-text');
        const gaugeFill = document.getElementById('gauge-fill');
        let cur = 0;
        const iv = setInterval(() => {
            cur += 0.5;
            if (cur >= risk) { cur = risk; clearInterval(iv); }
            scoreText.textContent = cur.toFixed(1);
            gaugeFill.style.strokeDashoffset = 283 - (283 * cur / 10);
            gaugeFill.style.stroke = cur >= 8 ? '#E63946' : cur >= 5 ? '#FF5B1F' : '#6FCF97';
        }, 50);

        document.getElementById('stat-incidents').textContent = Math.floor(Math.random() * 20 + risk * 5);
        document.getElementById('stat-distance').textContent = Math.floor(Math.random() * 50 + (11 - risk) * 10) + ' km';
    }

    // --- JOIN WAITLIST (green protected ring) ---
    document.getElementById('btn-join-protected').addEventListener('click', () => {
        const src = map.getSource('search-marker');
        if (!src) return;
        const data = src._data || src.serialize().data;
        if (!data || !data.geometry) return;

        map.getSource('protected-zones').setData({
            type: 'FeatureCollection',
            features: [data]
        });

        // Animate expanding ring
        let r = 10;
        function expandRing() {
            r += 1;
            if (r > 80) return;
            map.setPaintProperty('protected-ring', 'circle-radius', r);
            map.setPaintProperty('protected-ring', 'circle-stroke-opacity', 1 - (r / 80));
            requestAnimationFrame(expandRing);
        }
        expandRing();
    });
}
