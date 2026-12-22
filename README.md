# Controle Rápido de Remédios

[![CI](https://github.com/Joloano/controle-rapido-remedios/actions/workflows/ci.yml/badge.svg)](https://github.com/Joloano/controle-rapido-remedios/actions/workflows/ci.yml)

Você toca em "Tomei agora" e o app mostra a que horas é a próxima dose. É uma tela só, feita para o celular, sem conta e sem servidor: os registros ficam no navegador do próprio aparelho.

<p>
  <img src="docs/lista.jpg" width="270" alt="Lista com a Losartana atrasada há 20 minutos em destaque e a Amoxicilina, com próxima dose às 16:39, em segundo plano" />
  <img src="docs/ajustar-horario.jpg" width="270" alt="Painel para informar quando a Losartana foi tomada, com atalhos de 10, 20 e 30 minutos e 1 hora e a próxima dose já calculada" />
</p>

A lista segue a urgência. Uma dose atrasada, ou que vence em até 30 minutos, aparece no topo com o horário maior e o botão preenchido; as outras ficam discretas até chegar a hora.

Se você tocou sem querer, há 5 segundos para desfazer. Se tomou e só lembrou depois, "Ajustar" corrige o horário e mostra a próxima dose antes de salvar. O intervalo pode ser um dos atalhos, de 4 a 24 horas, ou qualquer valor em passos de 15 minutos.

> [!IMPORTANT]
> O app ajuda a lembrar horários, mas não substitui orientação médica. Siga a prescrição do seu médico ou farmacêutico.

## Rodar no seu computador

Com Node.js 22.12 ou uma versão LTS mais recente:

```bash
git clone https://github.com/Joloano/controle-rapido-remedios.git
cd controle-rapido-remedios
npm install
npm run dev
```

O app abre em http://localhost:5173. Antes de enviar uma mudança, rode as mesmas verificações do CI:

```bash
npm run typecheck && npm run test && npm run build
```

## Como o código está dividido

| Pasta | Responsabilidade |
| --- | --- |
| `src/domain` | Cálculo da próxima dose, status, ordenação e formatação, em funções puras |
| `src/storage` | Leitura, validação e gravação no `localStorage`, inclusive entre abas |
| `src/components` | Itens da lista, painéis e avisos |
| `src/App.tsx` | Estado da tela e ligação entre as partes |

React, TypeScript, Vite e Tailwind CSS formam a base; em produção, as únicas dependências são React e React DOM.

O cálculo recebe o horário atual como parâmetro, então os testes cobrem atrasos e viradas de meia-noite sem depender do relógio. As datas são gravadas em UTC e só viram horário local na exibição.

Como a lista se reordena a cada registro, um segundo toque imediato cairia em outro remédio. Por isso, "Tomei agora" ignora toques repetidos por 0,7 segundo.

## O que ele ainda não faz

- Enviar notificações ou alarmes.
- Abrir sem internet.
- Sincronizar aparelhos ou recuperar registros depois que os dados do navegador são apagados.

O que está planejado fica nas [issues](https://github.com/Joloano/controle-rapido-remedios/issues). Para contribuir, escolha uma, crie uma branch a partir da `main` e abra um pull request; o merge depende do CI. As convenções estão no [CLAUDE.md](CLAUDE.md), e o padrão visual e de texto, na skill [layout-autoral-pro](.claude/skills/layout-autoral-pro/SKILL.md).
