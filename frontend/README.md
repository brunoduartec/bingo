# Frontend (S3 + CloudFront)

SPA fullscreen para acompanhar o bingo em tempo real. Para reduzir custos, o fluxo inicial usa polling periódico em endpoints REST (sem WebSocket).

## Estrutura
- `index.html`: layout público e painel admin; polling real via REST (`POST /games`, `GET /games/{id}/draws`, `POST /games/{id}/draw`).
- `new-game.html`: página admin para criar novos jogos e selecionar jogos recentes (salva o `gameId` no localStorage para uso no painel).

## Rodar localmente
- Servidor simples: `cd frontend && python3 -m http.server 8000` e abra `http://localhost:8000`.

## Próximos passos
- Preencher `API_URL` em `index.html` e `new-game.html` com a URL base do API Gateway (ex: `https://xxx.execute-api.us-east-1.amazonaws.com/dev`).
- Extrair JS para módulos e adicionar build leve (esbuild/Vite).
- Adicionar autenticação (admin) e restringir CORS aos domínios do CloudFront.
- Ajustar polling (intervalo/adaptativo) conforme carga real.***
