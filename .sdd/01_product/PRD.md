# Product Requirements Document (PRD) — CoffeeApp (Calc Coffee)

## 1. Visão do Produto & Liderança
- **Produto**: Copiloto do Barista, Calculadora de Extração Sensorial e Cronômetro de Bancada com Comércio Contextual de Grãos Especiais.
- **Liderança & Papéis**:
  - **Gustavo (Bene)**: Arquiteto Agêntico e Líder Técnico. Governança do software, UX, PWA e infraestrutura.
  - **Eduardo**: Líder de Infraestrutura & Domínio de Negócio. Especialista prático em métodos de barismo, regras SCA e canal de distribuição (comunidade *Coffee Lovers*).

## 2. Requisitos Funcionais (BDD)
- **RF-01 (Calculadora de Proporção & Métodos)**:
  - Presets dinâmicos: V60, Koar, Melitta, Kalita Wave, Chemex, AeroPress, Prensa Francesa.
  - Ajuste instantâneo de dose de pó, volume total de água, temperatura recomendada e moagem ideal.
- **RF-02 (Cronômetro Hands-Free de Bancada)**:
  - Wake Lock API ativa durante a extração para impedir que a tela apague.
  - Bipes acústicos via Web Audio API e síntese de voz (Web Speech API em português) indicando despejos.
- **RF-03 (Copiloto Sensorial IA / Dial-in Coach)**:
  - Diagnóstico guiado por feedback de sabor (Sub-extraído vs Super-extraído vs Equilibrado).
  - Cálculo de Rendimento de Extração (Extraction Yield - EY) estimado.
- **RF-04 (PWA Offline-First & Privacidade por Design)**:
  - Service Worker (`sw.js`) com cache total de assets. Funciona 100% offline.
  - Zero exigência de login ou cadastro (LGPD compliance total).
- **RF-05 (Curadoria & Afiliação)**:
  - Catálogo de marcas de grãos especiais recomendadas com links contextuais e cupons.

## 3. Diretrizes de Design Visual (Clean Scandinavian Specialty Coffee)
- Paleta: Fundo creme suave (`#f7f3ee` a `#efe7de`), cartões em branco puro acetinado, tipografia em marrom espresso profundo (`#3b2a1f`), detalhes terracota (`#c08457`).
- Zero auto-scroll: 4 vistas isoladas na barra inferior (`Preparo`, `Bancada`, `Copiloto IA`, `Curadoria`).
- Ícones vetoriais SVG de linha limpa. Proibido emojis genéricos.
