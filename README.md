# Braun Fighter

Satyryczna bijatyka przeglądarkowa w stylu Franko. Bez zależności: otwórz `index.html`. Przeciwnikami są instytucje, podatki i ustawy, nie konkretne osoby.

Etapy: Ulica Urzędów (bijatyka), Pościg za Kolumną (bieg z przeszkodami), Centrala ZUS, Płonący Budżet (gaszenie na czas), Lot nad Przepisami (strzelanka), Skarbiec Fiskusa oraz Obrady bez Końca (fale na rekord). Po każdym etapie wybierasz ulepszenie. Postęp zapisuje się w przeglądarce.

Gry do wyboru w menu, każda ma swój adres: `#/campaign/1`…`6`, `#/platformer` (3 poziomy), `#/3d` (labirynt widziany z oczu), `#/breakout` (arkanoid z podatkami), `#/queue` (wąż: kolejka do okienka), `#/endless`, `#/chase`, `#/flight`. Etap kampanii, którego jeszcze nie odblokowano, cofa do najdalszego dostępnego.

Superstrażak: po zjedzeniu grochówki albo ugaszeniu kilku pożarów w bijatyce Braun na 15 sekund dostaje hełm, strój i pelerynę. Strój przyjmuje ciosy zamiast życia (każdy skraca go o 5 sekund), piana się nie kończy, a resztę mocy ustala tryb: taranowanie, potrójny strzał, sikawka albo topór.

W 3D strzałki w bok obracają, A i D to krok w bok. W platformówce piana w powietrzu unosi.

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
