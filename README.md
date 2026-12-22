# Estúdio de Música

Exportação do projeto «Cordas | Curso de guitarra», versão 13. Inclui guitarra, acordeão, flauta transversal, piano, violino e violoncelo. O catálogo inicial reúne 60 aulas e 48 fichas de conservatório.

## Executar no computador

Com Node.js 22 ou posterior e npm, na raiz do projeto, executa

```sh
npm test
npm start
```

Abre http://127.0.0.1:3000 ou http://127.0.0.1:3000/?area=pauta para a pauta de violino. Não há dependências a instalar. Após alterações, interrompe o servidor com Ctrl+C e volta a executar npm start. O progresso é local ao navegador e ao endereço usado. Os vídeos, PDFs e pesquisas externas requerem Internet e dependem das fontes originais.

## Onde editar

| Caminho | Conteúdo |
| --- | --- |
| client/index.html | Estrutura da página e ordem dos scripts |
| client/style.css | Layout, impressão, ecrãs pequenos e desenho das cordas |
| client/app.js | Navegação, plano diário, áudio, pauta, digitação e pesquisa |
| client/dados/aulas/ | Um ficheiro por instrumento e orientações adicionais de flauta |
| client/dados/exercicios/ | Sequências, tempos, oficinas de flauta e peças interativas de violino |
| client/dados/diagramas/ | Afinação e cordas da guitarra, SVG, digitação e nomes das cordas do violino |
| client/dados/routef.js e stages.js | Ordem das aulas de flauta e nomes das etapas |
| client/dados/cons.js e buy.js | Conservatório e guia de compra |
| client/dados/reps.js, related.js e videos.js | Repertório, associações às aulas e demonstrações |
| client/abc.js e abc-license.txt | Biblioteca abcjs para notação musical e licença de terceiros |
| worker/index.js | Servidor e pesquisa em FluteTunes e IMSLP |
| scripts/ | Construção, servidor local, validação e testes |

Os ficheiros de dados são JavaScript com listas e objetos. Cada linha de aula contém grupo, título, objetivo, experiência, prática e critério para avançar. A linha com o mesmo índice no ficheiro de exercícios contém sequência, bpm e, quando aplicável, a indicação de meio tempo. Por exemplo, `G4 A4 B4~2 .` toca sol, lá, si durante dois tempos e uma pausa. O sinal + une notas simultâneas. Na guitarra, `2:3` indica segunda corda, terceira casa.

Preserva os índices existentes para manter a compatibilidade com o progresso guardado. Acrescenta aulas e exercícios no fim de ambas as listas. Na flauta, atualiza também routef.js. As chaves de vídeos usam o instrumento e o índice a partir de zero.

## Trabalhar em conjunto

Cada pessoa ou agente deve começar pela versão mais recente de main, criar uma branch por tarefa e abrir um pull request. Quem só tem acesso de leitura pode usar um fork. Indica os ficheiros em que vais trabalhar para reduzir conflitos e inclui capturas de ecrã para alterações visuais. Antes da revisão, executa npm test e experimenta a área alterada no navegador. O teste verifica a construção, os scripts e as relações entre dados. Não testa a disponibilidade dos fornecedores externos.

O build gera dist/ a partir de client/ e worker/. Não edites dist/ diretamente. A identificação privada do alojamento é fornecida por SITES_PROJECT_ID quando necessária. A cópia local usa o valor local. O repositório não publica automaticamente no site privado. A integração de alterações no alojamento continua a exigir revisão e publicação separadas.

Não incluas credenciais, dados de alunos ou configuração privada em commits. As ligações a obras externas continuam sujeitas às condições dos respetivos autores e editores.
