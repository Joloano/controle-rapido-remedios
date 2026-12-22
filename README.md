<div align="center">

<img src="public/icon-192.png" alt="" width="88" />

# Controle Rápido de Remédios

**Tomou o remédio? Um toque registra a dose e mostra a hora exata da próxima.**

![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-0E7490?logo=tailwindcss&logoColor=white)

<img src="docs/lista.jpg" alt="Lista de remédios: Losartana atrasada há 20 minutos e Dipirona com a próxima dose em 20 minutos" width="280" />
&nbsp;&nbsp;
<img src="docs/ajustar-horario.jpg" alt="Painel para ajustar o horário da última dose, com atalhos de 10, 20 e 30 minutos e 1 hora" width="280" />

</div>

## Funcionalidades

- **Registro em um toque:** "Tomei agora" salva o horário, com 5 segundos para desfazer.
- **Próxima dose em destaque:** horário exato e tempo restante, atualizados a cada 30 segundos.
- **Ordem de urgência:** atrasados primeiro, depois os mais próximos e, por último, os sem registro.
- **Esqueceu de registrar?** Ajuste o horário da última dose, com atalhos como "há 20min".
- **Intervalos flexíveis:** 4h, 6h, 8h, 12h, 24h ou um valor personalizado, como 1,5 hora.
- **Privacidade:** sem conta e sem servidor. Os dados ficam só no navegador do aparelho.
- **Tela inicial:** pode ser adicionado à tela inicial do celular quando publicado em HTTPS.

## Como rodar

Requer Node.js 22.12 ou uma versão LTS mais recente.

```bash
git clone https://github.com/Joloano/controle-rapido-remedios.git
cd controle-rapido-remedios
npm install
npm run dev
```

Depois, abra http://localhost:5173.

| Script | O que faz |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run typecheck` | Checa os tipos com TypeScript |
| `npm run test` | Roda os testes com Vitest |
| `npm run build` | Gera a versão de produção em `dist/` |
| `npm run preview` | Serve localmente a versão de produção |

## Estrutura

```text
src/
├── domain/       Cálculo das doses, status, ordenação e formatação (funções puras)
├── storage/      Leitura e gravação no localStorage, com validação
├── components/   Cards, painéis e aviso de desfazer
└── App.tsx       Estado da tela e ligação entre as partes
```

## Decisões técnicas

- **Regras fora da interface:** o cálculo recebe o horário atual como parâmetro, o que permite testar atrasos e viradas de meia-noite sem depender do relógio.
- **Datas em UTC:** são gravadas em ISO 8601 e convertidas para o fuso do aparelho só na exibição.
- **Poucas dependências:** em produção, só React e React DOM. Os painéis usam o elemento nativo `<dialog>`.
- **Proteção contra toque duplo:** a lista se reordena após o registro, então um segundo toque imediato é ignorado para não registrar outro remédio.

## Limitações

- Não envia notificações nem alarmes.
- Não abre sem internet.
- Limpar os dados do navegador apaga os registros, e eles não são sincronizados entre aparelhos.

As melhorias planejadas estão nas [issues](https://github.com/Joloano/controle-rapido-remedios/issues).

## Como contribuir

1. Escolha ou abra uma [issue](https://github.com/Joloano/controle-rapido-remedios/issues).
2. Crie uma branch a partir da `main`.
3. Antes de abrir o pull request, confirme que `npm run typecheck`, `npm run test` e `npm run build` passam.

As convenções do projeto estão no [CLAUDE.md](CLAUDE.md).

> [!IMPORTANT]
> Este app é um apoio para lembrar horários e não substitui orientação médica. Siga sempre a prescrição do seu médico ou farmacêutico.
