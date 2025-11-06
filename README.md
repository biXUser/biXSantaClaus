# 🎅 Weihnachtsmann Routenplaner

Eine lokale Webanwendung zur Optimierung der Geschenkeauslieferung des Weihnachtsmannes.

## 📋 Beschreibung

Diese Anwendung berechnet die optimale Route für den Weihnachtsmann, um alle Geschenke rechtzeitig auszuliefern. Sie berücksichtigt dabei:

- **Zeitlimit**: 7 Stunden (22:00 - 05:00 Uhr)
- **Gewichtslimit**: Maximale Tragfähigkeit des Schlittens
- **Volumenlimit**: Maximales Fassungsvermögen des Sackes
- **Geschwindigkeit**: Variable Geschwindigkeit des Schlittens

## 🚀 Installation und Start

Die Anwendung läuft komplett im Browser ohne Backend-Server.

1. Alle Dateien in einem Ordner speichern
2. `index.html` in einem modernen Webbrowser öffnen (Chrome, Firefox, Edge, Safari)

Alternativ mit einem lokalen Server:

```bash
# Mit Python 3
python -m http.server 8000

# Mit Node.js (http-server)
npx http-server

# Dann Browser öffnen: http://localhost:8000
```

## 📁 Dateien

- `index.html` - Hauptseite der Anwendung
- `app.js` - JavaScript-Logik für Routenoptimierung
- `beispiel_kinder.csv` - Beispiel-CSV-Datei mit Testdaten
- `README.md` - Diese Dokumentation

## 📊 CSV-Format

Die CSV-Datei muss folgende Spalten enthalten (in genau dieser Reihenfolge):

```csv
Name,Ort,Breitengrad,Längengrad,Geschenk,Gewicht,Volumen,Brav
Emma Müller,Berlin,52.520008,13.404954,Puppe,0.8,0.05,1
Lukas Schmidt,Hamburg,53.551086,9.993682,Lego Set,2.5,0.15,1
Max Fischer,Köln,50.937531,6.960279,Skateboard,3.5,0.25,0
```

### Spalten-Beschreibung

- **Name**: Name des Kindes
- **Ort**: Stadt/Wohnort des Kindes
- **Breitengrad**: Geografischer Breitengrad (Dezimalgrad)
- **Längengrad**: Geografischer Längengrad (Dezimalgrad)
- **Geschenk**: Beschreibung des Wunschgeschenks
- **Gewicht**: Gewicht des Geschenks in Kilogramm (kg)
- **Volumen**: Volumen des Geschenks in Kubikmeter (m³)
- **Brav**: Indikator ob Kind brav war (1 = brav, 0 = unartig)

### Kohle für unartige Kinder 🪨

Kinder, die nicht brav waren (Brav = 0), erhalten anstatt ihres Wunschgeschenks ein Stück Kohle:
- **Gewicht**: 200g (0.2 kg)
- **Volumen**: 0.001 m³
- In der Routenanzeige werden diese Lieferungen mit einem Kohle-Icon (🪨) und grauer Hinterlegung gekennzeichnet

## 🎯 Verwendung

1. **Parameter einstellen**
   - Geschwindigkeit des Schlittens (km/h) - Standard: 500 km/h
   - Maximales Gewicht (kg) - Standard: 1000 kg
   - Maximales Volumen (m³) - Standard: 50 m³

2. **CSV-Datei laden**
   - Auf "Datei auswählen" klicken
   - CSV-Datei mit Kinderdaten auswählen
   - Die App zeigt eine Erfolgsmeldung mit der Anzahl der geladenen Kinder

3. **Route berechnen**
   - Auf "Route berechnen" klicken
   - Die Anwendung optimiert automatisch die Route

4. **Ergebnisse ansehen**
   - Statistiken: Anzahl Kinder, Gesamtstrecke, Zeit, Gewicht, Volumen, Anzahl Touren
   - Detaillierte Route: Schritt-für-Schritt Auslieferungsplan

## 🔧 Algorithmus

Die Anwendung verwendet folgende Optimierungstechniken:

### Multi-Tour-Planung
Falls alle Geschenke nicht in einem Schlitten Platz haben, werden automatisch mehrere Touren vom Nordpol aus geplant.

### Nearest Neighbor mit Constraints
- Startet am Nordpol
- Wählt jeweils das nächste Kind, dessen Geschenk noch in den Schlitten passt
- Berücksichtigt Gewichts- und Volumenlimits
- Kehrt zum Nordpol zurück, wenn Kapazität erschöpft ist

### 2-Opt Lokale Optimierung
Nach der initialen Routenberechnung wird die Route mit dem 2-Opt-Algorithmus verbessert:
- Überprüft verschiedene Routensegmente
- Vertauscht Segmente, wenn dadurch die Gesamtstrecke reduziert wird
- Wiederholt den Prozess bis keine Verbesserung mehr möglich ist

### Distanzberechnung
Verwendet die **Haversine-Formel** für präzise Distanzberechnungen auf der Erdkugel.

## 📈 Beispiel-Szenario

Mit den Standardwerten und der Beispiel-CSV (40 Kinder in Europa):

- **Geschwindigkeit**: 500 km/h
- **Max. Gewicht**: 1000 kg
- **Max. Volumen**: 50 m³

Ergebnis:
- Alle Kinder können beliefert werden
- Mehrere Touren vom Nordpol aus
- Gesamtstrecke und Zeit werden angezeigt
- Prüfung, ob das 7-Stunden-Limit eingehalten wird

## ⚠️ Hinweise

- Die Anwendung funktioniert am besten mit bis zu 100 Kindern
- Bei sehr vielen Kindern kann die Berechnung einige Sekunden dauern
- Wenn das Zeitlimit überschritten wird, erscheint eine Warnung
- Einzelne zu schwere oder zu große Geschenke können nicht ausgeliefert werden

## 🛠️ Technische Details

- **Frontend**: Reines HTML5, CSS3 und JavaScript (ES6+)
- **Keine Abhängigkeiten**: Läuft ohne externe Bibliotheken
- **Browser-Kompatibilität**: Moderne Browser (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)
- **Offline-fähig**: Funktioniert komplett offline

## 🎄 Features

- ✅ CSV-Import für Kinderdaten
- ✅ Geografische Distanzberechnung (Haversine)
- ✅ Multi-Tour-Planung mit Kapazitätsbeschränkungen
- ✅ Routenoptimierung (2-Opt Algorithmus)
- ✅ Zeitlimit-Prüfung (7 Stunden)
- ✅ Detaillierte Statistiken
- ✅ Schritt-für-Schritt Routenanzeige
- ✅ Kohle-Lieferungen für unartige Kinder 🪨
- ✅ Automatische Formatdetektion (Standard- und Erweitert-Format)
- ✅ Responsive Design
- ✅ Fehlermeldungen und Validierung

## 📝 Lizenz

Dieses Projekt ist für Bildungszwecke erstellt.

## 🎅 Frohe Weihnachten!

Möge der Weihnachtsmann mit dieser Anwendung alle Geschenke pünktlich ausliefern!
