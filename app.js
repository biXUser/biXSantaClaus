// Globale Variablen
let childrenData = [];
let giftMetadata = {};
const NORTH_POLE = { lat: 90, lon: 0, name: "Nordpol" };
const TIME_LIMIT_HOURS = 7;

// Konstanten für Kohle
const COAL_WEIGHT_KG = 0.2; // 200g
const COAL_VOLUME_M3 = 0.001; // 0.001 m³
const COAL_GIFT_NAME = "Kohle";

// Stadt-Koordinaten Lookup-Tabelle (für häufig verwendete europäische Städte)
const CITY_COORDINATES = {
    // Deutschland
    "berlin": { lat: 52.520008, lon: 13.404954 },
    "hamburg": { lat: 53.551086, lon: 9.993682 },
    "münchen": { lat: 48.137154, lon: 11.576124 },
    "munich": { lat: 48.137154, lon: 11.576124 },
    "köln": { lat: 50.937531, lon: 6.960279 },
    "cologne": { lat: 50.937531, lon: 6.960279 },
    "frankfurt": { lat: 50.110924, lon: 8.682127 },
    "stuttgart": { lat: 48.775846, lon: 9.182932 },
    "düsseldorf": { lat: 51.227741, lon: 6.773456 },
    "dusseldorf": { lat: 51.227741, lon: 6.773456 },
    "dortmund": { lat: 51.513400, lon: 7.465298 },
    "essen": { lat: 51.455643, lon: 7.011555 },
    "leipzig": { lat: 51.339695, lon: 12.373075 },
    "dresden": { lat: 51.050409, lon: 13.737262 },
    "bremen": { lat: 53.079296, lon: 8.801694 },
    "hannover": { lat: 52.375892, lon: 9.732010 },
    "hanover": { lat: 52.375892, lon: 9.732010 },
    "nürnberg": { lat: 49.452030, lon: 11.076750 },
    "nuremberg": { lat: 49.452030, lon: 11.076750 },

    // Österreich
    "wien": { lat: 48.208176, lon: 16.373819 },
    "vienna": { lat: 48.208176, lon: 16.373819 },
    "salzburg": { lat: 47.809490, lon: 13.055010 },
    "innsbruck": { lat: 47.268889, lon: 11.393889 },
    "graz": { lat: 47.070714, lon: 15.439504 },

    // Schweiz
    "zürich": { lat: 47.376887, lon: 8.541694 },
    "zurich": { lat: 47.376887, lon: 8.541694 },
    "genf": { lat: 46.204391, lon: 6.143158 },
    "geneva": { lat: 46.204391, lon: 6.143158 },
    "basel": { lat: 47.559601, lon: 7.588576 },
    "bern": { lat: 46.947456, lon: 7.451123 },

    // Weitere europäische Städte
    "prag": { lat: 50.075539, lon: 14.437800 },
    "prague": { lat: 50.075539, lon: 14.437800 },
    "amsterdam": { lat: 52.367573, lon: 4.904139 },
    "paris": { lat: 48.856614, lon: 2.352222 },
    "london": { lat: 51.507351, lon: -0.127758 },
    "rom": { lat: 41.902783, lon: 12.496366 },
    "rome": { lat: 41.902783, lon: 12.496366 },
    "madrid": { lat: 40.416775, lon: -3.703790 },
    "warschau": { lat: 52.229676, lon: 21.012229 },
    "warsaw": { lat: 52.229676, lon: 21.012229 },
    "kopenhagen": { lat: 55.676098, lon: 12.568337 },
    "copenhagen": { lat: 55.676098, lon: 12.568337 },
    "stockholm": { lat: 59.329323, lon: 18.068581 },
    "oslo": { lat: 59.913869, lon: 10.752245 },
    "helsinki": { lat: 60.169856, lon: 24.938379 },
    "dublin": { lat: 53.349805, lon: -6.260310 },
    "brüssel": { lat: 50.850340, lon: 4.351721 },
    "brussels": { lat: 50.850340, lon: 4.351721 },
    "lissabon": { lat: 38.722252, lon: -9.139337 },
    "lisbon": { lat: 38.722252, lon: -9.139337 },
    "athen": { lat: 37.983810, lon: 23.727539 },
    "athens": { lat: 37.983810, lon: 23.727539 },
    "budapest": { lat: 47.497912, lon: 19.040235 },
    "bukarest": { lat: 44.426767, lon: 26.102538 },
    "bucharest": { lat: 44.426767, lon: 26.102538 },
    "bratislava": { lat: 48.148598, lon: 17.107748 },
    "ljubljana": { lat: 46.056946, lon: 14.505751 },
    "zagreb": { lat: 45.815011, lon: 15.981919 },
    "belgrad": { lat: 44.786568, lon: 20.448922 },
    "belgrade": { lat: 44.786568, lon: 20.448922 },
    "sofia": { lat: 42.697708, lon: 23.321868 },
    "tallinn": { lat: 59.436961, lon: 24.753575 },
    "riga": { lat: 56.949649, lon: 24.105186 },
    "vilnius": { lat: 54.687157, lon: 25.279652 }
};

