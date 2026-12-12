# Gra prezentowa na wigilijkę

- Ekran prowadzącego: https://aakton.github.io/wigilijka-gra-prezentowa/
- Próby i ustawienia: https://aakton.github.io/wigilijka-gra-prezentowa/?rehearsal=1
- Panel współorganizatora: https://aakton.github.io/wigilijka-gra-prezentowa/?editor=1
- Gracze dołączają kodem QR z ekranu prowadzącego. Każdy pokój ma własny link.

## Prowadzenie

Otwórz ekran na komputerze podłączonym do dużego ekranu. `M` pokazuje i ukrywa menu, `G` otwiera plan i edytory; pilot lub strzałka w prawo może zakończyć odliczanie w quizie i komunikacie. W quizie gra doliczy odpowiedzi wybrane przed skróceniem czasu, a kolejne naciśnięcie po odsłonięciu wyniku otworzy następne pytanie. `F` włącza pełny ekran, `U` wycisza tło. Przeglądarka prowadzącego musi pozostać otwarta podczas gry — to ona prowadzi pokój i liczy punkty.

Quiz ma pięć edytowalnych rund. Ostatnie zaznaczenie, kolejność albo wpisana wartość zapisuje się po upływie czasu. GeoGuessr pokazuje wszystkie wskazania oraz najbliższe trafienie. Chronologię układa się przeciągając kafelki, a w logo Juniors odtwarza się kolor litery J. W rundzie ze zdjęciem grupowym maksymalnie 25% punktów zależy od szybkości ostatniego wskazania, pozostała część od celności.

Panel współorganizatora pozwala dodawać MP3 (maks. 25 MB), pytania oraz komunikaty. Przesłane MP3 są przechowywane w Supabase, a pytania i komunikaty w wspólnej konfiguracji. Obrazy PNG/JPG/WebP (maks. 10 MB przed kompresją) są zmniejszane i zapisywane z konfiguracją. Własne logo do kolorowania powinno mieć przezroczyste tło. Po edycji kliknij „Zapisz wszystko w chmurze”. Nie edytujcie równocześnie tych samych pól; ostatni zapis zastępuje wcześniejszy. Przed edycją na drugim urządzeniu użyj „Odśwież”.

Zmiany pytań podczas quizu są wczytywane po jego zresetowaniu. Przykładowe rundy można dowolnie podmienić, zmienić ich kolejność albo usunąć. W rundzie chronologii wpisz elementy w poprawnej kolejności; telefon pokaże je w innej kolejności.

## Uruchomienie lokalne i publikacja

Node.js 22 lub nowszy:

```sh
npm ci
npm run dev
npm test
npm run build
```

Push do gałęzi `main` uruchamia GitHub Actions i publikuje `dist` w GitHub Pages. W `vite.config.ts` ustawiono ścieżkę `/wigilijka-gra-prezentowa/`. Nie trzeba uruchamiać lokalnego serwera, żeby zagrać na innym komputerze — użyj opublikowanego linku.

Kod źródłowy funkcji chmurowej znajduje się w `supabase/functions/wigilijka-cloud/index.ts`. Istniejąca funkcja i magazyn audio są już wdrożone. GitHub Pages publikuje aplikację, a dane edytora pozostają w Supabase.

## Grafiki i źródła

