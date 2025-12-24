# Backend (Lambda + API Gateway REST)

Objetivo: fornecer endpoints REST que serão consumidos via polling pelo frontend para reduzir custos (sem WebSocket). Linguagem: Node.js (handler simples para AWS Lambda) com DynamoDB (`GAMES_TABLE`, `DRAWS_TABLE`).

## Handlers atuais
- `createGame`: cria jogo.
- `recordDraw`: registra número sorteado.
- `recordWinner`: registra vencedor.
- `getGame`: retorna estado agregado.
- `getDraws`: retorna draws incrementais (`?since=`).
- `listRecent`: lista jogos recentes.

Todos os handlers estão em `handler.js` com integração DynamoDB.

## Próximos passos
- Validar duplicidade de números por jogo e controlar status (já iniciado).
- Adicionar autenticação (Cognito) para endpoints admin.
- Ajustar headers CORS para domínios do CloudFront.
- Adicionar testes unitários (Jest) para regras de negócio.***
