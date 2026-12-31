# Braun Fighter

Satyryczna bijatyka przeglądarkowa w stylu Franko. Bez zależności: otwórz `index.html`.

| Klawisz | Akcja |
|---|---|
| Strzałki / WASD | ruch |
| J, Z | cios gaśnicą (x3 = combo) |
| I, V (trzymaj) | piana: oślepia wrogów, gasi płonące śmietniki (leczy) |
| K, X | laser z oka |
| L, C, spacja | skok |
| P / M / Enter | pauza / dźwięk / start |

Test zasad gry: `node test.js`

## Docker

```bash
docker compose up -d --build
```

Gra będzie pod `http://localhost:8082`.

W Portainerze: **Stacks → Add stack → Repository**, adres tego repo, `refs/heads/main` i plik `docker-compose.yml`.
