# Motion

Fonte: `apps/host/src/theme/tokens.ts` (`motion`). Regra: animar só para explicar mudança espacial; conteúdo de rota nunca faz fade.

## Tokens
- Durações (ms): instant 80, state 140, enter 220, exit 160, drawer 280, layout 320.
- Easings: instant linear, state `cubic-bezier(.4,0,.2,1)`, enter `(0,0,.2,1)`, exit `(.4,0,1,1)`.
- Springs: drawer 260/30, layout 210/26. `rise` 8, `stagger` 0.04 s.

## Reduced motion
- `MotionConfig reducedMotion="user"` em `App.tsx` desliga transforms do framer-motion.
- Fallback CSS global em `theme/themes.ts` (`@media (prefers-reduced-motion: reduce)`): animation/transition 0.01ms. Não cobre Web Animations API (`el.animate`) nem rAF/setInterval.

## Pendências da auditoria onda 1
Ver relatório MO-01..MO-18 (entregue ao orquestrador). Preencher esta seção com o estado de cada item após correção.
