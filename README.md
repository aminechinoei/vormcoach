# Vormcoach

Trainingsapp voor vechtsport (kickboksen, muay thai, boksen, krav maga, MMA) en fitness (kracht, physique, conditie, afvallen). Werkt als web-app op iPhone en Android ("Zet op beginscherm"), ook offline in de sportschool.

## Wat zit erin
- **Schema op maat** per doel en focus (harder stoten, harder trappen, conditie, explosiviteit, core, mobiliteit, spiermassa), dagen per week, tijd per training en beschikbaar materiaal.
- **Variatie of vast**: elke week andere oefeningen, of steeds dezelfde (met vastzetten per oefening).
- **Makkelijk aanpassen**: wisselen, sets/herhalingen/rondes wijzigen, volgorde, toevoegen, verwijderen, trainingsdag kiezen.
- **Trainingslog** met kg/herhalingen per set, progressie-advies (wanneer zwaarder), en een **rondetimer** met piepjes voor bokszak- en intervalwerk.
- **Oefeningen**: eigen vechtsportlijst + 873 oefeningen uit [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (publiek domein), met plaatjes, uitleg en een YouTube-link per oefening.
- **Foto van een toestel** → oefeningen, uitleg en video (via Claude, eigen API-sleutel nodig).
- **Voeding**: kcal- en macrodoel (Mifflin-St Jeor + activiteit + doel), producten zoeken en barcode via [Open Food Facts](https://world.openfoodfacts.org), foto van een maaltijd laten schatten, snel invoeren.
- **Wat kan ik eten?**: keuzes voor ontbijt, lunch, avondeten, snack en toetje met porties die passen bij wat je nog over hebt, een dagmenu, recepten en eetwensen (`js/meals.js`).
- **Herstel**: slaap, rusthartslag, HRV, stappen; herstelscore met trainingsadvies. Apple Watch via een iPhone-opdracht of Health Auto Export; Garmin, Fitbit, Oura e.d. via Apple Gezondheid / Health Connect.
- **Meerdere profielen** en back-up/terugzetten.

## Lokaal starten
```bash
python3 -m http.server 5190 --directory trainingsapp
```
Open http://localhost:5190.

## Op je telefoon
De app moet op een https-adres staan (bijv. GitHub Pages of Netlify). Open dat adres in Safari → Delen → Zet op beginscherm.

## Opbouw
- `js/data.js`: oefeningen, doelen, focuspunten, schema-sjablonen
- `js/logic.js`: schema-generator, progressie, voedingsdoelen, herstelscore, import van gezondheidsdata
- `js/ai.js`: Claude (foto toestel, foto maaltijd, coachvraag)
- `js/food.js`: Open Food Facts en barcode
- `js/app.js`: schermen en acties
- Data staat in `localStorage` op het toestel zelf.
