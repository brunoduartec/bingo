# Requisitos de Bingo

1. O sistema tem uma tela onde os usuários podem acompanhar o progresso do jogo de bingo em tempo real.
2. Sempre que um numero é sorteado, deve ser possivel entrar o numero sorteado na tela.
3. O sistema deve ter um historico de numeros sorteados.
4. O sistema deve ter um historico de jogos e seus vencedores
5. O sistema vai ser aberto em fullscreen na televisao entao deve ser responsivo para diferentes resoluções de tela.
   
# Requisitos de Sistema
1. O sistema deve ser capaz de rodar em um servidor web.
2. O sistema deve ser capaz de armazenar dados em um banco de dados.
3. O sistema deve ter um backend que vai rodar em uma lambda function.
4. O sistema deve ter um frontend que vai rodar em um s3 com um cloudfront
5. O sistema deve ser capaz de autenticar administradores para permitir o sorteio de numeros e o gerenciamento dos jogos.
6. O sistema deve ser capaz de autenticar usuarios para permitir a visualizacao da tela de bingo no seu celular caso queiram acompanhar o jogo de perto.
7. O custo deve ser o menor possivel. Então o uso de servicos serverless e pay-per-use é preferivel.
8. Analisar o uso de gateway com websocket, se tiver custo, preferir o uso de polling no frontend.
9. Segregue o desenvolvimento do front e do backend em pastas
10. Crie uma pasta infra para deploy do cloudformation

# Prioridades
1. Tela de acompanhamento do jogo em tempo real.
2. Funcionalidade de sorteio de numeros.
3. Historico de numeros sorteados.
4. Historico de jogos e vencedores.
5. Autenticacao de administradores.
6. Autenticacao de usuarios.
7. Responsividade para diferentes resoluções de tela.
8. Implementacao do backend em lambda function.
9. Implementacao do frontend em s3 com cloudfront.
10. Armazenamento de dados em banco de dados dynamodb
