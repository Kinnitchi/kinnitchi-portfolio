# Igor Oliveira — Especialista TOTVS Fluig

Portfólio em [kinnitchi-portfolio.vercel.app](https://kinnitchi-portfolio.vercel.app/).

O conceito é **Fluxo**: a página inteira é lida como um processo BPMN. O hero é o evento de início, cada
seção é uma atividade numerada (`01 — Início` … `06 — Contato`) e o contato é o evento de fim. Uma
"espinha" no gutter esquerdo é preenchida conforme a rolagem e um token percorre o diagrama do hero.
Os casos mostram diagramas reais (simplificados), desenhados a partir de dados.

## Stack

- **Next.js 14** (App Router, Server Components por padrão) · **React 18** · **TypeScript**
- **Tailwind CSS v4**, com tokens em `@theme` (`styles/globals.css`)
- **Zod v4** para validar o formulário, a resposta da API e os dados do GitHub
- **Resend** (via `fetch`, sem SDK) para o envio de e-mail do formulário
- **Vitest** + Testing Library (unitários) · **Playwright** (E2E)

Não há biblioteca de animação: o movimento usa CSS (incluindo scroll-driven animations) e a Web Animations API.

## Direção visual — "Grafite"

| Token     | Valor                   | Uso                     |
| --------- | ----------------------- | ----------------------- |
| `ink`     | `#0e0f0e`               | fundo                   |
| `surface` | `#161816`               | painéis e diagramas     |
| `paper`   | `#eceae3`               | texto principal         |
| `muted`   | `#8e8c85`               | texto secundário        |
| `line`    | `rgb(236 234 227 / .1)` | divisores               |
| `signal`  | `#ff5a1f`               | **somente** estado ativo |

Tipografia: **Instrument Serif** (display), **Inter** (texto) e **JetBrains Mono** (rótulos, só peso 400).

### Orçamento de movimento

O movimento é deliberadamente escasso; cada item tem uma função:

1. Entrada do hero, uma única vez (opacidade + 0,5rem + blur de 4px, 720ms, `--ease-out`).
2. Token do diagrama do hero via WAAPI (1,6s; repete ao passar o cursor, só em ponteiros finos).
3. Espinha de processo com CSS scroll-driven animations (`view-timeline`), sem JavaScript.
4. `scale(.97)` ao pressionar botões (160ms).
5. Troca de ícone/rótulo com crossfade + blur de 2px (copiar e-mail, enviar formulário).

Com `prefers-reduced-motion: reduce` sobram apenas fades: a espinha fica estática e a rolagem deixa de ser suave.
Navegadores sem `animation-timeline` mostram a espinha estática.

## Estrutura

```
app/
  layout.tsx            fontes, metadata, JSON-LD (Person), skip link
  page.tsx              composição das seções
  api/contact/route.ts  POST do formulário (runtime Node)
  opengraph-image.tsx   imagem OG gerada (runtime edge)
  icon.svg
components/
  Navbar.tsx            indicador "Etapa 0X/06", nav desktop, menu mobile
  FlowSpine.tsx         espinha do gutter (trilho, preenchimento, token, nó)
  ProcessDiagram.tsx    diagrama BPMN em SVG a partir de um spec
  HeroDiagram.tsx       diagrama do hero + token animado (client)
  ScrollRegion.tsx      rolagem horizontal acessível dos diagramas no mobile (client)
  ContactForm.tsx       formulário com validação e estados (client)
  CopyEmailButton.tsx   copiar e-mail com feedback (client)
  Footer.tsx            colofão
  ui/                   SectionFrame, Section, ButtonLink, ExternalLink, TagList, Emphasis
sections/               Hero, Proof, About, Capabilities, Cases, GithubRepos, Experience, Contact
hooks/useActiveSection  seção ativa via IntersectionObserver
lib/
  diagram.ts            layout dos diagramas (grade → coordenadas, rotas, viewBox recortado)
  contact.ts            schema Zod, honeypot, montagem do e-mail
  contact-handler.ts    pipeline da API (origem, tamanho, rate limit, validação, envio)
  email.ts              envio pelo Resend com timeout
  rate-limit.ts         limitador em memória
  github.ts             repositórios públicos validados (revalidados a cada 1h)
data/portfolio.ts       todo o conteúdo do site
e2e/                    testes Playwright
```

Todo o texto vive em `data/portfolio.ts`; os componentes não têm conteúdo fixo.

## Desenvolvimento

Pré-requisito: Node.js 18.17 ou superior.

```bash
npm install
npm run dev            # http://localhost:3000
npm run build && npm start
```

| Script                  | O que faz                                                            |
| ----------------------- | -------------------------------------------------------------------- |
| `npm run lint`          | ESLint (`next lint`)                                                 |
| `npm run typecheck`     | `tsc --noEmit`                                                       |
| `npm test`              | Vitest                                                               |
| `npm run test:coverage` | Vitest com cobertura (mínimo de 80%)                                 |
| `npm run test:e2e`      | Playwright contra o build de produção (rode `npm run build` antes)   |

Na primeira execução do E2E, instale o navegador: `npx playwright install chromium`.
Para testar um deploy já publicado: `E2E_BASE_URL=https://… npm run test:e2e`.

## Formulário de contato

O formulário só aparece quando `RESEND_API_KEY` existe **no build**. Sem ela, a seção de contato oferece contato direto: e-mail (link + copiar), LinkedIn e GitHub, sem nenhum serviço externo.

Para ativar: crie uma conta gratuita no [Resend](https://resend.com) com o mesmo e-mail que deve receber as mensagens, gere uma API key, defina `RESEND_API_KEY` na Vercel e faça um novo deploy.

`POST /api/contact` valida a mensagem e a envia pelo [Resend](https://resend.com). As verificações, na ordem:

1. Origem diferente do site, ou `Sec-Fetch-Site` cross-site → 403
2. `Content-Length` inválido → 400; acima de 16 KiB → 413
3. Rate limit de 5 envios a cada 10 minutos por IP → 429 (com `Retry-After`)
4. Corpo real acima de 16 KiB → 413; JSON inválido → 400
5. Honeypot preenchido → 200, sem enviar nada
6. Validação Zod → 422 com erros por campo

O conteúdo da mensagem nunca é logado.

Variáveis de ambiente (veja `.env.example`):

| Variável             | Obrigatória | Descrição                                                           |
| -------------------- | ----------- | ------------------------------------------------------------------- |
| `RESEND_API_KEY`     | para o formulário | Sem ela o formulário não aparece (e a rota responde 503) |
| `CONTACT_TO_EMAIL`   | não         | Destino; o padrão é o e-mail de `data/portfolio.ts`                  |
| `CONTACT_FROM_EMAIL` | não         | Remetente; o padrão é `onboarding@resend.dev`                        |

> O remetente `onboarding@resend.dev` só entrega para o e-mail dono da conta Resend. Para outro destino,
> verifique um domínio no Resend e defina `CONTACT_FROM_EMAIL`.

O rate limit fica em memória, por instância serverless: barra rajadas, mas não é um limite global. O IP vem de
`x-real-ip`/`x-forwarded-for`, que a Vercel define. Hospedado em outro lugar, garanta que o proxy sobrescreva esses cabeçalhos.

## Deploy (Vercel)

1. Importe o repositório (preset Next.js).
2. Opcional: defina `RESEND_API_KEY` para ativar o formulário (e, se quiser, `CONTACT_TO_EMAIL` / `CONTACT_FROM_EMAIL`) em Production e Preview.
3. Faça o deploy.

## Qualidade

- Lighthouse (build de produção, localhost): desktop 100 em todas as categorias; no mobile, performance ~95 e 100 nas demais.
- Acessibilidade: landmarks, skip link, um único `h1`, diagramas com descrição textual, foco gerenciado no menu
  mobile e mensagens de status/erro com `role="status"`/`role="alert"`.
- Verificação completa: `npm run lint && npm run typecheck && npm run test:coverage && npm run build && npm run test:e2e`.
