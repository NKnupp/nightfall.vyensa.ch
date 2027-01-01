# Nightfall 3.2.4 — Event Horizon · Everyday Release

Inoffizieller, nicht-kommerzieller Anime-Manager für AniList. Vollständiges statisches Release für GitHub Pages. Keine vorinstallierte persönliche Anime-Liste, keine Zugangstokens und keine Client Secrets.

## Bestehende Website aktualisieren

1. ZIP entpacken. Die enthaltenen Dateien direkt in das bisherige GitHub-Pages-Publishing-Verzeichnis hochladen und ersetzen. Das ZIP selbst muss nicht ins Repository.
2. `index.html` muss im Publishing-Verzeichnis liegen. `.nojekyll` beibehalten; `CNAME` ist für **nightfall.vyensa.ch** enthalten. Bei einer anderen Domain nur die dazu passende Domainkonfiguration verwenden. Bestehende Repository-Einstellungen und DNS-Einträge nicht löschen.
3. Warten, bis GitHub Pages den Commit veröffentlicht hat. Die Website neu laden; beim ersten Besuch kann der bisherige Service Worker noch die alte Version anzeigen. Nach dem Update-Hinweis nochmals neu laden. Die Versionsnummer steht in den Einstellungen.
4. **Kein Browser-Reset nötig.** Die bisherige Domain, OAuth-Konfiguration, lokale Datenspeicher-Namensräume und AniList-Konto-Zuordnung bleiben gleich. Die vorhandenen Browser-Einstellungen und der letzte Sync bleiben auf derselben Domain verfügbar. Ein neuer Browser verfügt naturgemäss nicht über die lokalen Daten.

Vor grösseren Umstellungen kann unter Einstellungen > Verbindung & Daten eine persönliche Sicherung der lokalen Programmeinstellungen exportiert werden. Persönliche Sicherungen niemals ins öffentliche GitHub-Repository laden.

## Neue Installation

- GitHub > Repository > Settings > Pages: Deploy from a branch, die gewünschte Branch und das Publishing-Verzeichnis wählen.
- Die Domain in den Pages-Einstellungen konfigurieren und HTTPS aktivieren. Der mitgelieferte CNAME ist auf nightfall.vyensa.ch eingestellt.
- AniList > Settings > Developer: Für Client-ID 61951 muss die Redirect URL exakt der endgültigen HTTPS-Startadresse mit abschliessendem Slash entsprechen, also `https://nightfall.vyensa.ch/`. Keine PIN-Redirect-URL, Query oder Fragmente.
- Die Website über diese Adresse öffnen und bei AniList anmelden. Keine AniList-Zugangsdaten direkt in Nightfall eingeben.
- Alle fünf AniList-Bewertungsformate werden unterstützt: POINT_100, POINT_10_DECIMAL, POINT_10, POINT_5 und POINT_3.

## Funktionen und Bedienung

- **Dashboard:** rotierende Anime-Banner, flexible Anordnung, Hall of Fame (je Franchise die erste Hauptstaffel), Next Up, aktuelle Folgen, zuletzt abgeschlossen, Pins und zuletzt angesehen.
- **Anime-Liste:** Watching, Planning, Completed, Paused, Dropped und Favoriten. Eigene AniList Custom Lists werden gruppiert. Tabelle und Coveransicht, Suche, Sortierung, gespeicherte Filter, Mehrfachauswahl, Quick Edit, Drag & Drop und Kontextmenü.
- **Bearbeiten:** Status, Score im eigenen AniList-Format, Fortschritt, Notizen und Custom Lists. Optional automatische Verwaltung von Hide from Status Lists. Rating Neighbours zeigt ähnlich bewertete Anime ohne eine Bewertung automatisch zu ändern.
- **Entdecken:** Anime-Suche, Franchise Timeline und Franchise Progress, Release Calendar und Sequel Radar. Die Timeline verwendet bekannte AniList-Beziehungen; weitere Beziehungen werden bei Verbindung nachgeladen. Termine sind AniList-Termine, nicht automatisch deutsche Synchron- oder Streamingtermine.
- **Anime-Details:** interne Übersicht, Charaktere und Synchronsprecher, Mitwirkende, Franchise, Empfehlungen, Statistiken, Rezensionen und Folgentermine. Erster Überblick und danach Vorladen der ersten Seiten der Detail-Tabs; weitere Seiten bei Bedarf. Titel und Cover können in einem neuen Browser-Tab geöffnet werden.
- **Profil & Analyse:** Statistiken, Geschmacksprofil, Tier Lists, Verlauf, Anime Wrapped, Social Hub und Nightfall Passport. PNG-Exporte entstehen lokal.
- **Einstellungen:** Sprache, Akzentfarben, Hintergrund und Bewegung, Sidebar, kompakter Modus, eigene Listen, Listenpflege, Ranking Lab, Filter und Datensicherung. Event Horizon bleibt das einzige Design.
- **Benachrichtigungen:** Lesestatus wird pro Konto lokal gespeichert. Abschlussanimationen laufen nur kurz und können deaktiviert werden.
- **Tastatur:** Ctrl/Cmd+K öffnet die Command Palette; Escape oder Klick neben den Dialog schliesst diesen, ausser während der Speicherung. Ungespeicherte Formularänderungen werden dabei nicht übertragen. Custom Selects besitzen Tastaturnavigation.

