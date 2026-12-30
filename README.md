# Nightfall 3.0 — Interface & Mobile Update
Inoffizieller, nicht-kommerzieller Anime-Manager **for AniList**. Statische Web-App ohne Backend. Keine vorinstallierte persönliche Liste, keine echten Zugangstokens, keine Client Secrets.

## GitHub Pages einrichten
1. Diese ZIP-Datei entpacken. **Die Dateien direkt** in die Wurzel eines neuen öffentlichen Repositorys hochladen (nicht die ZIP selbst und nicht die alte Nightfall-HTML-Datei). `index.html` muss direkt im Publishing-Verzeichnis liegen.
2. Repository > Settings > Pages > Build and deployment > Deploy from a branch > `main` > `/(root)` > Save. Die angezeigte HTTPS-Adresse öffnen.
3. Bei eigener Domain: In Pages die Domain eintragen, die DNS-Einträge gemäss GitHub-Anleitung setzen, Domain verifizieren und Enforce HTTPS aktivieren (DNS/SSL-Bereitstellung kann dauern). Die endgültige Domain zuerst konfigurieren.
4. In AniList > Settings > Developer die bestehende Nightfall-App (Client-ID 61951) öffnen. Als **Redirect URL** exakt die endgültige HTTPS-Startadresse mit abschliessendem Slash eingeben, z.B. `https://DEIN-NAME.github.io/nightfall/` oder `https://DEINE-DOMAIN/`. Nur die wirklich verwendete Adresse eintragen. Ohne `index.html`, ohne Query, ohne Fragment. Keine Redirect-URL für die alte PIN-Anmeldung beibehalten, falls diese Client-ID für die neue Web-App verwendet wird. Die alte lokale Anmeldung benötigt gegebenenfalls eine separate Client-ID.
5. Nightfall über genau diese HTTPS-Adresse öffnen und auf Mit AniList anmelden klicken. Die Authorisierung findet ausschliesslich auf anilist.co statt. Der Login verwendet die in AniList registrierte Redirect URL, ohne sie erneut als Query-Parameter zu übergeben. Wenn die Rückmeldung keinen korrekten OAuth-State enthält, wird sie absichtlich abgewiesen. Bitte dann keinen Sicherheitscheck deaktivieren.
6. In Settings > Verbindung & Daten > Nightfall-Einstellungen / Sicherung importieren kannst du die **lokal** exportierten Einstellungen der alten App importieren (das korrekte Konto muss vorher verbunden sein). Persönliche JSON-Dateien und alte Nightfall-Dateien niemals ins öffentliche GitHub-Repository hochladen.

## Anmeldung / Sicherheit
- Die Client-ID identifiziert die OAuth-Anwendung, ist öffentlich und kein Secret.
- Zugriffstoken nur im Arbeitsspeicher; keine Tokens in localStorage, sessionStorage, Service-Worker-Cache oder Exporten. Ein zufälliger kurzlebiger OAuth-State wird im sessionStorage verwahrt, nach der Rückmeldung gelöscht und geprüft; die Rückmeldung wird aus der URL entfernt. Die tatsächliche Konto-ID wird via AniList Viewer geprüft.
- Nach Neuladen oder Schliessen der App versucht Nightfall bei einem bereits verbundenen Konto automatisch eine neue Autorisierung (in Settings deaktivierbar). Bei Offline-Status oder fehlgeschlagenem Erreichbarkeitstest bleibt die letzte Liste sichtbar; eine ausbleibende OAuth-Rückmeldung wird nicht in einer Schleife wiederholt. Falls AniList eine Anmeldung oder Zustimmung fordert, kann Nightfall sie nicht umgehen. Offline gehen pausiert die automatische Anmeldung bis zum nächsten manuellen Login.
- Offline-Modus hält optional nur den letzten erfolgreichen Listenstand dieses Kontos lokal, keine Serverkopie, keine Archivierung, keine automatischen Offline-Schreibaufträge. Der Service Worker speichert nur statische App-Dateien. Cover können offline fehlen. Lokale persönliche Daten sind für andere Personen mit Zugang zum selben Browserprofil lesbar; auf gemeinsam verwendeten Geräten Offline-Cache deaktivieren oder lokale Daten löschen.
- Das Konto ist nach GitHub Pages technisch nicht serverseitig abschottbar; private Daten und Schreibrechte werden von AniList geschützt. Es gibt keine serverseitige Session und keine Zugangskontrolle auf die öffentlichen HTML-/JS-Dateien.
- Abmelden und lokale Daten löschen entfernt den aktuell ausgewählten Account, Alle lokalen Nightfall-Daten löschen entfernt zusätzlich andere lokale Profile. Eine echte Token-Widerrufung muss über AniList erfolgen.
- GitHub Pages erlaubt keine eigenen HTTP-Sicherheitsheader; die HTML-Datei enthält eine Content Security Policy als Meta-Tag. Nur lokale JS-Dateien, keine Drittanbieter-Skripte. Bilder von AniList-CDNs. Keine Streaming-Integrationen.
- Nightfall unterstützt Score-Systeme POINT_100 und POINT_10_DECIMAL; bei anderen Formaten bitte das Format in AniList umstellen.
- Das ist ein ergänzender AniList-Client, kein unabhängiger Tracking-Dienst. Die AniList-API-Nutzungsbedingungen verbieten konkurrierende nicht-komplementäre Dienste, Massendatensammlung und die Nutzung als Backup-Dienst. Vor breiter öffentlicher Verbreitung die Zulässigkeit mit AniList abklären.

