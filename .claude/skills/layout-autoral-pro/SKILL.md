---
name: layout-autoral-pro
description: Elimina padrões genéricos de layout de IA em interfaces frontend (HTML, CSS, React, Angular, Tailwind) e na formatação de textos e respostas, aplicando um estilo profissional, autoral e interativo. Use sempre que o usuário pedir para criar, estilizar, revisar ou refatorar telas, componentes web, dashboards, landing pages ou aplicações interativas, ou ao formatar documentos, guias, prompts e respostas em Markdown que devam fugir de templates padronizados, ter aparência mais profissional, sem cara de IA ou com layout despadronizado.
---

# layout-autoral-pro

Quebra os vícios visuais e estruturais típicos de saídas geradas por IA tanto no frontend quanto na escrita, substituindo fórmulas repetitivas por hierarquia profissional, identidade ligada ao domínio e interatividade funcional.

## Quando usar

- Criação, refatoração ou revisão de interfaces web, componentes, dashboards, formulários e páginas (HTML, CSS, JavaScript, TypeScript, React, Angular, Tailwind).
- Redação ou reformatação de textos, documentações, relatórios, explicações técnicas e respostas em Markdown.
- Pedidos explícitos para despadronizar, humanizar, tirar a "cara de IA", dar acabamento profissional ou tornar a experiência mais interativa.

## Princípios centrais

- **Função acima de enfeite:** toda variação visual e cada microinteração existe para melhorar escaneabilidade, tomada de decisão ou feedback. Mudar só para parecer diferente gera ruído e prejudica o uso profissional.
- **Ritmo variado em vez de simetria mecânica:** layouts de IA repetem o mesmo molde em blocos seguidos. Variar proporção de colunas, densidade de informação e formato de bloco conforme o peso real de cada conteúdo.
- **Respeito ao contexto existente:** se o projeto já possui design system, biblioteca de componentes ou padrão editorial definido, preserve essas bases e aplique a despadronização dentro delas.

## Fluxo de execução

### 1. Diagnosticar os vícios de IA do pedido

Antes de escrever código ou texto, identifique os 2 ou 3 padrões automáticos que mais entregariam uma saída genérica naquele contexto e planeje o substituto direto.

### 2. Frontend e interfaces

Evite os clichês recorrentes:

- Hero centralizado com gradiente roxo/azul, badge em formato de pílula no topo e dois botões simétricos sem prioridade clara.
- Grades repetitivas de 3 cards idênticos com ícone em quadrado arredondado colorido, bordas muito arredondadas e sombras difusas empilhadas.
- Uso automático de fontes padrão sem contraste entre título, corpo e dados.
- Copy vazia e genérica ("Solução inovadora", "Transforme seu fluxo", "Comece agora gratuitamente").

Aplique uma construção profissional e interativa:

- **Composição e hierarquia:** prefira alinhamento à esquerda em telas de trabalho e layouts com peso intencional (barra lateral ou cabeçalho enxuto, split assimétrico, tabela ou lista mestre-detalhe). Separe áreas por bordas finas (`1px`), contraste sutil de superfície e espaçamento consistente (escala de 4/8px) em vez de empilhar cards.
- **Paleta e tokens semânticos:** defina variáveis de cor (`--bg`, `--surface`, `--border`, `--text`, `--muted`, `--accent`) com uma cor de destaque funcional coerente com o domínio e contraste mínimo WCAG AA.
- **Tipografia com propósito:** combine peso, escala e espaçamento de letras de forma clara; use fonte monoespaçada e `tabular-nums` para métricas, códigos, timestamps, preços e valores comparáveis.
- **Interatividade útil:** incorpore controles que realmente ajudam o usuário a explorar ou operar o conteúdo, como busca e filtros imediatos, alternância de visualização (tabela, cards ou detalhe), painéis expansíveis/drawers, ordenação, ações rápidas com feedback (copiar, salvar, confirmar) e transições curtas (120ms a 220ms, `ease-out`).
- **Estados reais:** trate estados de foco por teclado (`focus-visible`), hover, carregamento, vazio e erro, além de textos e dados plausíveis para o domínio.

### 3. Formatação de texto e respostas

Evite os vícios recorrentes:

- Aberturas automáticas ou elogiosas ("Claro! Aqui está...", "Ótima pergunta!", "No cenário atual...").
- Fórmula previsível de introdução curta + lista de bullets todos no formato `**Termo:** frase genérica` + seção final "Resumo" ou "Conclusão" repetindo o que já foi dito.
- Excesso de emojis decorativos, adjetivos vazios ("robusto", "abrangente", "essencial", "perfeito") e linhas horizontais (`---`) fatiando parágrafos curtos.
- Picotar explicações contínuas em listas sem motivo ou escrever blocos densos demais sem ponto de entrada visual.

Aplique uma formatação profissional e interativa:

- **Entrada direta:** entregue a resposta central, decisão ou código logo na primeira frase.
- **Ritmo estrutural guiado pelo conteúdo:** use prosa fluida para raciocínio e contexto; tabela compacta apenas quando houver comparação real entre múltiplas variáveis; lista numerada apenas para etapas em ordem; blocos curtos de código ou exemplo executável quando acelerarem a aplicação. Varie o formato entre seções quando os conteúdos tiverem naturezas diferentes.
- **Ênfase econômica:** aplique negrito só em palavras-chave ou valores críticos para leitura rápida, sem destacar frases inteiras. Use títulos apenas em respostas realmente longas ou multifacetadas. Encerre de forma limpa, sem resumo redundante.
- **Interatividade na leitura:** quando o tema permitir ação ou escolha, entregue elementos acionáveis como critérios objetivos de decisão, checklists verificáveis, trechos prontos para adaptar ou 1 a 2 caminhos concretos de continuação com seus trade-offs (evite fechamentos vagos como "Posso ajudar em algo mais?").

### 4. Auditoria antes de entregar

Valide rapidamente cada ponto aplicável:

- **Frontend:** existe gradiente genérico, simetria de 3 cards idênticos ou decoração sem função? A interação responde de forma útil e mantém contraste, responsividade e foco por teclado?
- **Texto:** a primeira linha já traz valor sem abertura robótica? O formato varia conforme o conteúdo em vez de repetir listas com negrito em tudo? O final corta repetições?
- **Dados e clareza:** os rótulos, exemplos e métricas fazem sentido para o domínio real, sem termos vagos ou jargão gratuito?

## Gotchas

- **Não quebre usabilidade em nome de originalidade:** criatividade sem legibilidade, hierarquia clara e navegação previsível compromete o acabamento profissional.
- **Interatividade não é excesso de animação:** animações contínuas, parallax pesado ou pop-ups gratuitos transmitem amadorismo; priorize controles que respondem ao usuário.
- **Não imponha complexidade onde cabe simplicidade:** uma pergunta factual curta continua pedindo prosa direta e enxuta; force estrutura ou componentes só quando eles realmente organizam melhor a informação.
- **Não ignore instruções explícitas:** se o usuário pedir um formato rígido (ex.: parágrafo único, JSON puro ou template específico), cumpra a restrição mantendo o texto livre de clichês.
