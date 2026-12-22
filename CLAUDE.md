# Projeto: Controle Rápido de Remédios

## Objetivo
App mobile-first de tela única para registrar a última dose de um remédio, o intervalo em horas e exibir exatamente o horário da próxima dose.

## Stack & Convenções
- React 19 + TypeScript (strict) + Vite + Tailwind CSS
- Persistência: localStorage (chave `meds_tracker_v1`)
- Testes: Vitest (foco na lógica pura de datas e cálculos)
- Datas: armazenar sempre em ISO 8601 (UTC) e formatar no fuso local do dispositivo.

## Regras para o Agente
1. NÃO adicionar backend, autenticação, bibliotecas pesadas de UI ou state managers externos (Redux/Zustand).
2. Manter toda a lógica de cálculo de doses em funções puras dentro de `src/domain/schedule.ts`.
3. Toda alteração deve passar em `npm run typecheck`, `npm run test` e `npm run build` antes de ser considerada concluída.
4. UI limpa, botões grandes (fácil de tocar no celular) e contraste alto.