// Metadaten-CSV laden
let metadataLoaded = false;
document.getElementById('metadataFile').addEventListener('change', function(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const content = e.target.result;
            parseMetadataCSV(content);
        };
        reader.readAsText(file);
    }
});

// Kinder-CSV laden
let childrenLoaded = false;
document.getElementById('childrenFile').addEventListener('change', function(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const content = e.target.result;
            parseChildrenCSV(content);
        };
        reader.readAsText(file);
    }
});

// Metadaten-CSV parsen
function parseMetadataCSV(content) {
    try {
        const lines = content.trim().split('\n');
        if (lines.length < 2) {
            showError('Metadaten-CSV ist leer oder hat keine Daten.');
            return;
        }

        const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
        giftMetadata = {};

        // Find column indices
        const giftIdx = headers.indexOf('geschenk');
        const weightIdx = headers.indexOf('gewicht');
        const volumeIdx = headers.indexOf('volumen');

        if (giftIdx < 0 || weightIdx < 0 || volumeIdx < 0) {
            showError('Metadaten-CSV muss Spalten enthalten: Geschenk, Gewicht, Volumen');
            return;
        }

        let count = 0;
        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim());

            if (values.length > Math.max(giftIdx, weightIdx, volumeIdx)) {
                const giftName = values[giftIdx];
                const weight = parseFloat(values[weightIdx]);
                const volume = parseFloat(values[volumeIdx]);

                if (giftName && !isNaN(weight) && !isNaN(volume)) {
                    giftMetadata[giftName.toLowerCase()] = {
                        weight: weight,
                        volume: volume
                    };
                    count++;
                }
            }
        }

        // Add coal metadata
        giftMetadata[COAL_GIFT_NAME.toLowerCase()] = {
            weight: COAL_WEIGHT_KG,
            volume: COAL_VOLUME_M3
        };

        metadataLoaded = true;
        showSuccess(`✅ Geschenk-Metadaten geladen: ${count} Geschenke`);
        console.log('Geschenk-Metadaten:', giftMetadata);

        // Try to process children if already loaded
        if (childrenLoaded && metadataLoaded) {
            showSuccess('Beide Dateien erfolgreich geladen! Sie können jetzt die Route berechnen.');
        }
    } catch (error) {
        showError('Fehler beim Parsen der Metadaten-CSV: ' + error.message);
    }
}