## Offene Sequels
Unter Entdecken > Offene Sequels erscheinen nicht abgeschlossene Fortsetzungen bereits gesehener Anime (auch später in der Kette und ausserhalb der eigenen Liste). Nur AniList-Prequel-/Sequel-Beziehungen, keine vermuteten Titelzuordnungen. Filter für direkte Staffel, Veröffentlichung und Listenstatus; weitere Ketten werden in begrenzten Batches geladen. Offline sind die aus der zuletzt synchronisierten Liste bekannten Beziehungen verfügbar. Keine automatischen Listenänderungen.

## Bedienung & Sprache
- Deutsch/Englisch in der oberen Leiste oder unter Einstellungen > Darstellung; die Sprache wird lokal pro Browser gespeichert. Anime-Namen, Custom Lists, Notizen und von AniList gelieferte Beschreibungen werden nicht automatisch übersetzt.
- Titel und Cover öffnen interne Anime-Details. Der Stift bzw. Bearbeiten öffnet die Bearbeitung. Die interne Detailansicht bietet Übersicht, Charaktere und Synchronsprecher, Mitwirkende, Franchise/Verknüpfungen (inklusive Manga), Empfehlungen, Bewertungs- und Statusverteilungen, Rezensionen sowie Folgentermine. Einzelne Charakter-, Personal-, Manga- und Rezensionsdetails sind intern aufrufbar. Weitere Daten werden erst beim Öffnen des jeweiligen Bereichs geladen, paginiert und begrenzt für die Sitzung gecacht; offline sind bekannte Daten verfügbar. Die verfügbaren Daten hängen von der AniList-API ab. Keine externen Anime-/Profil-Links in den Ansichten.
- Dialoge schliessen durch einen Klick auf den Hintergrund, ausser beim Speichern. Ungespeicherte Formularänderungen werden dabei verworfen, nicht übertragen. Das Hover-Infofenster ist entfernt.
- Mobil: untere Navigation, Cover-Ansicht als Standard, angepasste Filter, Dialoge und Touch-Flächen.

## Installation und Updates
- Chrome/Edge: Browser-Menü > App installieren. iOS/Safari: Teilen > Zum Home-Bildschirm (sofern unterstützt).
- Updates: Die neuen statischen Release-Dateien auf denselben Branch laden. Der Service Worker verwendet versionierte App-Shell-Caches; nach dem Update die Website neu laden. Dabei ist eine erneute AniList-Autorisierung erforderlich.
- Die eigene Listenreihenfolge gilt lokal in Nightfall, nicht für die AniList-Anzeige. Custom Lists erstellen, leere löschen und Mitglieder verschieben bleiben möglich. Umbenennen bestehender Listen bitte in AniList selbst vornehmen, damit keine Mitgliedschaften durch eine fehlerhafte Migration verlorengehen.

## Vor dem echten Release prüfen
- Erst mit dem eigenen Konto einloggen und Konto-Namen prüfen; keine Änderung an AniList bis zum bestätigten Schreibvorgang.
- Testweise eine bewusst ausgewählte Bewertung ändern und zurücksetzen.
- Offline-Cache, erneutes Öffnen, Logout und App-Installation im eigenen Browser prüfen.
- DevTools: keine Tokens im Local Storage, Session Storage (nur OAuth-State während des Login-Vorgangs), Cache Storage oder URL nach dem Login.
- Status: Automatisierte Regressions- und simulierte OAuth-Sicherheitstests bestanden. Echter AniList-Login, GitHub-Domain, PWA-Installation und visuelle Prüfung noch nicht live verifiziert.

