/*
 * CONFIGURAÇÃO DO ESTABELECIMENTO
 * --------------------------------
 * Este é o único arquivo que muda de uma barbearia para outra.
 * Telefones, preços, horários, equipe e textos ficam aqui e em nenhum outro lugar.
 *
 * demo: true  → site de demonstração. Nenhuma mensagem é enviada, a agenda é fictícia
 *               e todo conteúdo ilustrativo aparece rotulado.
 * demo: false → site de um cliente real. Preencha apenas com dados verdadeiros.
 */
window.CONFIG = {
  demo: true,
  theme: 'classic', // classic | premium | urban

  brand: {
    name: 'Navalha Norte',
    kind: 'Barbearia',
    city: 'Aracaju',
    state: 'SE',
    headline: 'Um tempo só seu.',
    heroImage: 'img/03-cadeira-1536.webp',
    heroSrcset: 'img/03-cadeira-900.webp 900w, img/03-cadeira-1536.webp 1536w',
    heroAlt: 'Cadeira de couro vinho diante do espelho da barbearia',
    subhead: 'Corte na tesoura, degradê ou barba com toalha quente. Escolha seu barbeiro e reserve um horário sem pressa.',
    about: 'Você escolhe o corte. A gente cuida dos detalhes, da primeira conversa ao acabamento.',
    // Cena "da rua até a cadeira". src = caminho sem o final; o site usa src-900.webp e src-1536.webp.
    // pos = enquadramento inicial (object-position, 0 a 1).
    // anchor = ponto da foto (0 a 1) usado para alinhar uma camada com a outra:
    //   fachada: o arco do fundo visto pela porta | salão: o mesmo arco (anchor) e a cadeira da frente (anchor2) | cadeira: a cadeira.
    // entryRatio: quanto o salão aparece menor pela porta da fachada do que na foto do salão.
    // chairRatio: quanto a cadeira é maior na foto do close do que na foto do salão.
    // A 3ª imagem é opcional. Sem imagens, o site usa ilustrações.
    walk: {
      label: 'Imagens geradas por IA',
      entryRatio: 0.61,
      chairRatio: 1.72,
      images: [
        { src: 'img/01-fachada', pos: [0.5, 0.08], anchor: [0.429, 0.454] },
        { src: 'img/02-interior', pos: [0.38, 0.5], anchor: [0.337, 0.322], anchor2: [0.71, 0.664] },
        { src: 'img/03-cadeira', pos: [0.45, 0.5], anchor: [0.456, 0.586] }
      ]
    }
  },

  contact: {
    whatsapp: '5579900000000',          // só dígitos, com 55 + DDD
    whatsappDisplay: '(79) 90000-0000',
    instagram: null,                     // ex.: 'navalhanorte' (sem @). null = não exibe
    address: { street: 'Rua Exemplo, 123', district: 'Centro', city: 'Aracaju', state: 'SE', zip: '49000-000' },
    // Preencha só o que for confirmado pela barbearia. null = não aparece no site.
    parking: null,
    accessibility: null,
    payments: ['Pix', 'cartão de débito', 'cartão de crédito', 'dinheiro']
  },

  timezone: 'America/Fortaleza',
  // Horário de funcionamento. 0 = domingo ... 6 = sábado. null = fechado.
  hours: { 0: null, 1: ['09:00', '20:00'], 2: ['09:00', '20:00'], 3: ['09:00', '20:00'], 4: ['09:00', '20:00'], 5: ['09:00', '20:00'], 6: ['08:00', '17:00'] },
  // Feriados e dias especiais. hours: null = fechado.
  specialDays: [
    { date: '2026-12-24', name: 'Véspera de Natal', hours: ['08:00', '14:00'] },
    { date: '2026-12-25', name: 'Natal', hours: null },
    { date: '2026-12-31', name: 'Véspera de Ano-Novo', hours: ['08:00', '14:00'] },
    { date: '2027-01-01', name: 'Ano-Novo', hours: null }
  ],

  booking: {
    stepMinutes: 30,          // de quanto em quanto tempo começam os horários
    minAdvanceMinutes: 60,    // antecedência mínima para agendar
    daysAhead: 14,            // quantos dias aparecem no calendário
    rules: [
      'Chegue com 5 minutos de antecedência.',
      'Atrasos acima de 15 minutos podem exigir reagendamento.',
      'Para cancelar ou remarcar, avise pelo WhatsApp com pelo menos 2 horas de antecedência.'
    ]
  },

  categories: [
    { id: 'cabelo', n: 'Cabelo' }, { id: 'barba', n: 'Barba' }, { id: 'combo', n: 'Combos' },
    { id: 'estetica', n: 'Estética' }, { id: 'especial', n: 'Especiais' }
  ],

  // m = duração em minutos; p = preço; from: true = "a partir de"
  services: [
    { id: 'corte', image: 'img/corte.webp', cat: 'cabelo', n: 'Corte masculino', d: 'Tesoura ou máquina, com lavagem e finalização.', m: 40, p: 40, art: 'classic' },
    { id: 'degrade', image: 'img/degrade.webp', cat: 'cabelo', n: 'Degradê', d: 'Low, mid ou high fade, acabamento na navalha.', m: 45, p: 45, art: 'midfade' },
    { id: 'infantil', image: 'img/infantil.webp', cat: 'cabelo', n: 'Corte infantil', d: 'Para crianças até 10 anos, com calma e paciência.', m: 35, p: 35, art: 'kid' },
    { id: 'barba', image: 'img/barba.webp', cat: 'barba', n: 'Barba', d: 'Toalha quente, navalha e balm pós-barba.', m: 30, p: 35, art: 'beard' },
    { id: 'combo', image: 'img/combo.webp', cat: 'combo', n: 'Corte + barba', d: 'Corte masculino e barba completa no mesmo horário.', m: 70, p: 70, combo: ['corte', 'barba'], art: 'combo' },
    { id: 'sobr', image: 'img/sobr.webp', cat: 'estetica', n: 'Sobrancelha', d: 'Alinhamento na navalha ou pinça.', m: 15, p: 15, art: 'brow' },
    { id: 'pig', image: 'img/pig.webp', cat: 'estetica', n: 'Pigmentação', d: 'Disfarça falhas na barba ou no desenho do corte.', m: 30, p: 30, art: 'pig' },
    { id: 'luzes', image: 'img/luzes.webp', cat: 'especial', n: 'Luzes / platinado', d: 'Avaliação no dia; o valor final depende do comprimento.', m: 120, p: 150, from: true, art: 'platinum' }
  ],

  // services: ids dos serviços que o profissional faz.
  // schedule: horário de trabalho de cada um (dentro do horário da casa). null = folga.
  team: [
    {
      id: 'rafael', n: 'Rafael', role: 'Barbeiro',
      bio: 'Especialista em degradê e acabamentos na navalha. Gosta de cortes com linhas marcadas.',
      specialties: ['Degradê', 'Navalhado', 'Textured crop'],
      services: ['corte', 'degrade', 'infantil', 'combo', 'sobr'],
      schedule: { 0: null, 1: null, 2: ['09:00', '20:00'], 3: ['09:00', '20:00'], 4: ['09:00', '20:00'], 5: ['09:00', '20:00'], 6: ['08:00', '17:00'] },
      breaks: [['12:00', '13:00']], instagram: null,
      look: { skin: '#c68e63', hair: '#1c1410', style: 'fade', beard: 'short' }
    },
    {
      id: 'eduardo', n: 'Eduardo', role: 'Barbeiro',
      bio: 'Cuida de barba há mais tempo do que de cabelo. Toalha quente, navalha e desenho no detalhe.',
      specialties: ['Barba modelada', 'Toalha quente', 'Pigmentação'],
      services: ['corte', 'barba', 'combo', 'sobr', 'pig'],
      schedule: { 0: null, 1: ['09:00', '18:00'], 2: ['09:00', '18:00'], 3: ['09:00', '18:00'], 4: ['09:00', '18:00'], 5: ['09:00', '18:00'], 6: null },
      breaks: [['12:00', '13:00']], instagram: null,
      look: { skin: '#8d5a3b', hair: '#0f0c0a', style: 'classic', beard: 'full' }
    },
    {
      id: 'felipe', n: 'Felipe', role: 'Barbeiro e colorista',
      bio: 'Recebe os pequenos para o primeiro corte e também é especialista em platinado. Atende à tarde e aos sábados.',
      specialties: ['Corte infantil', 'Social', 'Platinado'],
      services: ['corte', 'degrade', 'infantil', 'barba', 'combo', 'luzes'],
      schedule: { 0: null, 1: ['13:00', '20:00'], 2: ['13:00', '20:00'], 3: ['13:00', '20:00'], 4: ['13:00', '20:00'], 5: ['13:00', '20:00'], 6: ['08:00', '17:00'] },
      breaks: [], instagram: null,
      look: { skin: '#e0b48f', hair: '#e8dcc2', style: 'crop', beard: 'none' }
    }
  ],

  // Galeria de referências. image: caminho da foto autorizada (ex.: 'img/lowfade.webp').
  // Sem foto, aparece uma ilustração marcada como referência, nunca como trabalho realizado.
  gallery: [
    { id: 'g1', description: 'O degradê começa perto da orelha e da nuca, preservando o volume nas laterais.', n: 'Low fade', tag: 'cabelo', service: 'degrade', pro: 'rafael', art: 'lowfade', image: null },
    { id: 'g2', description: 'A transição começa no meio das laterais e cria mais contraste com o topo.', n: 'Mid fade', tag: 'cabelo', service: 'degrade', pro: 'rafael', art: 'midfade', image: null },
    { id: 'g3', description: 'Topo curto e texturizado, com a franja penteada para a frente.', n: 'Textured crop', tag: 'cabelo', service: 'degrade', pro: 'felipe', art: 'crop', image: null },
    { id: 'g4', description: 'Laterais aparadas e topo mais longo para pentear de lado.', n: 'Social clássico', tag: 'cabelo', service: 'corte', pro: 'eduardo', art: 'classic', image: null },
    { id: 'g5', description: 'Contornos definidos na navalha, com o volume ajustado ao formato do rosto.', n: 'Barba modelada', tag: 'barba', service: 'barba', pro: 'eduardo', art: 'beard', image: null },
    { id: 'g6', description: 'O corte e a barba se encontram nas costeletas, com uma transição suave.', n: 'Corte + barba', tag: 'combo', service: 'combo', pro: 'eduardo', art: 'combo', image: null },
    { id: 'g7', description: 'Descoloração até um tom bem claro, com avaliação prévia dos fios.', n: 'Platinado', tag: 'especial', service: 'luzes', pro: 'felipe', art: 'platinum', image: null },
    { id: 'g8', description: 'Corte no ritmo da criança, com pausas sempre que precisar.', n: 'Infantil', tag: 'cabelo', service: 'infantil', pro: 'felipe', art: 'kid', image: null }
  ],

  // Estrutura: preencha só o que existe de verdade na barbearia.
  amenities: [
    { n: 'Horário marcado', d: 'Cada cliente tem seu horário. Sem fila de espera.' },
    { n: 'Ambiente climatizado', d: 'Ar-condicionado no salão e na recepção.' },
    { n: 'Wi-Fi para clientes', d: 'Para quem chega antes ou acompanha alguém.' },
    { n: 'Produtos para levar', d: 'Os mesmos produtos usados no atendimento.' }
  ],

  // Planos. visits = atendimentos incluídos por mês; serviceRef = serviço avulso usado na comparação.
  plans: [
    { id: 'cabelo', n: 'Cabelo', price: 89, visits: 4, serviceRef: 'corte', includes: ['Até 4 cortes por mês (1 por semana)', '10% de desconto nos produtos'] },
    { id: 'completo', n: 'Cabelo + barba', price: 139, visits: 4, serviceRef: 'combo', highlight: true, includes: ['Até 4 combos de corte + barba por mês', 'Prioridade no agendamento', '15% de desconto nos produtos'] },
    { id: 'barba', n: 'Barba', price: 69, visits: 4, serviceRef: 'barba', includes: ['Até 4 barbas por mês (1 por semana)', '10% de desconto nos produtos'] }
  ],
  planRules: [
    'Uso pessoal e intransferível.',
    'Atendimentos não usados no mês não acumulam.',
    'Agendamento pelo site ou WhatsApp, como qualquer cliente.',
    'Pagamento mensal por Pix ou cartão.',
    'Cancelamento a qualquer momento, com aviso de 30 dias.'
  ],

  products: [
    { id: 'pomada', image: 'img/pomada.webp', n: 'Pomada efeito seco', size: '80 g', use: 'Fixação média, acabamento fosco. Para cortes texturizados.', p: 45, art: 'pot', color: '#c9a66b' },
    { id: 'oleo', image: 'img/oleo.webp', n: 'Óleo para barba', size: '30 ml', use: 'Amacia os fios e reduz a coceira da barba em crescimento.', p: 39, art: 'bottle', color: '#7a2222' },
    { id: 'balm', image: 'img/balm.webp', n: 'Balm pós-barba', size: '60 g', use: 'Hidrata e acalma a pele depois da navalha.', p: 35, art: 'pot', color: '#3a2a20' },
    { id: 'shampoo', image: 'img/shampoo.webp', n: 'Shampoo 2 em 1', size: '250 ml', use: 'Para cabelo e barba, uso diário.', p: 42, art: 'tube', color: '#2f5f8a' },
    { id: 'cera', image: 'img/cera.webp', n: 'Cera modeladora', size: '80 g', use: 'Brilho leve e fixação flexível. Para penteados clássicos.', p: 40, art: 'pot', color: '#5a1717' },
    { id: 'pente', image: 'img/pente.webp', n: 'Pente de madeira', size: '15 cm', use: 'Dentes largos, não gera estática.', p: 25, art: 'comb', color: '#8a5a2b' }
  ],
  kits: [
    { id: 'kitbarba', image: 'img/kitbarba.webp', n: 'Kit barba', items: ['oleo', 'balm'], p: 68, art: 'kit', color: '#7a2222' }
  ],

  reviews: {
    googleUrl: null,  // link do Perfil da Empresa no Google
    rating: null,     // preencha só com a nota real
    count: null,
    items: []         // só avaliações reais, copiadas com autorização: { author, text, date, source }
  },

  faq: [
    { q: 'Preciso agendar ou posso ir direto?', a: 'Atendemos com horário marcado. Se houver horário livre, encaixamos quem chegar, mas não dá para garantir.' },
    { q: 'Quais formas de pagamento vocês aceitam?', a: 'Pix, cartão de débito, cartão de crédito e dinheiro.' },
    { q: 'Como cancelo ou remarco?', a: 'Pelo WhatsApp, com pelo menos 2 horas de antecedência.' },
    { q: 'Como funcionam os planos?', a: 'Você paga um valor fixo por mês e tem até 4 atendimentos do plano no mês, um por semana. O que não for usado não acumula.' },
    { q: 'Atendem criança?', a: 'Sim, crianças até 10 anos, com o Rafael ou o Felipe.' }
  ],

  features: { gallery: true, team: true, plans: true, shop: true, reviews: true, faq: true },

  // Mensuração: os eventos vão para window.dataLayer, se existir. Nenhum script externo é carregado.
  analytics: { enabled: true }
};
