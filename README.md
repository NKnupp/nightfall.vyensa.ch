# Nightfall 3.0 — The Release
Inoffizieller, nicht-kommerzieller Anime-Manager **for AniList**. Statische Web-App ohne Backend. Keine vorinstallierte persönliche Liste, keine echten Zugangstokens, keine Client Secrets.

## Anmeldung / Sicherheit
- Die Client-ID identifiziert die OAuth-Anwendung, ist öffentlich und kein Secret.
- Zugriffstoken nur im Arbeitsspeicher; keine Tokens in localStorage, sessionStorage, Service-Worker-Cache oder Exporten. Ein zufälliger kurzlebiger OAuth-State wird im sessionStorage verwahrt, nach der Rückmeldung gelöscht und geprüft; die Rückmeldung wird aus der URL entfernt. Die tatsächliche Konto-ID wird via AniList Viewer geprüft.
- Nach Neuladen oder Schliessen der App ist eine erneute Autorisierung erforderlich. Optional kann Nightfall in Settings beim Öffnen automatisch zu AniList weiterleiten. Das speichert kein Passwort und umgeht keine Zustimmung.
- Offline-Modus hält optional nur den letzten erfolgreichen Listenstand dieses Kontos lokal, keine Serverkopie, keine Archivierung, keine automatischen Offline-Schreibaufträge. Der Service Worker speichert nur statische App-Dateien. Cover können offline fehlen. Lokale persönliche Daten sind für andere Personen mit Zugang zum selben Browserprofil lesbar; auf gemeinsam verwendeten Geräten Offline-Cache deaktivieren oder lokale Daten löschen.
- Das Konto ist nach GitHub Pages technisch nicht serverseitig abschottbar; private Daten und Schreibrechte werden von AniList geschützt. Es gibt keine serverseitige Session und keine Zugangskontrolle auf die öffentlichen HTML-/JS-Dateien.
- Abmelden und lokale Daten löschen entfernt den aktuell ausgewählten Account, Alle lokalen Nightfall-Daten löschen entfernt zusätzlich andere lokale Profile. Eine echte Token-Widerrufung muss über AniList erfolgen.
- GitHub Pages erlaubt keine eigenen HTTP-Sicherheitsheader; die HTML-Datei enthält eine Content Security Policy als Meta-Tag. Nur lokale JS-Dateien, keine Drittanbieter-Skripte. Bilder von AniList-CDNs. Keine Streaming-Integrationen.
- Nightfall unterstützt Score-Systeme POINT_100 und POINT_10_DECIMAL; bei anderen Formaten bitte das Format in AniList umstellen.
- Das ist ein ergänzender AniList-Client, kein unabhängiger Tracking-Dienst. Die AniList-API-Nutzungsbedingungen verbieten konkurrierende nicht-komplementäre Dienste, Massendatensammlung und die Nutzung als Backup-Dienst. Vor breiter öffentlicher Verbreitung die Zulässigkeit mit AniList abklären.

## Installation und Updates
- Chrome/Edge: Browser-Menü > App installieren. iOS/Safari: Teilen > Zum Home-Bildschirm (sofern unterstützt).
- Updates: Die neuen statischen Release-Dateien auf denselben Branch laden. Der Service Worker verwendet versionierte App-Shell-Caches; nach dem Update die Website neu laden. Dabei ist eine erneute AniList-Autorisierung erforderlich.
- Die eigene Listenreihenfolge gilt lokal in Nightfall, nicht für die AniList-Anzeige. Custom Lists erstellen, leere löschen und Mitglieder verschieben bleiben möglich. Umbenennen bestehender Listen bitte in AniList selbst vornehmen, damit keine Mitgliedschaften durch eine fehlerhafte Migration verlorengehen.

## Dokumentation
- https://docs.anilist.co/guide/auth/implicit
- https://docs.anilist.co/guide/terms-of-use
- https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site
