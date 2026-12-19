# Navalha Norte — site modelo de barbearia

Site de demonstração para apresentar a donos de barbearia. Pode ser replicado para outros estabelecimentos trocando só o `config.js`.

**Online:** https://osmario2006.github.io/barbearia-modelo/
**Apresentação comercial (modo demo):** https://osmario2006.github.io/barbearia-modelo/#apresentacao

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `config.js` | **Todos os dados do estabelecimento**: marca, contato, horários, feriados, serviços, equipe e escala, galeria, planos, produtos, FAQ, seções ativas, tema. |
| `schedule.js` | Regras da agenda (funções puras): horário da casa e de cada barbeiro, duração do serviço, intervalos, feriados, antecedência mínima. |
| `app.js` | Monta as páginas a partir do `config.js`: home, serviços, guia de estilos, equipe, agendamento, planos, loja, contato, apresentação e painel. |
| `art.js` | Ícones, mapa e ilustrações opcionais em SVG. |
| `motion.js` | Movimento: cena "da rua até a cadeira" guiada pela rolagem, títulos que sobem palavra por palavra, faixa de serviços, parallax no hero, inclinação dos cartões, transições de página. |
| `styles.css` | Design system com tokens e 3 temas: `classic`, `premium`, `urban`. |
| `tests/agenda.test.mjs` | Testes da agenda. Rode com `node --test tests/`. |
| `favicon.svg`, `og.png`, `robots.txt`, `sitemap.xml` | SEO e compartilhamento. |

Sem build, sem dependências: HTML, CSS e JavaScript puro, servido pelo GitHub Pages.

## Como montar o site de um cliente

1. Copie o repositório.
2. Edite `config.js`:
   - `demo: false`
   - marca, endereço, WhatsApp, Instagram, horários, feriados (`specialDays`)
   - serviços (preço, duração, categoria), equipe (serviços que cada um faz, escala, folgas, intervalos)
   - planos e regras reais, produtos, FAQ
   - `reviews`: só nota, número e trechos **reais** do Google, com link do perfil
   - `features`: desligue loja, planos, galeria etc. se o cliente não usar
   - `theme`: `classic`, `premium` ou `urban`
3. Fotos: coloque os arquivos em `img/` (WebP ou JPEG, até ~1600 px) e preencha `image` nos serviços, galeria, equipe e produtos, e `brand.heroImage`. Ao mudar a capa, atualize também `heroAlt` e `heroSrcset` ou remova `heroSrcset` se houver apenas um tamanho. Só fotos próprias ou autorizadas.
4. Em `index.html`: troque título, description, Open Graph, `canonical`, e mude `noindex` para `index,follow`.
5. Atualize `sitemap.xml` e `robots.txt` com o endereço final.
6. Rode `node --test tests/` e publique.
7. A cada atualização, troque o `?v=` dos arquivos em `index.html` para o navegador não usar versões antigas da cache.

Com `demo: false`, o site também gera dados estruturados `HairSalon` (schema.org) a partir do `config.js`.

## O que o modo demo faz

- Faixa no topo avisando que é demonstração.
- Agenda fictícia (`Schedule.demoBusy`), sempre igual para o mesmo dia. Nenhuma reserva é criada.
- Botões de WhatsApp abrem uma janela com o texto que seria enviado. Nenhuma mensagem sai.
- Imagens demonstrativas geradas por IA e mapa ilustrativo.
- Página `#apresentacao`: troca de tema, pacotes Essencial/Profissional/Premium, link para o painel.
- Página `#painel`: **maquete** do painel do barbeiro. Bloqueios ficam só no navegador.

## Movimento

Referência de estilo: o template gratuito "Barbershop Walk-In" do MotionSites.ai (rolar a página leva da rua até a cadeira).
**Nenhum código, prompt, vídeo ou imagem do MotionSites foi copiado.** Os termos deles proíbem redistribuir o texto do prompt e o código-fonte, e não deixam claro o uso dos vídeos em sites de clientes. A cena usa três imagens WebP e é animada por `motion.js`.

