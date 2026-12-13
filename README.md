# Colmeia Kids

App de gestão de creches em React Native (Expo + TypeScript) com três perfis: **encarregado de educação**, **educadora** e **administração**. Todos os dados são locais: ficam guardados no dispositivo (AsyncStorage) e não há servidor.

## Como executar

Requer Node.js 20 ou superior.

```bash
npm install
```

```bash
npm start
```

Leia o QR code com a app **Expo Go** (Android/iOS). Para abrir no browser:

```bash
npm run web
```

Para verificar os tipos:

```bash
npm run typecheck
```

A câmara (leitura do QR e fotografias) só funciona num **dispositivo real**: o simulador iOS não tem câmara e o browser pode bloqueá-la. Depois de um `git pull` com dependências novas, corra `npm install` outra vez.

## Funcionalidades da câmara, fotos, QR e PDF

| Funcionalidade | Perfil | Onde | Biblioteca |
| --- | --- | --- | --- |
| Avaliação dos registos (Excellent, Good, Fair, Poor) | Educadora → Encarregado | New record (refeição, sono, higiene); Diário, Home e histórico da criança | — |
| Fotos nos registos (até 3, câmara ou galeria) | Educadora → Encarregado | New record; miniaturas no Diário, que abrem em tamanho grande | `expo-image-picker` |
| Check-in / check-out por QR (RF-P15) | Encarregado | Separador Check-in | `expo-camera` |
| QR da porta da creche | Administração | Menu lateral → Door QR code | `react-native-qrcode-svg` |
| Fatura em PDF | Administração e Encarregado | Invoice details, Invoice created e Payments | `expo-print`, `expo-sharing` |

### Check-in por QR

- São aceites dois QR codes:
  - o **QR da disciplina** fornecido pelo professor, com o texto `DM-2026-DayCare`. Vale para qualquer creche;
  - o QR da própria app, com `{"type":"colmeia-checkin","daycareId":"<id da creche>"}`. O ecrã **Door QR code** mostra o QR da creche ativa e o texto, que também pode ser usado num gerador de QR online. Só é aceite se a creche for a da criança selecionada.
- Qualquer outro QR mostra o erro "Unknown QR code".
- Sem entrada hoje → regista a entrada; com entrada e sem saída → regista a saída; com as duas → mostra um erro.
- Fica gravada a hora e o encarregado que fez a leitura. A Home e a sala da educadora atualizam logo.

### Fotos e PDF

- As fotos ficam guardadas só pelo URI local (ainda não há Firebase). No browser, o URI deixa de funcionar ao recarregar a página.
- No telemóvel, o PDF é gerado e abre o menu de partilha (guardar, email, WhatsApp). No browser abre a janela de impressão, onde se escolhe "Guardar como PDF".

## Permissões

| Permissão | Para quê | Pedida quando |
| --- | --- | --- |
| Câmara | Ler o QR da porta; tirar fotos para os registos | Ao tocar em "Allow camera" no separador Check-in; ao tocar em "Camera" no New record |
| Fotografias (galeria) | Escolher fotos para os registos | Ao tocar em "Gallery" no New record |

As mensagens de permissão estão no `app.json` (plugins `expo-camera` e `expo-image-picker`); o microfone não é pedido. Estas mensagens só aparecem numa build da app; no **Expo Go** o sistema mostra as mensagens do próprio Expo Go. Se a permissão for recusada, a app mostra o motivo e um botão para pedir de novo (ou para abrir as definições do telemóvel).

## Contas de teste

**Todas as contas usam a password `colmeia123`.**

| Perfil | Nome | Email | Creche / sala | O que tem para testar |
| --- | --- | --- | --- | --- |
| Encarregado | Ana Ferreira | `ana.ferreira@email.pt` | Bragança | 2 filhos (Tomás e Beatriz), diário completo, 2 mensagens e 2 notificações por ler, fatura de outubro por pagar |
| Encarregado | Rui Santos | `rui.santos@email.pt` | Bragança | Filha Leonor (Little Bees), fatura já paga |
| Encarregado | Marta Costa | `marta.costa@email.pt` | Bragança | Filha Beatriz Costa (Little Bees), já saiu hoje às 16:30 |
| Educadora | Sofia Ribeiro | `sofia@colmeia.pt` | Bragança · Little Bees | Sala com 6 crianças (3 presentes, 2 por chegar, 1 já saiu) |
| Educadora | Inês Martins | `ines@colmeia.pt` | Bragança · Ladybirds | Sala com 2 crianças |
| Educadora | Joana Pires | `joana@colmeia.pt` | Porto · Sunflowers | Outra creche: 1 criança |
| Administração | Rui Costa | `rui.costa@colmeia.pt` | Bragança **e** Porto | Pode trocar de creche no menu lateral |

No ecrã de Login também há **atalhos** (Parent, Educator, Administration) que entram com a primeira conta de cada perfil: Ana Ferreira, Sofia Ribeiro e Rui Costa.

### Contas criadas durante os testes

Um utilizador criado pela administração (Utilizadores → **+**) fica com a password `colmeia123` e já pode entrar. Uma conta **bloqueada** (Editar utilizador → "Block account") deixa de conseguir entrar e o Login mostra a mensagem de conta bloqueada.

## Dados da demonstração

- **Data fixa:** a app está em **sexta-feira, 25 de setembro de 2026**, para os dados coincidirem com o Figma. As horas dos novos registos são as reais.
- **Diário:** o do Tomás tem registos de segunda a sexta (21 a 25 de setembro).
- **Repor os dados iniciais:** entre como encarregado e use Perfil → **Reset demo data**. Assim apaga todas as alterações feitas nos testes.
- **Chave de gravação:** se o modelo de dados mudar no código, a chave em `src/data/DataContext.tsx` (`colmeia-kids:data:v10`) também tem de mudar; só assim os dados antigos são ignorados.

