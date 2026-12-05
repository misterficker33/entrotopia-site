# entrotopia-site

Öffentliche, statische Landingpage für **entrotopia.de**. Wird über Cloudflare Pages aus dem Branch `main` bereitgestellt (Details und Anleitung: `CLOUDFLARE.md`).

**Primärer Deployment-Weg:** Cloudflare Pages, Produktionsbranch `main`, Build-Befehl leer, Ausgabeordner `.`. Es gibt bewusst genau diesen einen Weg; die frühere, nie verbundene Worker-Konfiguration (`wrangler.toml`) mit abweichender Startseite in `public/` liegt in `archive/`.

## Inhalt

| Datei/Pfad | Zweck |
| --- | --- |
| `index.html` | DAEDALUS-Landingpage („Zeig es einmal“) mit Übersicht aller Produkte und ehrlichem Status; Vorgängerversionen liegen in `archive/` |
| `public/app.js` | Lokales Lead-Tracking-Tool (Normalisierung, Filter, Risiko-Bewertung, CSV-Export, Follow-up-Entwürfe) |
| `tests/app.test.js` | Node-Tests für das Lead-Tracking (`node tests/app.test.js`) |
| `tests/site.test.js` | Reproduzierbarer Build-Test: prüft Deployment-Eindeutigkeit, alle lokalen Verweise, Pflichtseiten und `noindex` (`node tests/site.test.js`) |
| `datenschutz.html`, `impressum.html` | Rechtliche Pflichtseiten |
| `CNAME` | Custom Domain `entrotopia.de` |
| `archive/` | Sicherung der Seite vor dem Redesign vom 06.11.2026 sowie der zurückgezogenen Worker-Konfiguration |

## Status

- Statisch, kein Build-Schritt, keine Datenbank, kein Admin-Backend in diesem Repo.
- Vor jedem Deployment `node tests/site.test.js` und `node tests/app.test.js` ausführen; beide müssen grün sein.
- Die Seite bleibt vorerst auf `noindex,nofollow` und ohne Shop (siehe `CLOUDFLARE.md`).
- Ein GitHub-Update ist **nicht** automatisch eine bestätigte Cloudflare-Veröffentlichung; Deployments in Cloudflare separat prüfen.
- Die spätere volle Plattform (Worker + D1 + Admin) ist noch nicht eingebunden; Anforderungsschritte stehen in `CLOUDFLARE.md`.

## Verwandte Projekte

- [ENTROTOPIA](https://github.com/misterficker33/ENTROTOPIA) – lokale Forschungsplattform und DAEDALUS-Produktkern.