- **Da rua até a cadeira:** seção fixa de 340vh com 3 fotos (`img/01-fachada`, `img/02-interior`, `img/03-cadeira`, imagens demonstrativas geradas por IA, sem pessoas).
  1. A fachada aproxima em direção à porta.
  2. Troca gradual para o salão, com o arco do fundo das duas fotos no mesmo lugar e no mesmo tamanho (sem "pulo").
  3. O salão assenta e a câmera anda até a cadeira da frente.
  4. Troca gradual para o close da cadeira, alinhada pela própria cadeira.
  O alinhamento usa pontos de referência de cada foto (`anchor`, `anchor2`) e as proporções `entryRatio` e `chairRatio` no `config.js`. A foto nunca sai do quadro (sem borda vazia). As 3 fotos são carregadas e decodificadas antes de a animação começar. Cada foto tem versão de 900 px (celular, ~50–77 KB) e 1536 px.
  Para outro cliente: troque as fotos e ajuste `pos`/`anchor`. A 3ª foto é opcional. Sem fotos, volta a ilustração em SVG.
  Em telas baixas ou com a opção de reduzir movimento ativada, o site mostra só a foto do salão, sem zoom.
- **Títulos** sobem palavra por palavra ao aparecer. **Faixa** com serviços e preços em loop (pausa ao passar o mouse).
- **Parallax** leve no hero, **cabeçalho** compacto ao rolar, **cartões** inclinam com o mouse, **total do carrinho** pulsa, **troca de página** com fade.
- Só `transform` e `opacity` são animados, com um único `requestAnimationFrame` por rolagem.
- **Sem movimento** quando o sistema pede "reduzir movimento", quando o aparelho tem 2 núcleos ou menos, ou em modo economia de dados: a cena vira uma composição estática com todos os itens visíveis, a faixa para e nada depende de animação.

## Mensuração

`track()` envia eventos para `window.dataLayer`, se existir. Nenhum script de terceiros é carregado.
Eventos: `cta_agendar_*`, `agendamento_inicio`, `agendamento_concluido_fluxo` (formulário preenchido), `agendamento_whatsapp` (clique para enviar), `plano_interesse`, `loja_adicionar`, `loja_pedido`, `whatsapp_*`, `como_chegar`, `portfolio_quero`, `pagina`.
Nenhum desses eventos é uma reserva confirmada: a confirmação acontece no WhatsApp, fora do site.
Para ligar Google Analytics/Tag Manager num cliente, avalie consentimento de cookies antes.

## Verificação feita (18/12/2026)

- 8 testes automatizados da agenda passando (horário de sábado, feriados, duração inteira dentro do expediente, intervalo de almoço, antecedência mínima, folgas, primeiro disponível, economia real de combo e kit).
- Cena "da rua até a cadeira" conferida em 6 pontos da rolagem, em 1280 px e 375 px, e com "reduzir movimento" ligado.
- Teste de navegador (Chrome headless) em 1280 px e 375 px: todas as páginas sem rolagem horizontal; fluxo serviço → primeiro disponível → horário → dados com validação e máscara; carrinho (somar, tirar, total, botão desativado vazio); simulador de planos; troca de tema.
- Lighthouse 12, perfil celular, servidor local, fontes do Google bloqueadas no ambiente de teste: desempenho 98, acessibilidade 100, boas práticas 100, SEO 66 (só por causa do `noindex` intencional da demo). LCP 2,0 s, CLS 0, TBT 0 ms (medido de novo depois da camada de movimento, com o mesmo resultado). Online, com as fontes carregando, os números podem mudar.

## Limitações conhecidas

- **Imagens da demonstração.** A capa reutiliza a cadeira da sequência. Os oito serviços e os sete itens da loja usam imagens geradas por IA, sem pessoas. A equipe aparece em texto e o guia de estilos (`#portfolio`) usa `description` e a imagem do serviço nos detalhes. Para mostrar um trabalho real, configure `image` no item da galeria com uma foto autorizada.
- **Agenda não é real.** Sem servidor, o site só prepara a solicitação pelo WhatsApp. O GitHub Pages não roda backend.
- Rotas com `#` limitam a indexação de páginas internas. Para SEO forte em clientes, gerar páginas estáticas por serviço (fase P2).
- Comparador antes/depois e vídeo no hero não foram feitos: dependem de fotos/vídeos autorizados.

## Próximas fases (precisam de aprovação: custos, credenciais e contas)

**P2 — produto comercial**
- Backend (ex.: Supabase: PostgreSQL + autenticação) com tabela de reservas e restrição contra horários sobrepostos, validação no servidor.
- Painel autenticado: agenda, bloqueios, folgas, serviços, equipe, pedidos.
- Papéis (dono, gerente, barbeiro) e isolamento de dados por barbearia.
- Política de privacidade de acordo com o tratamento real dos dados.

**P3 — crescimento**
- Lembretes automáticos e confirmação/cancelamento por link (exige API do WhatsApp Business ou SMS, com custo).
- Lista de espera, fidelidade, relatórios.
- Assinaturas e pagamentos só com provedor real (ex.: Mercado Pago, Stripe, Asaas), sem guardar dados de cartão.