## Testes manuais sugeridos

### Login

- [ ] Email certo e password errada → aparece "Email or password is incorrect."
- [ ] `ana.ferreira@email.pt` / `colmeia123` → entra na Home do encarregado
- [ ] "Forgot password?" com um email que não existe → erro; com um email que existe → confirmação de envio

### Encarregado (Ana Ferreira)

- [ ] Home: trocar entre Tomás e Beatriz e confirmar que o estado e o resumo mudam
- [ ] Notificações: "Mark all read" → o ponto vermelho do sino desaparece
- [ ] Diário: escolher outro dia na semana, filtrar por refeições, abrir o calendário e escolher 22 de setembro
- [ ] Mensagens: abrir a conversa com a Educator Sofia (2 por ler) e enviar uma mensagem
- [ ] Check-in (telemóvel): ler o QR da disciplina (`DM-2026-DayCare`) → regista a saída do Tomás (a entrada das 08:42 já existe); ler outra vez → erro "already been recorded"
- [ ] Check-in (telemóvel): com dados repostos, ler o QR do ecrã **Door QR code** → também regista a saída; o QR da outra creche (trocar no menu lateral) → erro "Wrong daycare"
- [ ] Check-in: recusar a permissão da câmara → aparece a mensagem e o botão "Allow camera" / "Open settings"
- [ ] Diário: tocar numa miniatura de foto → abre em tamanho grande
- [ ] Pagamentos: "View invoice and reference" → "Pay now with MB Way (demo)" → a fatura passa a Paid
- [ ] Pagamentos: "Download PDF" numa fatura → abre o menu de partilha com o PDF
- [ ] Perfil: alterar o telemóvel e guardar; alterar a password (as regras ficam verdes ao escrever)

### Educadora (Sofia Ribeiro)

- [ ] Sala: "Check in" no Martim Alves → passa a "In" com a hora atual
- [ ] Perfil do Tomás: registar uma refeição, o humor, a avaliação e um incidente
- [ ] New record: escolher o nível (Excellent a Poor) e juntar fotos pela câmara e pela galeria; ao chegar a 3 os botões desaparecem; remover uma foto
- [ ] Incidente sem descrição → erro no campo; com descrição → guarda e notifica a Ana
- [ ] **New** (botão central): publicar uma atividade com "Select all"
- [ ] **Announce**: enviar um aviso com "Send push notification" ligado

### Administração (Rui Costa)

- [ ] Dashboard: confirmar os números e trocar para a creche do Porto no menu lateral
- [ ] Utilizadores → **+**: criar uma educadora na sala Crickets → ecrã "User saved"
- [ ] Crianças → **+**: inscrever uma criança, ligar a um encarregado e escolher o plano
- [ ] Faturas → **+**: criar uma fatura com um item extra → registar o pagamento
- [ ] Fatura FT 2026/0987 (Martim, em atraso) → "Send reminder"
- [ ] Detalhe de uma fatura → "Generate PDF" → PDF com NIF, linhas, total, estado e pagamentos
- [ ] Menu lateral → **Door QR code**: trocar de creche muda o QR
- [ ] Mensalidades → "Generate October invoices" (repetir não cria duplicados)
- [ ] Presenças de hoje: "Notify" numa criança que não chegou
- [ ] Pesquisa (🔍): procurar "Ferreira"

### Fluxos entre perfis

1. A **Sofia** regista um incidente do Tomás → a **Ana** vê a notificação.
2. A **Sofia** publica uma atividade → a **Ana** vê-a nas notificações e no diário de hoje.
3. O **Rui Costa** cria uma fatura para o Tomás → a **Ana** vê o novo valor em dívida em Pagamentos.
4. A **Ana** lê o QR da porta e faz o check-out do Tomás → a **Sofia** vê "Out" na sala.
5. A **Sofia** grava uma refeição com fotos e o nível "Good" → a **Ana** vê as fotos e o nível no Diário.

## Limitações do protótipo

- As fotos das atividades e do portfólio continuam a ser blocos de cor com ícone; só os registos de refeição, sono e higiene têm fotos reais.
- As fotos ficam no dispositivo (URI local); o envio para o Firebase Storage fica para a próxima entrega.
- Exportar e anexos mostram apenas um aviso (`Alert`), que **só aparece no telemóvel**: no browser não acontece nada.
- As passwords ficam guardadas em texto simples, apenas para a demonstração.

## SVGs

Os ficheiros em `assets/icons/` e `assets/avatars/` são importados como componentes
React através de `react-native-svg-transformer`, configurado em `metro.config.js`.
Não é necessário gerar ficheiros TypeScript ao alterar um SVG.

Ao adicionar um ícone ou avatar, importe-o e adicione-o ao mapa em
`src/components/Icon/icons.ts` ou `src/components/Avatar/avatars.ts`.
Os ícones usam `currentColor`: a configuração em `.svgrrc.json` substitui a cor
original `#18235A`, permitindo definir a cor pela propriedade `color` de `Icon`.
As cores dos avatares são preservadas.

Depois de alterar a configuração do Metro ou do SVGR, reinicie o servidor com
`npm start -- --clear`.

## Estrutura

```
src/
  theme/        cores, tipografia, espaçamentos (design system do Figma)
  components/   componentes gráficos reutilizáveis
  navigation/   navegadores por perfil e tipos das rotas
  constants/    valores fixos partilhados (níveis de avaliação)
  data/         modelo, dados iniciais (seed), reducer, seletores, persistência, QR do check-in
  utils/        template HTML e geração do PDF das faturas
  context/      sessão (utilizador autenticado e creche ativa)
  screens/      auth/, parent/, educator/, admin/, shared/
```