Zdjęcie `public/santa-village.jpg`: Floppyjb, [Santa Claus Village](https://commons.wikimedia.org/wiki/File:Santa_Claus_Village.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Kopia w rozmiarze 1280 px, bez zmian kadru; licencja dotyczy zdjęcia. Współrzędne wioski: [oficjalna strona](https://santaclausvillage.info/info-and-tips/getting-here-and-moving-around/). Ilustracja `winter-village.svg` jest autorską ilustracją przygotowaną do rund „Sokole oko” i „Fragment”. Mapy: © OpenStreetMap contributors, wyświetlane przez Leaflet. Interfejs używa palety z dostarczonego PDF: bordo #2A0F12, krem #F4EAD6, złoto #E3BD78 i zieleń #1F4A3A.

## Pokaz i próby

Główny adres otwiera czysty pokaz: brak dolnego paska, drukowania kart, wyboru tempa i przycisków organizatora na slajdach. Naciśnij `M`, żeby je odsłonić; `Escape` zamyka menu i panele. Wersja `?rehearsal=1` pokazuje narzędzia prób i oznaczenie PRÓBA. Dolny pasek również pojawia się dopiero po wywołaniu menu.

Próby mają osobny pokój graczy. Przejście między próbą i pokazem rozpoczyna oddzielną sesję graczy, bez przenoszenia uczestników i punktów. Tempo bingo (2 / 2,5 / 3 / 4 / 5 sekund), zakres 1–75 / 1–90 i ustawienia kostki zmienisz w menu. „Zapisz ustawienia w chmurze” udostępnia je na innych komputerach i zachowuje do pokazu. Domyślnie bingo losuje co 2 sekundy, a cel kostki zmienia się co 20 sekund.

W melodii wizualizer zawsze działa. `P` odtwarza / zatrzymuje MP3, `O` odkrywa odpowiedź, `N` wybiera kolejny utwór. Pilotem `→`: start rund, odkrycie odpowiedzi, kolejny utwór, a po ostatnim utworze następny slajd. Nazwy plików i instrukcje techniczne są ukryte podczas pokazu. Bingo: `P` pauza / wznowienie, `W` kolejny zwycięzca. Kostka: `D` losuje. Komunikaty: `T` pauza / wznowienie, `R` reset czasu. Na koniec prób odśwież strony przed wejściem gości, aby wszyscy korzystali z aktualnej wersji.

## Test 100 graczy

Poprzednią wersję z sześcioma rundami sprawdzono 11 grudnia 2026 z użyciem 100 niezależnych klientów WebSocket przeciwko rzeczywistemu serwerowi Supabase i ekranowi prowadzącego uruchomionemu w Chrome. Wejścia rozpoczynały się wspólnie, z rozłożeniem subskrypcji na 1 sekundę takim jak w aplikacji. Każda runda otrzymała 100 odpowiedzi w oknie około 0,65 sekundy.

Wynik pełnego przebiegu (102 sekundy): 100/100 połączeń i wejść, 600/600 przyjętych odpowiedzi, 100/100 odbiorców podium, zero nieoczekiwanych rozłączeń i błędów transportu. Dziesięć celowych ponownych połączeń zachowało graczy i punktację. Sześćdziesiąt zduplikowanych odpowiedzi nie podwoiło punktów. Wszyscy kończyli z oczekiwanym wynikiem 6000 pkt. Potwierdzenie wejścia: p95 2160 ms, maksimum 2314 ms. Potwierdzenie odpowiedzi przez prowadzącego: p95 2408 ms, maksimum 3566 ms.

Odpowiedzi idą osobnym kanałem tylko do prowadzącego przez HTTP; telefony subskrybują wyłącznie zbiorcze aktualizacje. Aktualizacje są grupowane, maksymalnie jedna co 2,2 sekundy, zamiast po każdym graczu. Telefony ponawiają wiadomość do czasu potwierdzenia przez prowadzącego. Subskrypcja nie jest odtwarzana po każdym wpisanym znaku nicku. Duże obrazy pozostają poza wiadomościami Realtime. Ekran telefonu ładuje własny pakiet kodu bez całego panelu prowadzącego.

Kod QR jest wspólnym adresem dołączania i nie wyczerpuje się po zeskanowaniu. Automatyczny test odczytuje faktycznie wygenerowane PNG w pięciu rozmiarach (220, 260, 320, 520, 600 px) i porównuje dokładny adres pokoju. Zachowano cztery moduły jasnego marginesu i kontrast zgodny z paletą.

Test nie zastępuje próby z fizycznymi telefonami i Wi-Fi na sali. Nie symulował 100 pełnych przeglądarek ani 100 jednoczesnych pobrań wszystkich zasobów. Skanowanie z końca sali zależy od wielkości obrazu, ostrości projektora i aparatów. W czasie gry komputer prowadzącego i telefony potrzebują internetu; utrzymuj otwarty jeden ekran prowadzącego dla danego pokoju.

Powtórzenie testu jest świadomą operacją na prawdziwej chmurze. Otwórz pusty pokój prób, odczytaj jego kod z `G`, a następnie:

```sh
node scripts/load-test.mjs --room KOD --count 100 --duration 300 --out load-test-results.json
```

Rozpocznij quiz i przechodź dalej dopiero po komunikacie `ACK round=... 100/100`. Nie przechodź dwa razy, jeżeli timer sam odsłonił już odpowiedź. Po trzeciej rundzie zostaw odsłoniętą odpowiedź na kilka sekund, żeby wykonać próbę ponownego łączenia. Po ostatniej rundzie pokaż podium. Nie uruchamiaj testu podczas właściwej imprezy.

## Pozostałe sprawdzenia

Testy punktacji sześciu typów, niepoprawnych danych, kodów QR, kierunków animacji i grupowania aktualizacji są uruchamiane przez `npm test` oraz przed publikacją w GitHub Actions. Sprawdzono rzeczywisty zapis/odczyt konfiguracji i pliku audio oraz ustawienia odczytane w drugiej karcie. Przegląd slajdów obejmuje widok projektora 1280 × 720, brak widocznych przycisków w pokazie, bingo, melodię z wizualizerem, komunikaty, kostkę i finał.

W panelu **Muzyka w tle** jest miejsce na pięć MP3 na ekran oczekiwania i piętnaście na grę. Pierwsze kliknięcie lub naciśnięcie klawisza pozwala przeglądarce zacząć grać. Muzyka w tle zapętla się i zachowuje tę samą głośność między slajdami. Prowadzący może ją ściszyć klawiszem `V` lub wyciszyć klawiszem `U`. W trakcie rund „Jaka to melodia” playlista jest wstrzymana, a utwór z rundy gra dalej po odsłonięciu odpowiedzi.