## Dokumentation
- https://docs.anilist.co/guide/auth/implicit
- https://docs.anilist.co/guide/terms-of-use
- https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site

## Cast & Benachrichtigungen
- Charaktere als kompakte Porträtkarten, Synchronsprecher in einer eigenen Ansicht, Mitwirkende als gleich hohe Karten mit vollständigen Aufgaben im Profil (mehrere Rollen derselben Person innerhalb der geladenen Seite zusammengefasst).
- Gelesene Meldungen werden unabhängig von den Programmeinstellungen pro AniList-Konto lokal gespeichert. Dieselbe Episode bleibt auch nach ihrem Sendetermin gelesen. Neue Episoden und geänderte Veröffentlichungsstatus bei Fortsetzungen bleiben neue Meldungen. Filter für ungelesene Meldungen und einzeln als gelesen markieren. Keine geräteübergreifende Synchronisation; lokale Kontodaten löschen entfernt auch den Lesestatus.

## Eclipse & Direktlinks
Eclipse war das vorherige Standarddesign (Spectra wird beim ersten Start einmalig migriert; Classic und Cinema bleiben unverändert). Unter Darstellung stehen Eclipse, Manga, Spectra, Cinema und Classic zur Auswahl. Manga verwendet einen festen roten Akzent und monochrome Cover; eigene Primär- und Sekundärfarben sind in den anderen Designs möglich. Animationsschalter und Systemeinstellung für reduzierte Bewegung bleiben wirksam. Detailansicht nutzt nahezu die gesamte verfügbare Bildschirmfläche, mobil responsive.

Anime-Links sind statische, öffentliche Routen wie `/#anime/20`. Mittelklick oder STRG/CMD-Klick auf Anime-Titel bzw. Cover öffnet die Detailansicht in einem neuen Tab. Die Route enthält ausschliesslich die öffentliche AniList-Media-ID, nie Kontodaten oder einen Token. Direktlinks öffnen öffentlich bzw. aus dem Offline-Cache, ohne zuerst auf die AniList-Autorisierung umzuleiten. Zum Bearbeiten in einem neuen Tab ist ggf. eine Anmeldung erforderlich; deren Rückkehr kann die validierte Media-ID wieder öffnen. Normales Homepage-Öffnen behält die automatische Anmeldung bei. Kein neuer Backend-/Admin-Zugang; GitHub Pages kann private Administrationsfunktionen nicht sicher serverseitig schützen.

## Übersichtliche Bedienung
Das standardmässig aktivierte übersichtliche Layout zeigt in der Anime-Liste zunächst Suche, Sortierung und Cover-/Tabellenwechsel. Weitere Filter sind einklappbar; gesetzte Filter werden als einzeln entfernbare Chips angezeigt. Alle Status-Tabs und Custom Lists bleiben zugänglich. Weniger häufig genutzte Profilansichten sind unter Weitere Ansichten. Das Dashboard komprimiert Watching und Next Up, zuletzt angesehene und angepinnte Anime sind einklappbar; Hall of Fame bleibt sichtbar. Einstellungen sind in logische Abschnitte aufgeteilt. Unter Bedienung & Effekte lässt sich das übersichtliche Layout abschalten.

## Detailansicht: feste Fenstergrösse und Vorladen
Die Anime-Detailansicht behält über alle Tabs dieselbe responsive Breite und Höhe. Kopf und Aktionen bleiben sichtbar; nur der Inhaltsbereich scrollt. Zuerst werden die Übersichtsdaten geladen, dann die ersten Seiten aller übrigen Tabs in einer gemeinsamen öffentlichen, schreibgeschützten AniList-Anfrage. Bereits geladene Daten werden sitzungsintern wiederverwendet; beim Wechsel erfolgt keine weitere Anfrage. Weitere Seiten und einzelne Personen- oder Rezensionsprofile werden bei Bedarf geladen. Bei fehlender Verbindung oder fehlgeschlagenem Vorladen bleibt die manuelle Wiederholung möglich. Keine Änderungen an OAuth, Kontozugriff oder Listen.

## Nova – Design, Sprache und flüssigere Details
Nova war das vorherige Standarddesign. Die früheren Designs sind seit dem Collection-Update nicht mehr auswählbar. Nova verwendet eine markante Sci-Fi-Farbwelt, grosse Anime-Banner, kontrastreichere Typografie, ein kombiniertes Dashboard mit Kennzahlen rechts auf breiten Bildschirmen sowie kompaktere Detailansichten. Eigene Farben, reduzierte Bewegung und mobile Navigation bleiben verfügbar.

