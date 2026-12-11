# Gra prezentowa na wigilijkę

- Ekran prowadzącego: https://aakton.github.io/wigilijka-gra-prezentowa/
- Panel współorganizatora: https://aakton.github.io/wigilijka-gra-prezentowa/?editor=1
- Gracze dołączają kodem QR z ekranu prowadzącego. Każdy pokój ma własny link.

## Prowadzenie

Otwórz ekran na komputerze podłączonym do dużego ekranu. `G` otwiera plan i edytory; strzałka w prawo przechodzi dalej lub odsłania odpowiedź. `F` włącza pełny ekran, `M` wycisza efekty. Przeglądarka prowadzącego musi pozostać otwarta podczas gry — to ona prowadzi pokój i liczy punkty.

Sześć edytowalnych rund: mapa, chronologia, liczba na suwaku, przywracanie koloru logo, wskazanie miejsca na obrazku i rozpoznawanie fragmentu. Każda daje do 1000 pkt za dokładność, bez premii za szybkość. Czas na rundę jest edytowalny. Punktacja mapy używa odległości po powierzchni Ziemi, koloru — odległości w przestrzeni CIELAB, kolejności — udziału poprawnie uporządkowanych par. Odpowiedź można zatwierdzić raz, przed końcem czasu.

Panel współorganizatora pozwala dodawać MP3 (maks. 25 MB), pytania oraz komunikaty. Przesłane MP3 są przechowywane w Supabase, a pytania i komunikaty w wspólnej konfiguracji. Obrazy PNG/JPG/WebP (maks. 10 MB przed kompresją) są zmniejszane i zapisywane z konfiguracją. Własne logo do kolorowania powinno mieć przezroczyste tło. Po edycji kliknij „Zapisz wszystko w chmurze”. Nie edytujcie równocześnie tych samych pól; ostatni zapis zastępuje wcześniejszy. Przed edycją na drugim urządzeniu użyj „Odśwież”.

Zmiany pytań podczas quizu są wczytywane po jego zresetowaniu. Przykładowe rundy można dowolnie podmienić, zmienić ich kolejność albo usunąć. W rundzie chronologii wpisz elementy w poprawnej kolejności; telefon pokaże je w innej kolejności. Dla fragmentu wpisz też akceptowane odpowiedzi. Wielkość liter, polskie znaki i dodatkowe spacje nie wpływają na rozpoznanie odpowiedzi.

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

## Sprawdzone

Testy punktacji sześciu typów, odrzucanie niepoprawnych danych i usuwanie poprawnych odpowiedzi z komunikatów do telefonów. Test przeglądarkowy: dołączenie, odpowiedzi, wyniki i podium. Sprawdzono rzeczywisty zapis/odczyt konfiguracji oraz przesłanie/odczyt pliku audio. Nie wykonano testu obciążeniowego dla pełnej sali.