// Kinder-CSV parsen
function parseChildrenCSV(content) {
    try {
        const lines = content.trim().split('\n');
        if (lines.length < 2) {
            showError('Kinder-CSV ist leer oder hat keine Daten.');
            return;
        }

        const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
        childrenData = [];

        // Find column indices
        const nameIdx = headers.indexOf('kind');
        const addressIdx = headers.indexOf('adresse');
        const wishIdx = headers.indexOf('wunsch');
        const niceIdx = headers.indexOf('war artig');

        if (nameIdx < 0 || addressIdx < 0 || wishIdx < 0 || niceIdx < 0) {
            showError('Kinder-CSV muss Spalten enthalten: Kind, Adresse, Wunsch, War artig');
            return;
        }

        let naughtyCount = 0;
        let niceCount = 0;
        let unknownCities = new Set();
        let missingGifts = new Set();

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim());

            if (values.length > Math.max(nameIdx, addressIdx, wishIdx, niceIdx)) {
                const childName = values[nameIdx];
                const city = values[addressIdx];
                let wishGift = values[wishIdx];
                const niceValue = values[niceIdx];

                // Check if child is nice
                const isNice = niceValue === '1';

                // Get city coordinates
                const cityKey = city.toLowerCase();
                const coords = CITY_COORDINATES[cityKey];

                if (!coords) {
                    unknownCities.add(city);
                    continue; // Skip children in unknown cities
                }

                // Determine actual gift (coal for naughty children)
                let actualGift = wishGift;
                if (!isNice) {
                    actualGift = COAL_GIFT_NAME;
                    naughtyCount++;
                } else {
                    niceCount++;
                }

                // Get gift metadata
                const giftKey = actualGift.toLowerCase();
                const metadata = giftMetadata[giftKey];

                if (!metadata) {
                    missingGifts.add(actualGift);
                    continue; // Skip if gift metadata not found
                }

                childrenData.push({
                    name: childName,
                    location: city,
                    lat: coords.lat,
                    lon: coords.lon,
                    gift: actualGift,
                    weight: metadata.weight,
                    volume: metadata.volume,
                    isNice: isNice
                });
            }
        }

        if (childrenData.length === 0) {
            showError('Keine gültigen Kinderdaten gefunden. Bitte prüfen Sie die CSV-Dateien.');
            return;
        }

        childrenLoaded = true;

        let message = `✅ ${childrenData.length} Kinder erfolgreich geladen! | ${niceCount} artig 😇, ${naughtyCount} unartig 😈 (bekommen Kohle)`;

        if (unknownCities.size > 0) {
            message += `\n⚠️ ${unknownCities.size} unbekannte Städte übersprungen: ${Array.from(unknownCities).slice(0, 5).join(', ')}${unknownCities.size > 5 ? '...' : ''}`;
        }

        if (missingGifts.size > 0) {
            message += `\n⚠️ ${missingGifts.size} Geschenke ohne Metadaten übersprungen: ${Array.from(missingGifts).slice(0, 5).join(', ')}${missingGifts.size > 5 ? '...' : ''}`;
        }

        showSuccess(message);
        console.log('Geladene Kinder:', childrenData);
        console.log(`Artige Kinder: ${niceCount}, Unartige Kinder: ${naughtyCount}`);

        // Check if both files are loaded
        if (childrenLoaded && metadataLoaded) {
            showSuccess('Beide Dateien erfolgreich geladen! Sie können jetzt die Route berechnen.');
        } else if (!metadataLoaded) {
            showError('Bitte laden Sie auch die Geschenk-Metadaten-CSV-Datei.');
        }
    } catch (error) {
        showError('Fehler beim Parsen der Kinder-CSV: ' + error.message);
    }
}

// Distanz zwischen zwei Koordinaten berechnen (Haversine-Formel)
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Erdradius in km
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return distance;
}

function toRadians(degrees) {
    return degrees * Math.PI / 180;
}