Die deutsche/englische Oberfläche kann umgeschaltet werden. Anime-Titel, eigene Listen, Rezensionen, Notizen und AniList-Originalbeschreibungen werden nicht automatisch übersetzt.

## Synchronisation und Sicherheit

- OAuth-Anmeldung ausschliesslich bei AniList. Die Client-ID ist öffentlich, kein Secret. Das Access-Token bleibt im Arbeitsspeicher und wird nicht in Local Storage, Session Storage, Exporten oder Service-Worker-Caches abgelegt.
- Ein kurzlebiger kryptografisch zufälliger OAuth-State wird vor der Weiterleitung im Session Storage abgelegt und bei der Rückmeldung geprüft und entfernt. OAuth-Rückgabeparameter werden aus der URL entfernt. Die Konto-ID wird durch AniList Viewer bestätigt.
- Automatischer Login ist optional und versucht bei einem bekannten Konto eine neue Autorisierung. Nightfall kann AniList-Anmeldung oder Zustimmung nicht umgehen. Offline bleibt die letzte erfolgreich synchronisierte Liste sichtbar.
- Schreibvorgänge verwenden bestehende Feldprüfungen und Konflikterkennung. Keine automatische Wiederholung fehlgeschlagener Schreibanfragen. Rate-Limits werden eingehalten; bei überschrittenem Limit warten und erneut versuchen.
- Lokaler Cache ist optional, kontogetrennt und enthält den zuletzt erfolgreich gespeicherten Listenstand. Cover können offline fehlen. Es gibt keine serverseitige Datenbank, keine automatische Offline-Schreibwarteschlange und keine Streaming-Integration.
- Der Service Worker speichert nur bekannte statische Release-Dateien. Keine GraphQL-Anfragen, Tokens oder personenbezogene Listen in dessen Cache. Die HTML-Datei verwendet eine Content Security Policy; GitHub Pages bietet keine eigenen HTTP-Sicherheitsheader für diese statische Anwendung.
- Die öffentlichen HTML-/CSS-/JS-Dateien sind für alle einsehbar. AniList autorisiert private Daten und Änderungen. Lokale persönliche Daten können von Personen mit Zugriff auf dasselbe Browserprofil gelesen werden. Auf gemeinsam genutzten Geräten Offline-Cache deaktivieren oder lokale Kontodaten löschen.
- Abmelden trennt die Sitzung, lässt auf Wunsch die Offline-Vorschau bestehen. Kontodaten löschen entfernt die lokalen Daten des aktuellen Kontos; alle Nightfall-Daten löschen entfernt alle lokalen Profile. Eine tatsächliche Token-Widerrufung erfolgt bei AniList.
- AniList-Nutzungsbedingungen gelten weiterhin; vor einer breiteren öffentlichen Nutzung sind die API-Vorgaben zu beachten.

## 3.2.4 — Add-Hotfix

- Der Add-Dialog im Sequel Radar und in Anime-Details verwendet bereits bekannte Anime-Daten ohne zusätzliche API-Anfrage. Erst beim bestätigten Speichern wird AniList kontaktiert.
- Wenn keine Anime-Daten vorliegen, erfolgt eine öffentliche Metadaten-Anfrage ohne Token. Netzwerkfehler erhalten eine verständliche Meldung; Speicherung wird bei Fehlern nicht automatisch wiederholt.

## 3.2.3 — Tab-Titel

