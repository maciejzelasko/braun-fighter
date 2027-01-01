# Braun Fighter

Satyryczna bijatyka przeglądarkowa w stylu Franko. Bez zależności: otwórz `index.html`. Przeciwnikami są instytucje, podatki, ustawy i ideologie, a postacie historyczne to karykatury idei, które głosiły.

**Zastrzeżenie:** w tej grze nikt nie ginie. Braun nie zabija ludzi, tylko gasi szkodliwe ideologie, złe ustawy i urzędowe absurdy. To satyra, a nie zachęta do przemocy. Gra pokazuje to przy pierwszym uruchomieniu i na ekranie pauzy.

Głos w grze to autentyczne wypowiedzi Grzegorza Brauna z mównicy Sejmu, całe frazy bez montażu: [9 maja 2024](https://api.sejm.gov.pl/sejm/term10/proceedings/11/2024-05-09/transcripts/060) i [22 maja 2024](https://api.sejm.gov.pl/sejm/term10/proceedings/12/2024-05-22/transcripts/127). Klawisz M wycisza.

Sztuczki: cios tuż przed trafieniem wroga to kontra; ugaszony śmietnik uderzony gaśnicą toczy się i przewraca wrogów; w platformówce w powietrzu `S` lub strzałka w dół to uderzenie z góry; w bijatyce bez końca co pięć fal dostajesz ulepszenie. Działa też pad (A skok, X gaśnica, B piana, Y laser, Start pauza).

Etapy: Ulica Urzędów (bijatyka), Pościg za Bismarckiem (bieg z przeszkodami), Centrala ZUS, Płonący Budżet (gaszenie na czas), Lot nad Przepisami (strzelanka), Skarbiec Fiskusa oraz Obrady bez Końca (fale na rekord). Po każdym etapie wybierasz ulepszenie. Postęp zapisuje się w przeglądarce.

Gry do wyboru w menu, każda ma swój adres z numerem poziomu: `#/campaign/1`…`17`, `#/platformer/1`…`16`, `#/3d/1`…`7` (labirynt widziany z oczu), `#/breakout/1`…`11` (arkanoid z podatkami), `#/queue/1`…`7` (wąż: kolejka do okienka), `#/chase/1`…`6`, `#/flight/1`…`5`, `#/endless`, `#/castle` i `#/contra/1`…`4`. Poziom, którego jeszcze nie odblokowano, cofa do najdalszego dostępnego. Za poziom są do trzech gwiazdek: za ukończenie, za co najmniej połowę życia i za czas.

Mysz: w 3D obraca widok (lewy przycisk bije, prawy pieni, środkowy lub spacja strzela laserem, WASD chodzi), w arkanoidzie prowadzi paletkę, w locie prowadzi bohatera. Esc puszcza mysz i włącza pauzę.

Superstrażak: po zjedzeniu grochówki albo ugaszeniu kilku pożarów w bijatyce Braun na 15 sekund dostaje hełm, strój i pelerynę. Strój przyjmuje ciosy zamiast życia (każdy skraca go o 5 sekund), piana się nie kończy, a resztę mocy ustala tryb: taranowanie, potrójny strzał, sikawka albo topór.

W 3D strzałki w bok obracają, A i D to krok w bok. W platformówce co dwa poziomy zmienia się zasada gry (ciemność, lot, lód, bramy, ogień, barwy, rynek), a co drugi poziom kończy się szefem. Piana na ziemi oślepia tam wrogów, a w powietrzu unosi. `S` na ziemi to wślizg, a od ściany można się odbić. W pościgu góra i dół zmieniają pas, rampy wybijają w górę, a 12 monet daje turbo; piana zmiata teczki i wydłuża skok.

Zamek Eurokołchozu (`#/castle`) to metroidvania: 28 połączonych komnat, sześciu szefów pilnuje sześciu mocy (piana, wślizg, laser, odbicie od ścian, uderzenie z góry, skok w powietrzu), a moce otwierają dalszą drogę do Wieży Babel. Hydrant zapisuje grę, Korwin sprzedaje ulepszenia za monety, mapa jest w pauzie.

Kontra (`#/contra`) to strzelanka w biegu. Wybierasz Brauna albo Korwina, drugi walczy u boku. `J` trzymany strzela, strzałki celują w ośmiu kierunkach, `S` kładzie na ziemię. Z latających paczek wypadają bronie. Gdy twój bohater padnie, przejmujesz partnera, a tamten wraca po 15 sekundach.

Korwin pomaga też w kampanii (raz na etap, gdy brakuje życia) i w pościgu. Jego kwestie to parodia stylu, a nie cytaty.

Język: angielski, a polski, gdy przeglądarka jest ustawiona na polski. Teksty w kodzie są po polsku, tłumaczenia są w `lang.js`.

| Klawisz | Akcja |
|---|---|
| Strzałki / WASD | ruch |
| J, Z | cios gaśnicą (x3 = combo) |
| I, V (trzymaj) | piana: oślepia wrogów, gasi płonące śmietniki (leczy) |
| K, X | laser z oka |
| L, C, spacja | skok |
| P / M / Enter / Esc | pauza / dźwięk / start / menu |

Test zasad gry i botów na każdym etapie: `node test.js`

## Docker

```bash
docker compose up -d --build
```

Gra będzie pod `http://localhost:8082`.

W Portainerze: **Stacks → Add stack → Repository**, adres tego repo, `refs/heads/main` i plik `docker-compose.yml`.
