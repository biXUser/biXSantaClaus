# Santa Claus Gift Distribution System

Weihnachtsmann-Geschenkverteilungssystem mit Kohle-Option für unartige Kinder.

## Übersicht

Dieses System verarbeitet die Geschenkliste des Weihnachtsmanns und weist Kindern basierend auf ihrem Verhalten entweder ihr Wunschgeschenk oder ein Stück Kohle zu.

## Features

- **Verhaltensbasierte Geschenkzuweisung**: Kinder mit `nice=1` erhalten ihr Wunschgeschenk, Kinder mit `nice=0` erhalten Kohle
- **Kohle-Eigenschaften**:
  - Gewicht: 200 g (0,2 kg)
  - Volumen: 0,001 m³ (1 Liter)
- **Datenverarbeitung**: Liest die CSV-Datei mit 50.000 Kindern und verarbeitet die Geschenke
- **Statistiken**: Zeigt detaillierte Statistiken über die Geschenkverteilung
- **Ausgabe**: Erstellt eine verarbeitete CSV-Datei mit den zugewiesenen Geschenken

## Dateien

- `santa_children_dataset_50k.csv` - Original-Datensatz mit 50.000 Kindern
- `santa_gift_processor.py` - Hauptskript zur Geschenkverarbeitung
- `santa_children_processed.csv` - Verarbeitete Ausgabedatei (wird generiert)

## CSV-Format

### Eingabe-Spalten
```
child_id                      - Eindeutige ID des Kindes
name                          - Name des Kindes
address_line                  - Straßenadresse
city                          - Stadt
country                       - Land
latitude                      - Breitengrad
longitude                     - Längengrad
timezone                      - Zeitzone
wishlist_item                 - Gewünschtes Geschenk
gift_weight_kg                - Gewicht des Geschenks (kg)
gift_volume_l                 - Volumen des Geschenks (L)
nice                          - Verhaltensindikator (1=brav, 0=nicht brav)
delivery_window_start_local   - Lieferzeitfenster Start
delivery_window_end_local     - Lieferzeitfenster Ende
```

### Ausgabe-Spalten (zusätzlich)
```
original_wishlist_item        - Ursprüngliches Wunschgeschenk (nur bei Kohle-Empfängern)
original_gift_weight_kg       - Ursprüngliches Geschenkgewicht (nur bei Kohle-Empfängern)
original_gift_volume_l        - Ursprüngliches Geschenkvolumen (nur bei Kohle-Empfängern)
```

## Verwendung

### Ausführen des Skripts
```bash
python3 santa_gift_processor.py
```

### Ausgabe-Beispiel
```
============================================================
SANTA'S GIFT PROCESSOR
Coal Distribution System for Naughty Children
============================================================

Coal Properties:
  - Weight: 0.2 kg (200.0 g)
  - Volume: 1.0 L (0.001 m³)

Loading children data from santa_children_dataset_50k.csv...
Loaded 50000 children

Processing gifts...
Gift processing complete!

============================================================
GIFT DISTRIBUTION STATISTICS
============================================================
Total children: 50000
Nice children (getting wishlist items): 41110
Naughty children (getting coal): 8890
Coal pieces distributed: 8890
Coal total weight: 1778.00 kg
Coal total volume: 8890.00 L
============================================================
```

## Implementierungsdetails

### Kohle-Zuweisung

Das System prüft für jedes Kind den Wert der `nice`-Spalte:

- **nice=1 (brav)**: Kind erhält das gewünschte Geschenk (`wishlist_item`)
- **nice=0 (nicht brav)**: Kind erhält Kohle
  - `wishlist_item` wird zu "Kohle (Coal)" geändert
  - `gift_weight_kg` wird auf 0,2 kg gesetzt
  - `gift_volume_l` wird auf 1,0 L gesetzt
  - Originale Werte werden in zusätzlichen Spalten gespeichert

### Klassen-Struktur

#### `GiftProcessor`
Hauptklasse zur Verarbeitung der Geschenke:
- `load_children()` - Lädt Kinder aus der CSV-Datei
- `process_gifts()` - Verarbeitet Geschenke basierend auf dem Verhalten
- `print_statistics()` - Zeigt Statistiken an
- `show_examples()` - Zeigt Beispiele von Kohle-Empfängern
- `save_processed_data()` - Speichert verarbeitete Daten

## Statistiken (50.000 Kinder)

- **Brave Kinder**: 41.110 (82,22%)
- **Nicht brave Kinder**: 8.890 (17,78%)
- **Verteilte Kohle-Stücke**: 8.890
- **Gesamtgewicht der Kohle**: 1.778 kg
- **Gesamtvolumen der Kohle**: 8.890 L (8,89 m³)

## Anforderungen

- Python 3.6+
- Keine externen Abhängigkeiten (nur Standard-Bibliothek)

## Beispiel-Ausgabe

Beispiele von nicht braven Kindern, die Kohle erhalten:

```
Child #4: John Mahoney
  Location: New York, USA
  Wanted: Smartwatch (kids)
  Receiving: Kohle (Coal) (0.2 kg, 1.0 L)

Child #7: Eric Bass
  Location: Lagos, Nigeria
  Wanted: Teddy Bear
  Receiving: Kohle (Coal) (0.2 kg, 1.0 L)
```

## Lizenz

Dieses Projekt ist für Bildungszwecke erstellt.
