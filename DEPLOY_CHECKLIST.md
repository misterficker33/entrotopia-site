# Deploy-Checkliste: entrotopia.de online

Ziel: die statische Landingpage kontrolliert öffentlich schalten. Ein Git-Push allein
veröffentlicht nichts – Cloudflare Pages muss manuell verbunden sein (siehe `CLOUDFLARE.md`).

## Erledigt (im Repo geprüft)

- [x] `node tests/site.test.js` und `node tests/app.test.js` grün
- [x] `datenschutz.html` final (keine Platzhalter, Stand November 2026)
- [x] Landingpage zeigt alle Produkte + 6 Einheiten mit ehrlichem Status
- [x] Keine Cookies, kein Tracking, kein Webformular, keine externen Analyse-Dienste
- [x] `CNAME` = `entrotopia.de`; genau ein Deployment-Weg (Cloudflare Pages, Root `.`)

## Offen – nur du kannst das liefern

- [ ] **Impressum vervollständigen** (`impressum.html`): echte Straße/Hausnummer, PLZ, Ort
      von Mika Helmstetter eintragen und den TODO-Hinweis entfernen. Ohne vollständige
      Adresse ist das Impressum unwirksam.
- [ ] Empfang von `kontakt@entrotopia.de` testen (E-Mail-Postfach einrichten + Probe senden)
- [ ] Cloudflare Pages mit `misterficker33/entrotopia-site` verbinden: Branch `main`,
      Build-Befehl leer, Ausgabeordner `.`; danach Deployments auf erfolgreichen Build prüfen
- [ ] Domain `entrotopia.de` in Cloudflare auf das Pages-Projekt zeigen lassen, HTTPS prüfen
- [ ] Produktions-URL aufrufen und Inhalt prüfen (DAEDALUS-Startseite, Produkte, 6 Einheiten)

## Launch-Schritt (erst ganz zum Schluss)

- [ ] `noindex,nofollow` aus `index.html`, `impressum.html`, `datenschutz.html` entfernen
      **und** `tests/site.test.js` Prüfung 5 anpassen (Assertion auf noindex streichen),
      damit die Tests nach dem Launch grün bleiben
- [ ] Erster Push nach dem Launch → Cloudflare-Deployment abwarten → Seite live prüfen

## Bewusst NICHT Teil des Launches

- Storefront/Shop (in ENTROTOPIA geblockt bis Gewerbe, Payhip, Rechtstexte final –
  siehe `site/LAUNCH_CHECKLIST.md` dort)
- Worker + D1 + Admin (liegt in `archive/`, noch nicht angebunden)
- `public/app.html` / `public/testphase.html` bleiben als frühere Experimente verlinkt,
  sind aber keine aktiven Angebote
