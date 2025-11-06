// Globale Variablen
let childrenData = [];
const NORTH_POLE = { lat: 90, lon: 0, name: "Nordpol" };
const TIME_LIMIT_HOURS = 7;

// Konstanten für Kohle
const COAL_WEIGHT_KG = 0.2; // 200g
const COAL_VOLUME_M3 = 0.001; // 0.001 m³
const COAL_GIFT_NAME = "Kohle";

// CSV-Datei laden und parsen
document.getElementById('csvFile').addEventListener('change', function(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const content = e.target.result;
            parseCSV(content);
        };
        reader.readAsText(file);
    }
});

// CSV parsen
function parseCSV(content) {
    try {
        const lines = content.trim().split('\n');
        if (lines.length < 2) {
            showError('CSV-Datei ist leer oder hat keine Daten.');
            return;
        }

        const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
        childrenData = [];

        // Auto-detect CSV format based on headers
        const isExtendedFormat = headers.includes('child_id') || headers.includes('wishlist_item');

        // Find column indices based on format
        let nameIdx, locationIdx, latIdx, lonIdx, giftIdx, weightIdx, volumeIdx, niceIdx;

        if (isExtendedFormat) {
            // Extended format (santa_children_dataset_50k.csv)
            nameIdx = headers.indexOf('name');
            locationIdx = headers.indexOf('city');
            latIdx = headers.indexOf('latitude');
            lonIdx = headers.indexOf('longitude');
            giftIdx = headers.indexOf('wishlist_item');
            weightIdx = headers.indexOf('gift_weight_kg');
            volumeIdx = headers.indexOf('gift_volume_l'); // Note: in liters, will convert to m³
            niceIdx = headers.indexOf('nice');
        } else {
            // Simple format (beispiel_kinder.csv)
            nameIdx = 0;
            locationIdx = 1;
            latIdx = 2;
            lonIdx = 3;
            giftIdx = 4;
            weightIdx = 5;
            volumeIdx = 6;
            niceIdx = 7; // New column for 'brav' indicator
        }

        // Limit processing for performance (max 1000 children for UI responsiveness)
        const maxChildren = Math.min(lines.length - 1, 1000);
        let processedCount = 0;

        let naughtyCount = 0;
        let niceCount = 0;

        for (let i = 1; i < lines.length && processedCount < maxChildren; i++) {
            const values = lines[i].split(',').map(v => v.trim());

            if (values.length > Math.max(nameIdx, locationIdx, latIdx, lonIdx, giftIdx, weightIdx, volumeIdx)) {
                const lat = parseFloat(values[latIdx]);
                const lon = parseFloat(values[lonIdx]);
                let weight = parseFloat(values[weightIdx]);
                let volume = parseFloat(values[volumeIdx]);

                // Convert liters to m³ if extended format
                if (isExtendedFormat) {
                    volume = volume / 1000; // 1m³ = 1000L
                }

                // Check if child has been nice or naughty
                let isNice = true;
                let gift = values[giftIdx];

                if (niceIdx >= 0 && values.length > niceIdx) {
                    const niceValue = values[niceIdx].trim();
                    // Support both formats: 0/1 and ja/nein or true/false
                    isNice = niceValue === '1' ||
                             niceValue.toLowerCase() === 'ja' ||
                             niceValue.toLowerCase() === 'true' ||
                             niceValue.toLowerCase() === 'yes';
                }

                // Replace gift with coal for naughty children
                if (!isNice) {
                    gift = COAL_GIFT_NAME;
                    weight = COAL_WEIGHT_KG;
                    volume = COAL_VOLUME_M3;
                    naughtyCount++;
                } else {
                    niceCount++;
                }

                // Validate data
                if (!isNaN(lat) && !isNaN(lon) && !isNaN(weight) && !isNaN(volume)) {
                    childrenData.push({
                        name: values[nameIdx],
                        location: values[locationIdx],
                        lat: lat,
                        lon: lon,
                        gift: gift,
                        weight: weight,
                        volume: volume,
                        isNice: isNice
                    });
                    processedCount++;
                }
            }
        }

        if (childrenData.length === 0) {
            showError('Keine gültigen Daten in der CSV-Datei gefunden.');
            return;
        }

        const totalLines = lines.length - 1;
        let message = `${childrenData.length} Kinder erfolgreich geladen!`;
        if (totalLines > maxChildren) {
            message += ` (von ${totalLines.toLocaleString()} in der Datei - limitiert für bessere Performance)`;
        }
        message += ` | ${niceCount} brav 😇, ${naughtyCount} unartig 😈 (bekommen Kohle)`;

        showSuccess(message);
        console.log('Geladene Daten:', childrenData);
        console.log('Format erkannt:', isExtendedFormat ? 'Erweitert' : 'Standard');
        console.log(`Brave Kinder: ${niceCount}, Unartige Kinder: ${naughtyCount}`);
    } catch (error) {
        showError('Fehler beim Parsen der CSV-Datei: ' + error.message);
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
    if (childrenData.length === 0) {
        showError('Bitte laden Sie zuerst eine CSV-Datei mit Kinderdaten.');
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
