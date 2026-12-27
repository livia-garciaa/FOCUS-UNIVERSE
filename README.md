<div align="center">

<a href="https://github.com/livia-garciaa"><img src="https://raw.githubusercontent.com/livia-garciaa/livia-garciaa/main/limen-banner.png" width="560" alt="LIMEN · Lab Criativo"></a>

# ✦ FOCUS UNIVERSE ✦

Um temporizador Pomodoro para alternar entre foco e descanso sob um céu de estrelas.

**LIMEN · Lab Criativo** &nbsp;·&nbsp; Direção criativa de Lívia Garcia &nbsp;·&nbsp; 2026

[**✧ Acessar o projeto**](https://livia-garciaa.github.io/FOCUS-UNIVERSE/) &nbsp;·&nbsp; [**Ver código-fonte**](https://github.com/livia-garciaa/FOCUS-UNIVERSE/tree/main) &nbsp;·&nbsp; [**Baixar ZIP**](https://github.com/livia-garciaa/FOCUS-UNIVERSE/archive/refs/heads/main.zip)

<a href="https://livia-garciaa.github.io/FOCUS-UNIVERSE/docs/apresentacao/demonstracao.mp4"><img src="docs/apresentacao/preview.jpg" width="850" alt="Abertura do Focus Universe com um planeta em órbita sobre o horizonte iluminado"></a>

[▶ Assistir à demonstração (9,6 s · Full HD)](https://livia-garciaa.github.io/FOCUS-UNIVERSE/docs/apresentacao/demonstracao.mp4) · [Arquivo MP4](docs/apresentacao/demonstracao.mp4)

<sub>Captura do projeto em execução · Full HD (1920 × 1080) · Demonstração sem áudio</sub>

</div>

## ✧ Por dentro do Focus Universe

<table align="center">
<tr>
  <td align="center"><a href="docs/apresentacao/temporizador.jpg"><img src="docs/apresentacao/temporizador.jpg" alt="Relógio de 25 minutos com opções de foco, pausa curta e pausa longa" width="420"></a><br><sub>Temporizador</sub></td>
  <td align="center"><a href="docs/apresentacao/estatisticas.jpg"><img src="docs/apresentacao/estatisticas.jpg" alt="Tempo de foco e gráfico das sessões da semana" width="420"></a><br><sub>Estatísticas</sub></td>
</tr>
<tr>
  <td align="center"><a href="docs/apresentacao/historico.jpg"><img src="docs/apresentacao/historico.jpg" alt="Sessões concluídas hoje com horário e duração" width="420"></a><br><sub>Histórico</sub></td>
  <td align="center"><a href="docs/apresentacao/configuracoes.jpg"><img src="docs/apresentacao/configuracoes.jpg" alt="Ajustes de duração, som ambiente e animações" width="420"></a><br><sub>Configurações</sub></td>
</tr>
</table>

---

## Como abrir

1. Extraia a pasta inteira do ZIP.
2. Dê dois cliques em **index.html**. Mantenha as pastas `assets`, `css` e `js` junto dele.
3. Use o mesmo navegador e o mesmo endereço ao retornar. Ao abrir arquivos locais, a forma de guardar dados varia entre navegadores. Evite renomear ou mudar a pasta se já tiver um perfil.

O projeto usa HTML, CSS e JavaScript puro. Os recursos estão na própria pasta. Não há instalação de pacotes, compilação ou servidor de cadastro. Para estudar o código, também é possível abrir a pasta no VS Code e usar a extensão Live Server.

## Abertura, cadastro e retorno

O aplicativo abre em uma cena espacial. O botão **Entrar** fica disponível desde o início. O temporizador, o histórico, as estatísticas e as configurações só ficam acessíveis depois de entrar com um perfil ou concluir o cadastro. Fechar o formulário ou pressionar Esc leva de volta à abertura.

1. Clique em **Entrar** no centro da tela. Se já tiver cadastro, informe seu nome de usuário e senha. No primeiro acesso, clique em **Criar cadastro**.
2. Preencha **nome ou apelido**, **nome de usuário**, **senha** e **finalidade**. Use um apelido e um usuário que não identifiquem você. Não há pedido de e-mail, telefone ou documento.
3. O usuário aceita de 3 a 24 caracteres, com pelo menos uma letra ou um número. Use letras de A a Z, inclusive as acentuadas do português, dígitos de 0 a 9 e os sinais `-`, `_` e `.`. Espaços não são aceitos. `Lua.Azul` e `lua.azul` ocupam o mesmo nome. Acentos são significativos. A senha distingue maiúsculas e minúsculas, permite símbolos e aceita de 8 a 128 caracteres.
4. Se o navegador tiver histórico de visitante de uma versão anterior, você pode copiar os focos concluídos para o novo perfil. Só marque essa opção se os registros forem seus. O original permanece no navegador.
5. Clique em **Criar cadastro** para entrar. Seu nome aparece no topo. O relógio, os focos concluídos e as preferências passam a ser salvos neste perfil. As estatísticas são calculadas a partir do histórico dele.
6. Clique no nome para consultar o último foco, abrir o histórico ou **Sair do perfil**. Sair pausa uma etapa em andamento, salva o perfil e volta à abertura.

**Ao voltar ou atualizar a página**, clique em **Entrar** e use o usuário e a senha. Se fechou a página sem sair, o tempo continua sendo calculado pelo prazo salvo. Se saiu pelo botão, clique em **Continuar** para retomar a etapa pausada.

**Guarde a senha.** Não há recuperação de senha ou sincronização entre aparelhos. Limpar os dados do site pode apagar todos os perfis locais. Abrir o arquivo no computador, usar o Live Server e abrir o GitHub Pages são formas de acesso separadas. Os perfis de uma delas não aparecem nas outras.

## Primeira sessão

1. Selecione **Foco** e clique em **Iniciar**. A aba mostra o tempo restante mesmo se você abrir outra tela do aplicativo.
2. Use **Pausar** para interromper a contagem sem perder o tempo e **Continuar** para retomá-la.
3. O botão à esquerda reinicia a etapa. O da direita pula para a seguinte. Uma etapa iniciada pede confirmação antes de ser descartada. Pular um foco leva à pausa curta. Pular uma pausa leva ao foco.
4. Ao completar um foco, a próxima etapa fica pronta. Ative o início automático em **Configurações** se quiser iniciá-la imediatamente.
5. Abaixo do relógio, o texto indica a sessão do ciclo. As marcas alongadas indicam focos concluídos. O ponto iluminado indica o foco atual.

Por padrão, são **25 minutos de foco**, **5 de pausa curta** e **15 de pausa longa**. A pausa longa vem após **4 focos concluídos**. O próximo foco abre um novo ciclo.

### Personalização

- As durações aceitam números inteiros de 1 a 180 minutos. Cada ciclo aceita de 1 a 12 focos. Confirme com Enter ou saia do campo. Uma etapa iniciada conserva a duração original até terminar ou ser reiniciada.
- Escolha chuva suave, ruído branco, ruído marrom ou atmosfera espacial no rodapé ou em **Configurações**. O volume e o botão de silêncio afetam o ambiente. O alerta de conclusão tem seu próprio interruptor.
- A abertura usa animações suaves. Após entrar, ajuste a intensidade em **Configurações**. A preferência do sistema por movimento reduzido tem prioridade.
- **Restaurar configurações padrão** preserva o histórico. **Limpar histórico** apaga todos os registros após confirmação, inclusive os que ficaram fora do filtro.
- Use Tab e Shift+Tab para navegar, Enter ou Espaço para ativar botões e Esc para fechar o painel de áudio ou cancelar uma confirmação. A opção de tela cheia aparece nos navegadores compatíveis.

## Como os resultados são calculados

O histórico inclui apenas focos concluídos. Cada registro contém o instante de término e a duração em minutos. Pausas, reinícios e etapas descartadas não somam tempo de estudo.

As estatísticas usam a data local do término. Um foco que atravessa a meia-noite entra no dia em que terminou. A semana vai de segunda-feira a domingo. A média diária divide os minutos de foco pelo número de dias desde o primeiro registro restante até hoje, incluindo dias sem estudo. O resultado é arredondado para o minuto mais próximo.

Os filtros de histórico aceitam hoje, semana atual, mês atual e intervalo personalizado. As datas inicial e final são inclusivas. Os filtros não alteram as estatísticas. A exclusão de uma sessão recalcula os totais sem desfazer a etapa atual do temporizador.

## Estrutura

```text
FOCUS-UNIVERSE/
├── index.html
├── docs/apresentacao/    # Capturas de tela e demonstração em MP4
├── css/
│   ├── style.css
│   ├── animations.css
│   ├── responsive.css
│   └── welcome.css
├── js/
│   ├── app.js
│   ├── account.js
│   ├── username.js
│   ├── profiles.js
│   ├── timer.js
│   ├── statistics.js
│   ├── storage.js
│   ├── audio.js
│   └── sky.js
├── assets/
│   ├── limen.svg
│   └── fonts/
│       ├── inter.woff2
│       ├── space-grotesk.woff2
│       ├── OFL-inter.txt
│       └── OFL-space-grotesk.txt
└── README.md
```

## Roteiro de leitura do código

1. **`index.html`** contém as quatro telas, os desenhos SVG e os controles. Os scripts usam `defer`, que permite carregar o HTML antes de executar o JavaScript, mantendo a ordem dos arquivos.
2. **`css/style.css`** define a paleta, as fontes e os componentes. **`animations.css`** trata das transições. **`responsive.css`** adapta tamanhos e posições às dimensões da janela. **`welcome.css`** dá forma à abertura e ao símbolo orbital.
3. **`js/timer.js`** contém a lógica dos ciclos. Comece por `prepare`, que cria uma etapa, e depois leia `toggle`, `remaining` e `finish`.
4. **`js/storage.js`** valida os dados e permite importar sessões antigas. **`js/app.js`** conecta os controles ao relógio e só inicia a contagem após a entrada no perfil.
5. **`js/statistics.js`** calcula os resultados com base no histórico, filtra as sessões e desenha o gráfico semanal em SVG.
6. **`js/audio.js`** usa a Web Audio API para gerar ruídos, gotas e um aviso sonoro. Cada ambiente possui seu próprio controle de ganho, que ajusta o volume gradualmente.
7. **`js/sky.js`** cria uma grade tridimensional de valores aleatórios. A função `cloudRenderer` usa WebGL 2 para explorar regiões dessa grade ao longo do tempo. Os valores determinam onde o gás emite luz e onde a poeira a absorve. As duas camadas evoluem em ritmos diferentes, enquanto o centro permanece escuro para facilitar a leitura. A função `canvasRenderer` faz uma versão simplificada em Canvas 2D quando WebGL 2 está indisponível. Em uma camada separada, as estrelas mais próximas se deslocam mais rápido que as distantes. A função `animate` controla a velocidade com `requestAnimationFrame`. A animação para quando a página fica oculta.

8. **`js/account.js`** controla o formulário e a passagem da abertura para o aplicativo. **`js/profiles.js`** abre e salva os perfis criptografados. Para acompanhar um cadastro, comece na função `submit`, siga para `Profiles.open` e veja como `changeProfile` troca o conjunto de dados exibido.

9. **`js/username.js`** reúne as regras de caracteres e trata maiúsculas e minúsculas como equivalentes. **`js/profiles.js`** calcula um identificador para o usuário, verifica se ele já existe no navegador e evita substituir um perfil existente. **`js/account.js`** exibe o aviso ao lado do campo.

Na abertura, a função `planet` desenha a luz do horizonte, enquanto um satélite percorre uma curva SVG. A função `meteors` desenha estrelas cadentes. Quando a pessoa entra, o horizonte sai de cena e as trilhas ficam mais discretas e espaçadas.

### Por que o relógio não depende de contar segundos?

Imagine que faltam 60 segundos quando você inicia uma etapa. O programa guarda o horário atual mais 60.000 milissegundos. Se o navegador só atualizar a tela 8 segundos depois, a diferença entre o prazo e o horário atual será de 52 segundos.

```js
const restante = Math.max(0, prazo - Date.now());
```

`Math.max` impede que o relógio mostre tempo negativo. Ao pausar, o aplicativo guarda a diferença. Ao continuar, calcula um novo prazo. Para acompanhar o caminho de um clique, procure `$("#toggle").onclick` em `app.js`, siga para `Timer.toggle` e depois veja como `updateTimer` atualiza a tela.

**Exercício prático** · Configure o foco e a pausa curta para 1 minuto e o ciclo para 2 focos. Finalize dois focos separados por uma pausa. Confira os 2 minutos de estudo, a pausa longa e os dois registros no histórico. Depois restaure as preferências e observe que as sessões continuam salvas.

## Dados e limitações

- O navegador cifra o nome, o usuário, a finalidade, o histórico, o relógio e as preferências em um único registro. Usa AES-GCM de 256 bits, com novo vetor de 12 bytes a cada gravação. A chave é derivada da senha com PBKDF2, SHA-256 e 600 mil iterações.
- Cada perfil tem uma chave própria em `localStorage`. A aplicação não envia usuário, senha ou histórico para o GitHub. O cadastro organiza os dados de quem usa aquele navegador. Não protege o acesso ao código do site. Use um apelido e uma senha exclusiva para o projeto.
- O bloqueio de nomes repetidos vale para o mesmo perfil de navegador e a mesma origem do site. Em outro navegador, outro computador ou uma janela privada, o mesmo nome pode estar disponível. Os navegadores que oferecem Web Locks impedem a abertura simultânea do mesmo perfil em duas abas.
- Um perfil fica acessível enquanto estiver aberto. Saia antes de emprestar o aparelho. A navegação privada pode descartar os dados ao fechar a janela. Se o navegador bloquear o armazenamento ou ficar sem espaço, o aplicativo informa a falha.
- O relógio recalcula o tempo quando uma aba suspensa volta a ficar ativa. Se o prazo venceu, a etapa é concluída uma vez. Uma página fechada não emite som.

## Como verificar o projeto

1. Cadastre um perfil com um nome como `lua.azul_2-3`. Em outra aba do mesmo navegador, tente criar `LUA.AZUL_2-3` e confira o aviso de nome repetido. Tente também um nome com espaço ou `@`.
2. Configure um foco de um minuto, conclua a sessão e consulte o histórico e as estatísticas. Confira o volume e o alerta.
3. Saia, feche a página e abra novamente no mesmo endereço. Confira se uma senha errada bloqueia a entrada e se a senha correta restaura o histórico.
4. Crie outro perfil e verifique se o histórico dele começa vazio. Verifique se a tela inicial fica disponível ao sair.

## Recursos e licenças

O símbolo em SVG, os ícones, o céu procedural, o gráfico e os sons são gerados ou desenhados para este projeto. Não há áudio gravado, música externa, GIF ou biblioteca de interface em tempo de execução.

As fontes variáveis locais usam o subconjunto latino distribuído pelo Fontsource. As duas estão sob a SIL Open Font License 1.1.

- **Inter** · Copyright 2020 The Inter Project Authors. [Licença incluída](assets/fonts/OFL-inter.txt).
- **Space Grotesk** · Copyright 2020 The Space Grotesk Project Authors. [Licença incluída](assets/fonts/OFL-space-grotesk.txt).

As capturas e o vídeo em `docs/apresentacao/` mostram o aplicativo em execução com um perfil fictício e sessões de exemplo.

A licença do código e dos demais recursos do projeto ainda não foi definida. As licenças acima se aplicam às respectivas fontes.
