/*
 * Ilustrações demonstrativas em SVG.
 * Usadas só quando não há foto configurada. Sempre aparecem rotuladas como ilustração.
 */
(function (root) {
  let uid = 0;
  const SK = { pale: '#e9c3a0', light: '#d9a77f', mid: '#b67d55', deep: '#7c4f33' };

  // Retrato frontal estilizado. style: lowfade | midfade | fade | crop | classic | platinum | kid
  // beard: none | short | full | design
  function head(o) {
    const id = 'h' + (++uid);
    const skin = o.skin || SK.light, hair = o.hair || '#1c1410', bg = o.bg || 'var(--chip)', cape = o.cape || 'var(--band)';
    const st = o.style || 'midfade', beard = o.beard || 'none', kid = st === 'kid';
    const s = kid ? 0.9 : 1, cy = kid ? 235 : 215;
    const fadeTo = { lowfade: 255, midfade: 222, fade: 222, crop: 210, platinum: 210, classic: 268, kid: 268 }[st] || 230;
    const topHair = st === 'platinum' ? '#ece3cf' : hair;
    const tops = {
      lowfade: `M120 196 C116 120 160 92 204 92 C252 92 290 118 282 196 C270 160 250 146 200 146 C150 146 132 162 120 196Z`,
      midfade: `M122 186 C112 104 168 76 210 82 C262 88 292 120 280 186 C268 150 246 138 200 140 C160 142 136 152 122 186Z M150 110 l12 -26 l10 22 l14 -28 l12 26 l14 -24 l10 24 l14 -18 l6 26Z`,
      fade: `M122 186 C112 104 168 76 210 82 C262 88 292 120 280 186 C268 150 246 138 200 140 C160 142 136 152 122 186Z`,
      crop: `M122 184 C114 112 160 86 206 86 C254 86 290 114 280 184 C276 170 270 160 262 156 L250 170 L238 152 L224 168 L210 150 L196 168 L182 152 L168 170 L156 154 L142 170 C134 168 126 174 122 184Z`,
      platinum: `M122 184 C114 112 160 86 206 86 C254 86 290 114 280 184 C276 170 270 160 262 156 L250 170 L238 152 L224 168 L210 150 L196 168 L182 152 L168 170 L156 154 L142 170 C134 168 126 174 122 184Z`,
      classic: `M118 214 C104 120 156 84 210 86 C262 88 298 124 284 214 C280 176 270 150 240 144 C210 138 170 150 150 134 C140 160 126 176 118 214Z M150 134 C176 112 230 104 262 128`,
      kid: `M112 230 C96 130 150 96 202 96 C258 96 306 130 290 230 C284 196 270 170 250 162 C230 176 196 176 166 164 C140 172 120 196 112 230Z`
    };
    const beards = {
      none: '',
      short: `<path d="M126 238 C132 300 166 326 200 326 C234 326 268 300 274 238 C266 270 240 292 200 292 C160 292 134 270 126 238Z" fill="${hair}" opacity=".35"/>`,
      full: `<path d="M122 226 C124 314 164 346 200 346 C236 346 276 314 278 226 C268 262 250 270 236 268 C224 284 176 284 164 268 C150 270 132 262 122 226Z" fill="${hair}"/><path d="M178 266 C188 260 212 260 222 266 C214 272 186 272 178 266Z" fill="${hair}"/>`,
      design: `<path d="M124 226 C128 304 166 336 200 336 C234 336 272 304 276 226 L262 236 C258 280 232 300 200 300 C168 300 142 280 138 236Z" fill="${hair}"/><path d="M176 268 C188 262 212 262 224 268 C214 274 186 274 176 268Z" fill="${hair}"/>`
    };
    return `<svg viewBox="0 0 400 480" role="img" aria-label="${o.label || 'Ilustração de retrato'}" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hair}"/><stop offset="${(fadeTo - 130) / 160}" stop-color="${hair}" stop-opacity=".15"/><stop offset="1" stop-color="${hair}" stop-opacity="0"/></linearGradient>
      <clipPath id="${id}c"><ellipse cx="200" cy="${cy}" rx="${84 * s}" ry="${104 * s}"/></clipPath></defs>
      <rect width="400" height="480" fill="${bg}"/>
      ${o.pole ? `<g opacity=".18">${Array.from({ length: 9 }, (_, i) => `<rect x="${-60 + i * 60}" y="-20" width="24" height="560" transform="rotate(24 200 240)" fill="var(--accent)"/>`).join('')}</g>` : ''}
      <path d="M40 480 C52 392 128 360 200 360 C272 360 348 392 360 480Z" fill="${cape}"/>
      <path d="M170 300 h60 v66 c-16 14 -44 14 -60 0Z" fill="${skin}"/><path d="M170 318 c18 14 42 14 60 0 v12 c-18 12 -42 12 -60 0Z" fill="#000" opacity=".12"/>
      <ellipse cx="${200 - 84 * s}" cy="${cy + 14}" rx="14" ry="24" fill="${skin}"/><ellipse cx="${200 + 84 * s}" cy="${cy + 14}" rx="14" ry="24" fill="${skin}"/>
      <ellipse cx="200" cy="${cy}" rx="${84 * s}" ry="${104 * s}" fill="${skin}"/>
      ${st !== 'classic' && st !== 'kid' ? `<rect x="100" y="120" width="200" height="${fadeTo - 110}" fill="url(#${id}f)" clip-path="url(#${id}c)"/>` : ''}
      <path d="${tops[st] || tops.midfade}" fill="${topHair}" ${st === 'classic' ? '' : ''}/>
      ${st === 'classic' ? `<path d="M150 134 C176 112 230 104 262 128" stroke="${skin}" stroke-width="2" fill="none" opacity=".5"/>` : ''}
      <g fill="${hair}"><path d="M152 ${cy - 22} q18 -10 34 -2 v6 q-16 -6 -34 2Z"/><path d="M248 ${cy - 22} q-18 -10 -34 -2 v6 q16 -6 34 2Z"/></g>
      ${o.brow ? `<path d="M186 ${cy - 27} l4 10 M214 ${cy - 27} l-4 10" stroke="${skin}" stroke-width="3"/>` : ''}
      <g fill="#1a1210"><ellipse cx="170" cy="${cy - 2}" rx="7" ry="5"/><ellipse cx="230" cy="${cy - 2}" rx="7" ry="5"/></g>
      <path d="M200 ${cy + 4} q-8 26 -4 34 q6 4 14 0" stroke="#000" stroke-opacity=".22" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M180 ${cy + 56} q20 10 40 0" stroke="#5a2a20" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${beards[beard] || ''}
      ${o.pig ? `<path d="M140 250 C150 300 180 320 200 322" stroke="var(--accent)" stroke-width="3" stroke-dasharray="4 6" fill="none"/>` : ''}
    </svg>`;
  }

  // Atalhos por tipo de serviço/corte.
  const looks = {
    lowfade: { style: 'lowfade', beard: 'short', skin: SK.mid },
    midfade: { style: 'midfade', beard: 'short', skin: SK.light },
    crop: { style: 'crop', beard: 'none', skin: SK.pale },
    classic: { style: 'classic', beard: 'none', skin: SK.light, hair: '#3a2416' },
    beard: { style: 'fade', beard: 'design', skin: SK.deep },
    combo: { style: 'midfade', beard: 'full', skin: SK.mid },
    platinum: { style: 'platinum', beard: 'none', skin: SK.mid },
    kid: { style: 'kid', beard: 'none', skin: SK.pale, hair: '#5a3a22' },
    brow: { style: 'fade', beard: 'short', skin: SK.light, brow: true },
    pig: { style: 'lowfade', beard: 'full', skin: SK.deep, pig: true }
  };
  const cut = (key, label) => head({ ...(looks[key] || looks.midfade), label });

  // Produtos
  function product(kind, color, label) {
    const c = color || '#7a2222';
    const lab = `<rect x="-26" y="-10" width="52" height="24" rx="3" fill="#f6efe2" opacity=".92"/><rect x="-18" y="-3" width="36" height="3" fill="${c}"/><rect x="-14" y="4" width="28" height="2" fill="#000" opacity=".3"/>`;
    const shapes = {
      pot: `<g transform="translate(160 132)"><ellipse cx="0" cy="44" rx="58" ry="10" fill="#000" opacity=".15"/><rect x="-54" y="-22" width="108" height="66" rx="10" fill="${c}"/><rect x="-58" y="-40" width="116" height="24" rx="8" fill="#1d1411"/><rect x="-58" y="-40" width="116" height="6" rx="3" fill="#fff" opacity=".12"/><g transform="translate(0 12)">${lab}</g></g>`,
      bottle: `<g transform="translate(160 118)"><ellipse cx="0" cy="70" rx="40" ry="8" fill="#000" opacity=".15"/><rect x="-30" y="-20" width="60" height="90" rx="12" fill="${c}"/><rect x="-12" y="-42" width="24" height="24" fill="#1d1411"/><rect x="-7" y="-62" width="14" height="22" rx="4" fill="#c9a66b"/><rect x="-24" y="-14" width="8" height="70" rx="4" fill="#fff" opacity=".14"/><g transform="translate(0 22)">${lab}</g></g>`,
      tube: `<g transform="translate(160 120)"><ellipse cx="0" cy="76" rx="40" ry="8" fill="#000" opacity=".15"/><path d="M-36 -60 h72 l-8 118 h-56Z" fill="${c}"/><rect x="-22" y="58" width="44" height="16" rx="4" fill="#1d1411"/><rect x="-30" y="-60" width="8" height="110" fill="#fff" opacity=".12"/><g transform="translate(0 -4)">${lab}</g></g>`,
      comb: `<g transform="translate(160 120) rotate(-12)"><rect x="-90" y="-26" width="180" height="26" rx="8" fill="${c}"/>${Array.from({ length: 17 }, (_, i) => `<rect x="${-84 + i * 10.5}" y="-2" width="5" height="${i < 6 ? 44 : 34}" rx="2.5" fill="${c}"/>`).join('')}<rect x="-90" y="-26" width="180" height="6" rx="3" fill="#fff" opacity=".15"/></g>`,
      kit: `<g transform="translate(120 128) scale(.8)">${''}</g>`
    };
    if (kind === 'kit') return `<svg viewBox="0 0 320 250" role="img" aria-label="${label || 'Ilustração de kit'}"><rect width="320" height="250" fill="var(--chip)"/><g transform="translate(-50 10) scale(.92)">${shapes.bottle.replace('translate(160 118)', 'translate(200 118)')}</g><g transform="translate(40 30) scale(.85)">${shapes.pot.replace(`fill="${c}"`, 'fill="#3a2a20"')}</g></svg>`;
    return `<svg viewBox="0 0 320 250" role="img" aria-label="${label || 'Ilustração de produto'}"><rect width="320" height="250" fill="var(--chip)"/>${shapes[kind] || shapes.pot}</svg>`;
  }

  // Ilustração principal (hero): retrato grande com poste de barbeiro ao fundo.
  const hero = label => head({ style: 'midfade', beard: 'full', skin: SK.mid, hair: '#17100c', bg: 'var(--wood)', cape: '#111', pole: true, label });

  // Mapa ilustrativo
  const map = () => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="300" fill="var(--band)"/><g stroke="rgba(255,255,255,.14)" stroke-width="16" fill="none"><path d="M-10 80H410M-10 210H410M110-10V310M280-10V310"/></g><g stroke="rgba(255,255,255,.07)" stroke-width="5" fill="none"><path d="M-10 150L410 130M190-10L205 310"/></g><circle cx="198" cy="142" r="30" fill="var(--accent)" opacity=".25"/><path d="M198 108c-14 0-24 10-24 23 0 18 24 39 24 39s24-21 24-39c0-13-10-23-24-23z" fill="var(--accent)"/><circle cx="198" cy="131" r="8" fill="var(--band)"/></svg>`;

  // Ícone do logo (poste)
  const pole = () => `<svg width="14" height="34" viewBox="0 0 14 34" aria-hidden="true"><rect width="14" height="34" rx="7" fill="currentColor"/><path d="M0 4l14 6v6L0 10zM0 18l14 6v6L0 24z" fill="var(--accent)"/></svg>`;

  // Cena "da rua até a cadeira": fachada (camada externa) e salão (camada interna).
  // A porta fica no centro (x=600, y=470) para o zoom entrar por ela.
  const storefront = name => `<svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="1200" height="800" fill="#1a1412"/>
    <rect y="640" width="1200" height="160" fill="#2a2421"/><rect y="640" width="1200" height="8" fill="#3a322d"/>
    ${Array.from({ length: 13 }, (_, i) => `<rect x="${i * 100}" y="700" width="60" height="6" fill="#3a322d"/>`).join('')}
    <rect x="160" y="90" width="880" height="552" fill="var(--band)"/>
    ${Array.from({ length: 11 }, (_, i) => `<rect x="160" y="${110 + i * 48}" width="880" height="2" fill="#000" opacity=".12"/>`).join('')}
    <rect x="200" y="120" width="800" height="70" fill="#120d0b"/>
    <text x="600" y="168" text-anchor="middle" font-family="var(--font-display)" font-size="44" letter-spacing="6" fill="var(--accent)">${(name || '').toUpperCase()}</text>
    <path d="M180 210 h840 l-30 60 h-780Z" fill="var(--accent)"/>${Array.from({ length: 14 }, (_, i) => `<path d="M${180 + i * 60} 210 h30 l-2 60 h-30Z" fill="#000" opacity=".18"/>`).join('')}
    <g><rect x="220" y="300" width="270" height="300" fill="#f3c98a" opacity=".85"/><rect x="220" y="300" width="270" height="300" fill="url(#wl)"/>
      <rect x="710" y="300" width="270" height="300" fill="#f3c98a" opacity=".85"/><rect x="710" y="300" width="270" height="300" fill="url(#wl)"/>
      <defs><radialGradient id="wl" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#fff2cf" stop-opacity=".7"/><stop offset="1" stop-color="#7a4a1c" stop-opacity=".6"/></radialGradient></defs>
      <path d="M260 600 v-90 h70 v-50 h40 v50 h30 v90Z M790 600 v-110 c0-30 50-30 50 0 v110Z" fill="#2a1a10" opacity=".55"/>
      <rect x="212" y="292" width="286" height="316" fill="none" stroke="#120d0b" stroke-width="14"/><rect x="702" y="292" width="286" height="316" fill="none" stroke="#120d0b" stroke-width="14"/></g>
    <rect x="530" y="330" width="140" height="290" fill="#ffe2a8"/><rect x="530" y="330" width="140" height="290" fill="url(#wl)"/><g class="w-door"><rect x="530" y="330" width="140" height="290" fill="#120d0b"/><rect x="544" y="344" width="112" height="180" fill="#f3c98a" opacity=".55"/><circle cx="648" cy="560" r="6" fill="var(--accent)"/></g>
    <g transform="translate(1060 300)"><rect x="-14" y="0" width="28" height="200" rx="14" fill="#f3ece1"/>${Array.from({ length: 6 }, (_, i) => `<path d="M-14 ${10 + i * 34} l28 14 v12 l-28 -14Z" fill="#c0392b"/>`).join('')}<rect x="-18" y="-12" width="36" height="14" rx="6" fill="var(--accent)"/><rect x="-18" y="198" width="36" height="14" rx="6" fill="var(--accent)"/></g>
    <rect y="0" width="1200" height="800" fill="url(#vig)"/><defs><radialGradient id="vig" cx=".5" cy=".55" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".65"/></radialGradient></defs>
  </svg>`;

  const interior = () => `<svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="1200" height="800" fill="#241a15"/>
    ${Array.from({ length: 24 }, (_, i) => `<rect x="${i * 50}" y="0" width="2" height="520" fill="#000" opacity=".15"/>`).join('')}
    <rect y="520" width="1200" height="280" fill="#151010"/>
    ${Array.from({ length: 12 }, (_, i) => Array.from({ length: 4 }, (_, j) => `<rect x="${i * 100 + (j % 2) * 50}" y="${530 + j * 66}" width="50" height="66" fill="#f3ece1" opacity="${(i + j) % 2 ? .06 : .14}"/>`).join('')).join('')}
    <rect x="390" y="90" width="420" height="330" rx="16" fill="#3b2e26" stroke="var(--accent)" stroke-width="10"/>
    <rect x="410" y="110" width="380" height="290" rx="8" fill="#9fb2bf" opacity=".28"/><path d="M430 380 L560 130 L600 130 L470 380Z" fill="#fff" opacity=".08"/>
    <rect x="360" y="420" width="480" height="24" fill="var(--wood)"/><rect x="380" y="444" width="440" height="70" fill="#1a1210"/>
    <g fill="var(--accent)"><rect x="420" y="396" width="14" height="24" rx="3"/><rect x="444" y="386" width="16" height="34" rx="4"/><rect x="740" y="400" width="30" height="20" rx="4"/></g>
    ${[180, 1020].map(x => `<g transform="translate(${x} 40)"><rect x="-2" y="0" width="4" height="70" fill="#111"/><path d="M-36 70 h72 l-14 40 h-44Z" fill="var(--accent)"/><ellipse cx="0" cy="112" rx="22" ry="6" fill="#fff4d6" opacity=".9"/></g><path d="M${x - 120} 640 L${x - 24} 152 h48 L${x + 120} 640Z" fill="#fff4d6" opacity=".05"/>`).join('')}
    <g class="w-chair" transform="translate(600 470)">
      <ellipse cx="0" cy="250" rx="170" ry="22" fill="#000" opacity=".4"/>
      <rect x="-90" y="220" width="180" height="22" rx="11" fill="#2b2b2b"/><rect x="-14" y="150" width="28" height="80" fill="#8a8a8a"/>
      <rect x="-130" y="90" width="260" height="70" rx="18" fill="#120d0b"/>
      <rect x="-110" y="-120" width="220" height="230" rx="28" fill="#120d0b"/><rect x="-92" y="-104" width="184" height="196" rx="20" fill="var(--band)"/>
      <rect x="-56" y="-170" width="112" height="56" rx="18" fill="#120d0b"/>
      <rect x="-168" y="50" width="56" height="22" rx="11" fill="var(--accent)"/><rect x="112" y="50" width="56" height="22" rx="11" fill="var(--accent)"/>
      <rect x="-80" y="160" width="160" height="12" rx="6" fill="var(--accent)"/>
    </g>
    <g transform="translate(100 260)"><rect x="-14" y="0" width="28" height="200" rx="14" fill="#f3ece1"/>${Array.from({ length: 6 }, (_, i) => `<path d="M-14 ${10 + i * 34} l28 14 v12 l-28 -14Z" fill="#c0392b"/>`).join('')}</g>
    <rect width="1200" height="800" fill="url(#vig2)"/><defs><radialGradient id="vig2" cx=".5" cy=".6" r=".8"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient></defs>
  </svg>`;

  root.Art = { head, cut, product, hero, map, pole, looks, storefront, interior };
})(window);
