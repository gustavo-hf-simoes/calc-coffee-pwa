# Backend & Mathematical Engine Handoff — Calc Coffee v2.4.0

## Resumo das Entregas
1. **Decomposição Modular (< 200 linhas):**
   - `js/engine/methods.js` (125 linhas): 5 métodos filtrados ativos com Melitta em 1º.
   - `js/engine/ratios.js` (84 linhas): Escala de 1:10 a 1:20 e 5 perfis ordenados (Gourmet a Exótico).
   - `js/engine/champions.js` (85 linhas): Receitas oficiais bibliográficas de Tetsu Kasuya 4:6, Boram Um e Léo Moço.
   - `js/engine/calculator.js` (122 linhas): Fator de retenção 2.0x, termodinâmica por torra e distribuição de água.
   - `js/engine.js` (45 linhas): Fachada compatível com Node.js e Browser.
2. **Cronômetro & Overtime:**
   - `js/timer/core.js` (187 linhas): Alerta piscante de tempo excedido e auto-stop de segurança após +120s.
   - `js/timer/audio.js` (95 linhas): Web Audio + reprodução MP3.
   - `js/timer/wakelock.js` (45 linhas): Tela ativa.
   - `js/timer.js` (32 linhas): Fachada pública.
3. **Copiloto IA Sensorial:**
   - `js/coach/diagnostic.js` (98 linhas): Diagnósticos de sobre-extração, sub-extração e xícara áurea.
   - `js/coach/streamer.js` (53 linhas): Streaming em tempo real.
   - `js/dialin-coach.js` (24 linhas): Fachada pública.