// Route berechnen
function calculateRoute() {
    // Validierung
    if (!metadataLoaded) {
        showError('Bitte laden Sie zuerst die Geschenk-Metadaten-CSV-Datei.');
        return;
    }

    if (!childrenLoaded || childrenData.length === 0) {
        showError('Bitte laden Sie zuerst die Kinder-CSV-Datei.');
        return;
    }

    const speed = parseFloat(document.getElementById('speed').value);
    const maxWeight = parseFloat(document.getElementById('maxWeight').value);
    const maxVolume = parseFloat(document.getElementById('maxVolume').value);

    if (!speed || speed <= 0 || !maxWeight || maxWeight <= 0 || !maxVolume || maxVolume <= 0) {
        showError('Bitte geben Sie gültige Werte für alle Parameter ein.');
        return;
    }

    // UI aktualisieren
    document.getElementById('loading').classList.add('show');
    document.getElementById('results').classList.remove('show');
    document.getElementById('errorMsg').classList.remove('show');
    document.getElementById('calculateBtn').disabled = true;

    // Berechnung mit kurzer Verzögerung für UI-Update
    setTimeout(() => {
        try {
            const result = optimizeRoute(childrenData, speed, maxWeight, maxVolume);
            displayResults(result);
            document.getElementById('loading').classList.remove('show');
            document.getElementById('results').classList.add('show');
        } catch (error) {
            showError('Fehler bei der Routenberechnung: ' + error.message);
            document.getElementById('loading').classList.remove('show');
        }
        document.getElementById('calculateBtn').disabled = false;
    }, 100);
}

// Hauptoptimierungsalgorithmus
function optimizeRoute(children, speed, maxWeight, maxVolume) {
    const tours = [];
    let remainingChildren = [...children];
    let tourNumber = 1;
    let totalDistance = 0;
    let totalTime = 0;

    while (remainingChildren.length > 0) {
        const tour = createTour(remainingChildren, maxWeight, maxVolume, speed);

        if (tour.children.length === 0) {
            throw new Error('Es ist nicht möglich, alle Geschenke mit den gegebenen Beschränkungen auszuliefern. Bitte erhöhen Sie die Kapazitäten.');
        }

        tour.tourNumber = tourNumber++;
        tours.push(tour);
        totalDistance += tour.distance;
        totalTime += tour.time;

        // Ausgelieferte Kinder entfernen
        remainingChildren = remainingChildren.filter(child =>
            !tour.children.some(tc => tc.name === child.name)
        );
    }

    // Gesamtstatistiken berechnen
    const totalWeight = children.reduce((sum, child) => sum + child.weight, 0);
    const totalVolume = children.reduce((sum, child) => sum + child.volume, 0);

    return {
        tours,
        totalChildren: children.length,
        totalDistance: Math.round(totalDistance),
        totalTime: Math.round(totalTime * 60), // in Minuten
        totalWeight: Math.round(totalWeight * 10) / 10,
        totalVolume: Math.round(totalVolume * 10) / 10,
        timeLimit: TIME_LIMIT_HOURS * 60,
        feasible: totalTime <= TIME_LIMIT_HOURS
    };
}

// Einzelne Tour erstellen
function createTour(availableChildren, maxWeight, maxVolume, speed) {
    const tour = {
        children: [],
        route: [NORTH_POLE],
        distance: 0,
        time: 0,
        weight: 0,
        volume: 0
    };

    let currentLocation = NORTH_POLE;
    let remaining = [...availableChildren];

    // Nearest Neighbor Algorithmus mit Capacity Constraints
    while (remaining.length > 0) {
        let bestChild = null;
        let bestDistance = Infinity;

        // Finde nächstes Kind, das noch in den Schlitten passt
        for (const child of remaining) {
            if (tour.weight + child.weight <= maxWeight &&
                tour.volume + child.volume <= maxVolume) {

                const distance = calculateDistance(
                    currentLocation.lat, currentLocation.lon,
                    child.lat, child.lon
                );

                if (distance < bestDistance) {
                    bestDistance = distance;
                    bestChild = child;
                }
            }
        }

        if (bestChild === null) {
            // Kein Kind passt mehr in den Schlitten
            break;
        }

        // Kind zur Tour hinzufügen
        tour.children.push(bestChild);
        tour.route.push(bestChild);
        tour.distance += bestDistance;
        tour.weight += bestChild.weight;
        tour.volume += bestChild.volume;

        currentLocation = bestChild;
        remaining = remaining.filter(c => c.name !== bestChild.name);
    }

    // Zurück zum Nordpol
    if (tour.children.length > 0) {
        const returnDistance = calculateDistance(
            currentLocation.lat, currentLocation.lon,
            NORTH_POLE.lat, NORTH_POLE.lon
        );
        tour.distance += returnDistance;
        tour.route.push(NORTH_POLE);
    }

    // Zeit berechnen
    tour.time = tour.distance / speed;

    // 2-Opt lokale Optimierung für bessere Route
    if (tour.children.length > 2) {
        optimizeTourWith2Opt(tour, speed);
    }

    return tour;
}

