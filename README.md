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
- `kinder.csv` - Beispiel-CSV mit Kinderdaten
- `geschenke_metadaten.csv` - Beispiel-CSV mit Geschenk-Metadaten
- `README.md` - Diese Dokumentation

## 📊 CSV-Formate

Die Anwendung benötigt **zwei separate CSV-Dateien**:

### 1. Kinder-CSV

Enthält Informationen über die zu beschenkenden Kinder:

```csv
Kind,Adresse,Wunsch,War artig
Emma Müller,Berlin,Puppe,1
Lukas Schmidt,Hamburg,Lego Set,1
Max Fischer,Köln,Skateboard,0
```

**Spalten:**
- **Kind**: Name des Kindes
- **Adresse**: Stadt/Wohnort des Kindes (muss in der Stadt-Datenbank vorhanden sein)
- **Wunsch**: Wunschgeschenk des Kindes (muss in der Metadaten-CSV vorhanden sein)
- **War artig**: 1 = artig, 0 = unartig

### 2. Geschenk-Metadaten-CSV

Enthält Gewicht und Volumen für jedes Geschenk:

```csv
Geschenk,Gewicht,Volumen
Puppe,0.8,0.05
Lego Set,2.5,0.15
Skateboard,3.5,0.25
```

**Spalten:**
- **Geschenk**: Name des Geschenks (muss mit Wunsch-Namen übereinstimmen)
- **Gewicht**: Gewicht in Kilogramm (kg)
- **Volumen**: Volumen in Kubikmeter (m³)

### Unterstützte Städte

Die Anwendung unterstützt über 40 europäische Städte, darunter:
- **Deutschland**: Berlin, Hamburg, München, Köln, Frankfurt, Stuttgart, Düsseldorf, Dortmund, Essen, Leipzig, Dresden, Bremen, Hannover, Nürnberg
- **Österreich**: Wien, Salzburg, Innsbruck, Graz
- **Schweiz**: Zürich, Genf, Basel, Bern
- **Weitere**: Prag, Amsterdam, Paris, London, Rom, Madrid, Warschau, Kopenhagen, Stockholm, Oslo, Helsinki, Dublin, Brüssel, Lissabon, Athen, Budapest, Bukarest, Bratislava, Ljubljana, Zagreb, Belgrad, Sofia, Tallinn, Riga, Vilnius

Städtenamen werden automatisch in Groß-/Kleinschreibung toleriert.

### Kohle für unartige Kinder 🪨

Kinder, die nicht artig waren (War artig = 0), erhalten anstatt ihres Wunschgeschenks ein Stück Kohle:
- **Gewicht**: 200g (0.2 kg)
- **Volumen**: 0.001 m³
- In der Routenanzeige werden diese Lieferungen mit einem Kohle-Icon (🪨) und grauer Hinterlegung gekennzeichnet

## 🎯 Verwendung

1. **Parameter einstellen**
   - Geschwindigkeit des Schlittens (km/h) - Standard: 500 km/h
   - Maximales Gewicht (kg) - Standard: 1000 kg
   - Maximales Volumen (m³) - Standard: 50 m³

2. **CSV-Dateien laden**
   - **Zuerst**: Geschenk-Metadaten-CSV hochladen
   - **Dann**: Kinder-CSV hochladen
   - Die App zeigt Erfolgsmeldungen und warnt bei unbekannten Städten oder fehlenden Geschenken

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
- **Wichtig**: Beide CSV-Dateien müssen geladen werden, bevor die Route berechnet werden kann
- Städte, die nicht in der Datenbank sind, werden übersprungen (mit Warnung)
- Geschenke ohne Metadaten werden übersprungen (mit Warnung)

## 🛠️ Technische Details

- **Frontend**: Reines HTML5, CSS3 und JavaScript (ES6+)
- **Keine Abhängigkeiten**: Läuft ohne externe Bibliotheken
- **Browser-Kompatibilität**: Moderne Browser (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)
- **Offline-fähig**: Funktioniert komplett offline

## 🎄 Features

- ✅ **Zwei-Dateien-System**: Separate CSV-Dateien für Kinder und Geschenk-Metadaten
- ✅ **Intelligente Stadt-Erkennung**: Über 40 europäische Städte werden automatisch erkannt
- ✅ **Geschenk-Metadaten-Lookup**: Gewicht und Volumen werden automatisch nachgeschlagen
- ✅ **Geografische Distanzberechnung**: Haversine-Formel für präzise Entfernungen
- ✅ **Multi-Tour-Planung**: Automatische Aufteilung bei Kapazitätsüberschreitung
- ✅ **Routenoptimierung**: 2-Opt Algorithmus für kürzere Routen
- ✅ **Zeitlimit-Prüfung**: Validierung des 7-Stunden-Zeitfensters
- ✅ **Kohle für unartige Kinder**: Automatischer Austausch gegen Kohle 🪨
- ✅ **Detaillierte Statistiken**: Kinder, Strecke, Zeit, Gewicht, Volumen, Touren
- ✅ **Warnungen**: Info bei unbekannten Städten oder fehlenden Geschenken
- ✅ **Responsive Design**: Funktioniert auf Desktop und Tablet
- ✅ **Offline-fähig**: Keine Internetverbindung erforderlich

## 📝 Lizenz

Dieses Projekt ist für Bildungszwecke erstellt.

## 🎅 Frohe Weihnachten!

Möge der Weihnachtsmann mit dieser Anwendung alle Geschenke pünktlich ausliefern!
