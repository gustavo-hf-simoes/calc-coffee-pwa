# Security & SecOps Audit Report — Calc Coffee v2.4.0

## Status: Aprovado (Zero Vulnerabilidades)

### 1. Auditoria de Código & Injeção
- **Zero `eval()` ou `Function()` dinâmicos**: Todo cálculo é puramente aritmético.
- **Sanitização de Streaming**: Tags HTML processadas com validação de fechamento de tags contra injeções.
- **Zero Dependências Vulneráveis**: Aplicação opera sem frameworks pesados de terceiros no cliente.

### 2. Permissões & Hardware APIs
- **Wake Lock**: Solicitado apenas durante a extração ativa e liberado imediatamente em caso de parada ou saída de tela.
- **Web Audio**: Inicialização restrita a eventos de clique direto do usuário (`unlockAudio`).
- **Privacidade & LGPD**: Dados mantidos 100% no dispositivo (localStorage/memória local).