// 2-Opt Optimierung zur Verbesserung der Route
function optimizeTourWith2Opt(tour, speed) {
    let improved = true;
    const maxIterations = 100;
    let iteration = 0;

    while (improved && iteration < maxIterations) {
        improved = false;
        iteration++;

        for (let i = 1; i < tour.route.length - 2; i++) {
            for (let j = i + 1; j < tour.route.length - 1; j++) {
                const currentDistance =
                    calculateDistance(tour.route[i-1].lat, tour.route[i-1].lon, tour.route[i].lat, tour.route[i].lon) +
                    calculateDistance(tour.route[j].lat, tour.route[j].lon, tour.route[j+1].lat, tour.route[j+1].lon);

                const newDistance =
                    calculateDistance(tour.route[i-1].lat, tour.route[i-1].lon, tour.route[j].lat, tour.route[j].lon) +
                    calculateDistance(tour.route[i].lat, tour.route[i].lon, tour.route[j+1].lat, tour.route[j+1].lon);

                if (newDistance < currentDistance) {
                    // Route umkehren
                    tour.route = [
                        ...tour.route.slice(0, i),
                        ...tour.route.slice(i, j + 1).reverse(),
                        ...tour.route.slice(j + 1)
                    ];
                    improved = true;
                }
            }
        }
    }

    // Distanz neu berechnen
    tour.distance = 0;
    for (let i = 0; i < tour.route.length - 1; i++) {
        tour.distance += calculateDistance(
            tour.route[i].lat, tour.route[i].lon,
            tour.route[i+1].lat, tour.route[i+1].lon
        );
    }
    tour.time = tour.distance / speed;

    // Kinder-Array aktualisieren
    tour.children = tour.route.filter(location => location.name !== "Nordpol");
}

