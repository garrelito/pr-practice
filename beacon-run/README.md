# Beacon Run – originellt kasinospel (demo)

Ett nytt risk/belöningsspel för webb och mobil. Styr en båt över **8 vågor** till fyren.
Inför varje våg väljer du rutt:

| Rutt  | Chans att klara | Multiplikator |
|-------|-----------------|---------------|
| Calm  | 80 %            | x1.25         |
| Swell | 55 %            | x1.82         |
| Storm | 30 %            | x3.33         |

Multiplikatorerna staplas. Förlorar du en våg sjunker insatsen som inte är säkrad.

**Unik mekanik – "Secure half":** när som helst under resan kan spelaren säkra hälften
av sitt nuvarande värde och låta resten segla vidare. Det ger ett mellanläge mellan
"cash out" och "kör vidare" som vanliga crash-/stegspel saknar.

## Matematik
- RTP 96 % tas ut på första vågen (första vågens faktor × 0.96), sedan är varje våg exakt rättvis
  (faktor = 1 / chans). Därför är RTP **96 % för varje strategi**, även med "Secure half".
- Högsta möjliga vinst ≈ 14 632x (Storm hela vägen).
- `node simulate.js` kör en Monte Carlo-kontroll av RTP för flera strategier.
- Slump: `crypto.getRandomValues` i webbläsaren. En riktig lansering kräver certifierad RNG
  på serversidan och licens/testning (t.ex. UKGC, Spelinspektionen).

## Kör
Öppna `index.html` i en webbläsare. Endast demokrediter – inga riktiga pengar.

## Filer
- `logic.js` – spelmatematik (delas av spelet och simulatorn)
- `index.html` – spelet (fristående, ingen build)
- `simulate.js` – RTP-simulering
- `screenshot.png` – skärmdump
