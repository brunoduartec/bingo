# Infra (CloudFormation)

Pasta para templates e scripts de deploy da stack (S3 + CloudFront + API Gateway + Lambda + DynamoDB + Cognito).

## Arquivos
- `template.yaml`: API Gateway REST + Lambdas (mock) via AWS SAM transform + buckets e tabelas DynamoDB.

## Deploy rápido (mock) — usando região mais barata (us-east-1)
1) Criar bucket de artifacts em us-east-1 (frontend é criado pelo template):  
   `aws s3 mb s3://bingo-artifacts-duartec --region us-east-1`
2) Deploy automatizado (empacota + deploy + outputs):  
   `./infra/scripts/deploy.sh`

## Publicar o frontend no bucket
- Bucket fixo `bingo-frontend-duartec` é criado pelo template (certifique-se de estar na mesma região us-east-1).  
- Suba os arquivos do `frontend/` para o bucket:  
  `aws s3 sync frontend/ s3://bingo-frontend-duartec --region us-east-1 --delete`
- Acesse pelo output `FrontendWebsiteURL` (website S3) ou pelo `CloudFrontDomain` (CDN).  
- Páginas: `/` (painel ao vivo) e `/new-game.html` (criar/selecionar jogo).

## DynamoDB criado pelo template
- Jogos: `bingo-games-<StageName>` (PK: gameId)
- Sorteios: `bingo-draws-<StageName>` (PK: gameId, SK: sortKey)
As Lambdas recebem variáveis de ambiente `GAMES_TABLE` e `DRAWS_TABLE` e têm permissão de acesso CRUD básico. Campos do jogo incluem nome (`name`) e prêmio (`prize`).***

## CloudFront
- Distribuição incluída, usando PriceClass_100 (alcance mais barato). Mantém-se pay-per-use, mas dentro do free tier se o tráfego for baixo (1º ano e limites da AWS).***

Após o deploy, o output `ApiUrl` traz a URL base para consumir pelos endpoints do frontend.

## Próximos passos
- Incluir S3 + CloudFront para o frontend, DynamoDB para estado real, Cognito e roles mínimas.
- Adicionar scripts em `scripts/` para package/deploy.***
