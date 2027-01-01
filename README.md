# Braun Fighter

Satyryczna bijatyka przeglądarkowa w stylu Franko. Bez zależności: otwórz `index.html`. Przeciwnikami są instytucje, podatki i ustawy, nie konkretne osoby.

Etapy: Ulica Urzędów (bijatyka), Pościg za Kolumną (bieg z przeszkodami), Centrala ZUS, Płonący Budżet (gaszenie na czas), Lot nad Przepisami (strzelanka), Skarbiec Fiskusa oraz Obrady bez Końca (fale na rekord). Po każdym etapie wybierasz ulepszenie. Postęp zapisuje się w przeglądarce.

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