- Browser-Tabs zeigen den Namen des geöffneten Anime. Beim Schliessen wird der normale Nightfall-Titel wiederhergestellt.

## 3.2.2 — Login- und Cache-Hotfix

- Bewertungsfunktionen sind beim Übergang von einem älteren Core kompatibel, ohne Bewertungen oder lokale Daten zu verändern.
- CSS und JavaScript erhalten dateispezifische Versions-URLs. Der Service Worker speichert genau diese URLs und prüft die Integrität der Release-Dateien beim Installieren; unvollständige oder nicht passende Updates werden nicht aktiviert.
- Für diese Version wird die vollständige ZIP empfohlen. Nach Veröffentlichung neu laden, ggf. nochmals mit Strg+F5. Lokale Daten nicht löschen.

## 3.2.1 — Hotfix

- Kontextmenüs schliessen sich bei Klick auf eine Aktion sofort.
- Neue Tabs mit direkten Anime-Links versuchen ebenfalls die automatische AniList-Anmeldung, sofern sie aktiviert ist. Der ausgewählte Anime wird nach der Rückkehr geöffnet; bei fehlender Verbindung bleibt die Offline-Ansicht verfügbar.
- Keine Änderung der Token-Speicherung: nur im Arbeitsspeicher, keine dauerhafte Speicherung und keine Weitergabe zwischen Tabs.

## 3.2.0 — Änderungen

- Startseite mit Gastzugang zur Discovery und Ersteinführung für neue Konten; die bestehenden Nutzer werden nicht neu eingerichtet.
- Eigene Custom Lists können unter Einstellungen > Listenzuordnung beliebigen Watching-/Planning-Bereichen und Priority-/Next-Up-/W2G-Rollen zugewiesen werden. Automatische Erkennung der bisherigen Namen bleibt Standard.
- Optionale Listenvorlage: nur fehlende Listen anlegen, mit Vorschau und ausdrücklicher Bestätigung. Keine automatische Änderung von AniList-Listen oder Mitgliedschaften.
- Alle fünf Score-Formate: native Eingabe in Bearbeitungsdialog und Tabellen-Quick-Edit; einheitliche analytische Anzeige 0–10. Rating-Lab-Vorschläge werden vor dem Push auf den gewählten Score-Typ gerundet. Unveränderte Werte werden nicht neu geschrieben.
- Einstellungen > Hilfe & Nightfall: Bedienungsanleitung, Einführung, Datenschutz & About, Verbindungsdiagnose, Update Center, Installation und optionaler Performance-Modus.
- Diagnoseexport enthält nur technische Statuswerte ohne Token, Konto-ID, Nutzernamen oder Anime-Daten. Kein automatischer Versand, keine Telemetrie.
- Lokale VM-Regressionen prüfen bestehende Features und die neuen Kontoeinstellungen. Die Live-OAuth-Anmeldung und die reale Browserdarstellung wurden nicht getestet.

## 3.1.0 — Änderungen

Keine neuen, entfernten oder umbenannten Benutzerfunktionen gegenüber dem Collection Cleanup.

- Das ausgelieferte CSS enthält nur noch aktive Event-Horizon- und gemeinsame Layout-Regeln; die ungenutzten historischen Designer-Regeln wurden beim Build entfernt, ohne die aktive Kaskadenreihenfolge zu ändern.
- Wiederholte Anime-ID-Lookups verwenden einen Index; unnötige Topbar-Neurenderings entfallen. Suchoptionen aktualisieren nur den vorherigen und neuen hervorgehobenen Eintrag.
- Einheitliche Prüfung des Typs gespeicherter/importierter Einstellungen und Migration älterer Ansichts-Referenzen. Kontogetrennter Cache und OAuth-Namensräume bleiben erhalten.
- Dialogfokus, Tastaturnavigation, Scrollposition bei asynchronen Anime-Details und mobile Listen-Defaults wurden bereinigt.
- Alte Franchise-Anfragen können nach einem Account-Wechsel keine Fehler oder Cache-Einträge mehr in die neue Sitzung übertragen. Offline werden keine weiteren Franchise-Anfragen gestartet.
- Lokale Sicherheitstests und automatisierte Funktionsregressionen für sämtliche 20 Ansichten wurden ausgeführt. Keine echte AniList-Mutation für die Tests, keine echte Anmeldung. Die tatsächliche Browserdarstellung, das Live-OAuth-Verhalten und die Bildrate konnten in dieser Umgebung nicht live getestet werden.

