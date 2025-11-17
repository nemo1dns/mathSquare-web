# 🧪 MathSquare iPhone Stresstest Checkliste

## 📱 Grundfunktionen (Critical Path)

### ✅ App-Start & Navigation
- [ ] App lädt vollständig (keine JS-Fehler)
- [ ] Alle UI-Elemente sind sichtbar
- [ ] Modus-Button öffnet kategorisiertes Overlay
- [ ] Navigation zwischen Modi funktioniert

### ✅ Classic Mode (Baseline)
- [ ] Quadratwurzel-Aufgaben werden angezeigt
- [ ] Custom Number Pad öffnet sich (keine native Tastatur!)
- [ ] Antworten werden korrekt verarbeitet
- [ ] Feedback-System funktioniert
- [ ] Timer läuft korrekt

## 🎯 Neue Spielmodi Testing

### 🟨 Quadratzahlen-Modi
#### Squareo (Zweistufig)
- [ ] Zahl wird angezeigt: "144"
- [ ] Frage: "Ist das eine Quadratzahl?"
- [ ] Ja/Nein Buttons funktionieren
- [ ] Bei "JA": Folge-Frage "Welche Basis?" 
- [ ] Number Pad für Basis-Eingabe
- [ ] Bei "NEIN": Nächste Aufgabe

#### Find the Square
- [ ] Multiple Choice mit 4 Zahlen
- [ ] Eine Quadratzahl, drei Nicht-Quadratzahlen
- [ ] Touch auf richtige Antwort = Erfolg
- [ ] Touch auf falsche Antwort = Fehler

### 🟩 Teiler-Modi
#### Divisibility Check
- [ ] Frage: "Ist 24 durch 3 teilbar?"
- [ ] Ja/Nein Buttons reagieren
- [ ] Korrekte Mathematik (24÷3=8, also JA)
- [ ] Quersummen-Tricks funktionieren

#### Find Divisibles
- [ ] Frage: "Welche Zahl ist durch 4 teilbar?"
- [ ] 4 Zahlen zur Auswahl
- [ ] Touch auf teilbare Zahl = richtig

### 🟪 Primzahlen-Modi
#### Prime Check
- [ ] Frage: "Ist 17 eine Primzahl?"
- [ ] 17 ist prim → JA richtig
- [ ] 18 ist nicht prim → NEIN richtig

#### Find Prime
- [ ] Multiple Choice mit 4 Zahlen
- [ ] Eine Primzahl, drei zusammengesetzte Zahlen
- [ ] Richtige Primzahl auswählbar

## 📱 Mobile-Specific Tests

### Touch & Responsive
- [ ] Alle Buttons ≥ 44px (Apple Touch Target)
- [ ] Hover-Effekte funktionieren (iOS Safari)
- [ ] Landscape Mode funktioniert
- [ ] Portrait Mode optimal

### iPhone-Modelle
- [ ] iPhone SE (375x667px) - kompakte Darstellung
- [ ] iPhone 12+ (390x844px) - Standard
- [ ] iPhone 14 Pro Max (430x932px) - große Displays
- [ ] Notch/Dynamic Island beachtet

### Performance
- [ ] Smooth Animations (60fps)
- [ ] Schnelle Antwortzeiten (<100ms)
- [ ] Kein Lag bei Modus-Wechsel
- [ ] Speicher-effizient (keine Crashes)

### PWA Features
- [ ] "Add to Home Screen" funktioniert
- [ ] Fullscreen-Modus ohne Safari-UI
- [ ] Offline-Funktionalität
- [ ] Service Worker lädt korrekt

## 🔥 Stress-Tests

### Rapid-Fire Testing
- [ ] 20 Antworten hintereinander ohne Verzögerung
- [ ] Modus-Wechsel während aktiver Runde
- [ ] Schnelle Ja/Nein Clicks
- [ ] Multiple Choice rapid tapping

### Edge Cases
- [ ] Sehr lange Zahlen (z.B. 841 = 29²)
- [ ] Grenzwerte (Primzahl 97, Teiler durch 10)
- [ ] Falsche Eingaben abfangen
- [ ] Leere/ungültige Eingaben

### Browser-Kompatibilität
- [ ] Safari (Standard iOS Browser)
- [ ] Chrome iOS (falls installiert)
- [ ] Firefox iOS (falls installiert)
- [ ] PWA-Modus vs Browser-Modus

## 📊 User Experience Tests

### Lernflow
- [ ] Intuitive Navigation zwischen Lernbereichen
- [ ] Klare Fragestellungen
- [ ] Verständliches Feedback
- [ ] Motivierende Progression

### Accessibility 
- [ ] Lesbare Schrift bei allen Größen
- [ ] Kontrast bei hellem/dunklem Modus
- [ ] Touch-Ziele groß genug
- [ ] Keine versehentlichen Touches

## 🚨 Kritische Bugs (Show-Stopper)

### Must-Fix
- [ ] Weiße Seite (JS Crash)
- [ ] Native Tastatur erscheint trotzdem
- [ ] Antworten werden nicht verarbeitet
- [ ] UI-Elemente überlappen/verschwinden
- [ ] Modus-Wechsel bricht ab

### Should-Fix
- [ ] Langsame Ladezeiten (>3s)
- [ ] Unklare Button-Zustände
- [ ] Feedback zu langsam/schnell
- [ ] Layout-Probleme bei Rotation

## 📈 Performance Benchmarks

### Target Metrics
- [ ] First Paint: <1s
- [ ] Interaction Ready: <2s
- [ ] Answer Response: <100ms
- [ ] Mode Switch: <300ms
- [ ] Bundle Size: <150KB

## 💡 Verbesserungsideen

### Während Testing notierte Ideen:
- [ ] ___________________________
- [ ] ___________________________
- [ ] ___________________________

---

**🎯 Test-Ergebnis: PASS/FAIL**
**📅 Test-Datum: 31. Oktober 2025**
**📱 Gerät: _________________**
**👤 Tester: _________________**

### Nächste Steps:
1. [ ] Kritische Bugs fixen
2. [ ] Performance optimieren  
3. [ ] User Feedback einarbeiten
4. [ ] Production Release