// Ergebnisse anzeigen
function displayResults(result) {
    // Statistiken
    document.getElementById('statChildren').textContent = result.totalChildren;
    document.getElementById('statDistance').textContent = result.totalDistance + ' km';
    document.getElementById('statTime').textContent = result.totalTime + ' min';
    document.getElementById('statWeight').textContent = result.totalWeight + ' kg';
    document.getElementById('statVolume').textContent = result.totalVolume + ' m³';
    document.getElementById('statTours').textContent = result.tours.length;

    // Warnung bei Zeitüberschreitung
    if (!result.feasible) {
        showError(`Warnung: Die Auslieferung würde ${result.totalTime} Minuten dauern, aber nur ${result.timeLimit} Minuten sind verfügbar. Bitte erhöhen Sie die Geschwindigkeit oder reduzieren Sie die Anzahl der Kinder.`);
    } else {
        showSuccess(`Erfolg! Alle Geschenke können rechtzeitig ausgeliefert werden. ${result.timeLimit - result.totalTime} Minuten Puffer verbleiben.`);
    }

    // Route anzeigen
    const routeList = document.getElementById('routeList');
    routeList.innerHTML = '';

    let globalStep = 0;

    result.tours.forEach(tour => {
        // Tour-Header
        const tourHeader = document.createElement('div');
        tourHeader.style.cssText = 'background: #667eea; color: white; padding: 15px; margin: 15px 0 10px 0; border-radius: 8px; font-weight: 700;';
        tourHeader.innerHTML = `
            🎅 Tour ${tour.tourNumber}
            <span style="float: right; font-size: 0.9em;">
                ${Math.round(tour.distance)} km |
                ${Math.round(tour.time * 60)} min |
                ${Math.round(tour.weight)} kg |
                ${Math.round(tour.volume * 10) / 10} m³
            </span>
        `;
        routeList.appendChild(tourHeader);

        // Start am Nordpol
        const startItem = document.createElement('div');
        startItem.className = 'route-item';
        startItem.innerHTML = `
            <div class="route-number">${++globalStep}</div>
            <div class="route-details">
                <div class="route-location">🏠 Start: Nordpol</div>
                <div class="route-gift">Ausgangspunkt der Tour</div>
            </div>
            <div class="route-distance">0 km</div>
        `;
        routeList.appendChild(startItem);

        // Alle Kinder in der Tour
        let distanceSum = 0;
        for (let i = 0; i < tour.children.length; i++) {
            const child = tour.children[i];
            const prevLocation = i === 0 ? NORTH_POLE : tour.children[i - 1];
            const distance = calculateDistance(prevLocation.lat, prevLocation.lon, child.lat, child.lon);
            distanceSum += distance;

            const childItem = document.createElement('div');
            childItem.className = 'route-item';

            // Different styling and icon for coal deliveries
            const isCoal = child.gift === COAL_GIFT_NAME;
            const icon = isCoal ? '🪨' : '🎁';
            const giftStyle = isCoal ? 'color: #888; font-style: italic;' : '';
            const itemStyle = isCoal ? 'background-color: #f5f5f5;' : '';

            childItem.style.cssText = itemStyle;
            childItem.innerHTML = `
                <div class="route-number">${++globalStep}</div>
                <div class="route-details">
                    <div class="route-location">${icon} ${child.name} (${child.location}) ${isCoal ? '😈' : '😇'}</div>
                    <div class="route-gift" style="${giftStyle}">${child.gift} - ${child.weight}kg, ${Math.round(child.volume * 1000) / 1000}m³</div>
                </div>
                <div class="route-distance">${Math.round(distance)} km</div>
            `;
            routeList.appendChild(childItem);
        }

        // Rückkehr zum Nordpol
        if (tour.children.length > 0) {
            const lastChild = tour.children[tour.children.length - 1];
            const returnDistance = calculateDistance(lastChild.lat, lastChild.lon, NORTH_POLE.lat, NORTH_POLE.lon);

            const returnItem = document.createElement('div');
            returnItem.className = 'route-item';
            returnItem.innerHTML = `
                <div class="route-number">${++globalStep}</div>
                <div class="route-details">
                    <div class="route-location">🏠 Rückkehr: Nordpol</div>
                    <div class="route-gift">Tour beendet - Schlitten neu beladen</div>
                </div>
                <div class="route-distance">${Math.round(returnDistance)} km</div>
            `;
            routeList.appendChild(returnItem);
        }
    });
}

// Hilfsfunktionen für Meldungen
function showError(message) {
    const errorDiv = document.getElementById('errorMsg');
    errorDiv.textContent = message;
    errorDiv.classList.add('show');

    setTimeout(() => {
        errorDiv.classList.remove('show');
    }, 8000);
}

function showSuccess(message) {
    const successDiv = document.getElementById('successMsg');
    successDiv.textContent = message;
    successDiv.classList.add('show');

    setTimeout(() => {
        successDiv.classList.remove('show');
    }, 8000);
}

// Initialisierung
console.log('Weihnachtsmann Routenplaner geladen!');
console.log('Bitte laden Sie eine CSV-Datei mit folgendem Format:');
console.log('Name, Ort, Breitengrad, Längengrad, Geschenk, Gewicht, Volumen');