Die englische UI-Übersetzung enthält vollständige Labels statt gemischter Satzteile (z. B. Continue watching), auch nach Bannerwechsel, Suche und dynamischen Aktualisierungen. Anime-Titel und von AniList gelieferte Beschreibungen bleiben Originaldaten. Eigene Custom-List-Namen bleiben erhalten.

Beim Öffnen der Details werden Dashboard und Hintergrund für die Dauer der Detailansicht ausgeblendet und ihre Animationen pausiert. Nur der Inhaltsbereich scrollt; Banner, Tabs und Aktionen bleiben fest. Das reduziert die zu zeichnende Fläche. Die bisherige Vorlade-Logik bleibt erhalten. Automatisierte Regression und OAuth-Sicherheitstests bestanden; Live-Browser-Test konnte in dieser Umgebung nicht ausgeführt werden, daher keine gemessene Bildrate.

## Event Horizon – Signature-Design
Event Horizon verbindet die fast schwarze, ruhige Oberfläche von Eclipse mit den warm-kühlen Kontrasten von Nova. Das neue Design wird bei Neuinstallation und für bisherige Eclipse-/Nova-Nutzer einmalig vorausgewählt. Seit dem Collection-Update bleibt ausschliesslich Event Horizon aktiv.

- Seitenkopf mit maximal drei schräg geschnittenen Covermotiven aus den jeweils bereits geladenen Daten (z. B. Watching, Planning, Completed, Favoriten, Discovery). Keine zusätzlichen AniList-Datenanfragen; Bilder werden lazy geladen. Wo keine geeigneten Motive verfügbar sind, erscheint eine dezente CSS-Orbitkante. Einstellung Hintergrund = Schlicht blendet die Coverstreifen aus.
- Einheitliches Schwarz-/Graphit-Design für Navigation, Listen, Kalender, Statistik, Einstellungen und Dialoge. Dashboard mit breitem Animebanner, Kennzahlen daneben, Anime-Farben, Lichtkante und Filmstreifen. Bildkarten erhalten beim Überfahren einen kurzzeitigen Folienglanz.
- Keine Partikel, keine dauerhaft laufende zusätzliche Animation. Seiteneffekte beachten die Bewegungseinstellung und die OS-Einstellung für reduzierte Bewegung. Die fixe, separat scrollende Detailansicht und das Vorladen aus den vorherigen Updates bleiben unverändert.

Automatisierte Regressions- und Sicherheitstests bestanden, einschliesslich der Ansichtsköpfe aller Hauptbereiche, Designwechsel und keiner zusätzlichen API-Anfrage durch die Coverauswahl. Browserdarstellung und reale Bildrate konnten hier nicht live verifiziert werden.

## Collection Update

- Franchise Progress zählt bekannte veröffentlichte Anime-Verknüpfungen inklusive Filme und Specials; nicht veröffentlichte und unbekannte Titel werden separat angegeben.
- Sequel Radar zeigt Kategorien, nächste bekannte Termine sowie die bisherigen Filter. Keine Aussage über Dub- oder Streaming-Verfügbarkeit.
- Rating Neighbours vergleicht Bewertungen während der Eingabe, ohne sie zu verändern.
- The Gallery ist ein zusätzlicher paginierter Covermodus; Masterpiece Cards markiert persönliche Bewertungen ab 9,5 und bietet einen Filter.
- Anime Constellation gruppiert die Sammlung nach dem jeweils seltensten zugeordneten Genre, Detailsterne nach Bewertung mit bekannten direkten Sequel-Verbindungen.
- Nightfall Passport: lokaler PNG-Export mit optionalem Namen und Bewertungen, keine Zugangsdaten und kein automatischer Upload.
- Completion Ritual: bestätigte Abschlüsse und neue 10,0-Bewertungen werden durch kurze genreabhängige Szenen mit Anime-Artwork hervorgehoben; Bewegung lässt sich deaktivieren.
- Event Horizon ist das einzige aktive Design. Akzentfarben, Hintergründe und Bewegung bleiben einstellbar.

Keine zusätzlichen API-Anfragen durch die neuen Berechnungen; Sequel Radar nutzt bestehende Sequel-Daten. Automatisierte Tests bestanden; reale Browserdarstellung und Performance nicht live gemessen.
