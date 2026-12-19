// Purpose-built instructional diagrams. Coordinates keep the hands, knees, feet
// and forehead anchored to the indicated body part or prayer mat.
const skin = '#f2ac78',
  shade = '#da8259',
  ink = '#50383a',
  cloth = '#fff6ff',
  edge = '#8974ac',
  lilac = '#dfcef3',
  water = '#248db9'
const path = (d, fill = 'none', stroke = 'none', width = 2, attrs = '') =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${attrs}/>`
const oval = (x, y, rx, ry, c) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`
const circle = (x, y, r, c) => oval(x, y, r, r, c)
const at = (x, y, svg, angle = 0, scale = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${svg}</g>`
const mirror = (s) => `<g transform="translate(360 0) scale(-1 1)">${s}</g>`
const both = (s) => s + mirror(s)
const stroke = (d, c, w) => path(d, 'none', c, w)
const robe = (d) => path(d, cloth, edge, 2)
const flower = (x, y, s = 1) =>
  at(
    x,
    y,
    [-1, 0, 1, 2, 3]
      .map((i) => at(0, 0, oval(0, -5, 3, 5, '#ffba87'), 72 * i))
      .join('') + circle(0, 0, 3.4, '#f57854'),
    0,
    s,
  )
const spark = (x, y, s = 1) =>
  at(
    x,
    y,
    path('M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10', '#ffc459'),
    0,
    s,
  )
const drop = (x, y, s = 1) =>
  at(
    x,
    y,
    path(
      'M0 -11 Q-3 -5 -6 0 A7 7 0 1 0 6 0 Q3 -5 0 -11',
      '#60c9ec',
      water,
      1.4,
    ) + stroke('M-3 2l1 3', 'white', 2),
    0,
    s,
  )
const arrow = (d, x, y, a = 0) =>
  path(d, 'none', water, 4, 'stroke-dasharray="6 7"') +
  at(x, y, path('M0 0L-13 -7L-10 0L-13 7Z', water), a)
const carpet =
  path('M44 237L80 206H280L316 237Z', '#369b92', '#278076') +
  path('M67 232L94 211H266L293 232Z', '#81d1b3', '#ffdf87', 3) +
  Array.from({ length: 26 }, (_, i) =>
    stroke(`M${50 + i * 10} 238l-2 4`, '#408980', 2),
  ).join('')
const floor = carpet + oval(179, 227, 88, 6, '#44948b')
function frontHead(turn = 0) {
  const hood =
    robe('M-39 17Q-45 -39 0 -40Q42 -39 39 17L47 49Q26 66 0 69Q-27 66 -47 49Z') +
    path(
      'M-41 36Q-28 49 0 47Q31 43 40 28L45 47Q18 65 0 66Q-26 63 -44 47Z',
      lilac,
    )
  const face =
    path(
      'M-30 3Q-28 -19 1 -25Q13 -13 29 -9Q35 23 10 31Q-19 39 -29 14Z',
      skin,
      '#cc7e62',
      1.4,
    ) +
    path(
      'M-30 4Q-26 -17 0 -22Q14 -10 29 -7Q14 -23 0 -27Q-29 -20 -30 4',
      '#b86954',
    ) +
    stroke('M-19 6q5 5 10 0M8 6q5 5 10 0', ink, 2.7) +
    oval(-19, 14, 5, 2.6, '#eb8974') +
    oval(17, 14, 5, 2.6, '#eb8974') +
    stroke('M-4 19q4 3 8 0', ink, 1.6)
  return hood + at(9 * turn, 0, face, 0, turn ? 0.86 : 1) + flower(25, 34, 0.75)
}
const sideHead = at(
  0,
  0,
  robe('M-28 -7Q-25 -40 8 -36Q37 -33 36 3Q39 26 46 41L-2 57L-24 31Z') +
    path(
      'M-28 -12Q-17 -21 1 -14Q-4 6 10 15Q-4 34 -25 22L-28 12L-33 10L-29 4Z',
      skin,
      shade,
      1.3,
    ) +
    stroke('M-25 3q5 4 9 0', ink, 2.6) +
    oval(-15, 12, 5, 2.8, '#ed8871') +
    stroke('M-26 16l5 1', ink, 1.7) +
    flower(17, 16, 0.75),
)
const hand = path(
  'M-8 14L-11 1L-16 -7Q-17 -12 -13 -10L-8 -5L-9 -17Q-8 -22 -5 -20L-3 -11L-3 -22Q-2 -26 1 -22L2 -11L3 -20Q5 -23 7 -19V-8L9 -14Q12 -16 12 -11L11 3L7 14Z',
  skin,
  shade,
  1.4,
)
const sleeve = (d) => stroke(d, edge, 23) + stroke(d, cloth, 19)
function standing(kind) {
  const turn = kind === 'right' ? -1 : kind === 'left' ? 1 : 0
  const sitting = !!turn
  const clothes = sitting
    ? robe('M139 186Q96 235 140 228H222Q260 230 222 186Z')
    : robe('M143 133Q141 175 120 222Q173 235 240 222Q221 166 217 133Z') +
      stroke('M126 217Q181 228 234 217', lilac, 5)
  const torso =
    robe(
      'M147 76Q134 88 128 110L109 166Q179 192 251 166L232 105Q228 85 215 75Z',
    ) +
    path('M147 107Q141 150 119 164L143 171Z M209 118L217 172L239 164Z', lilac) +
    stroke('M114 160Q180 182 246 160', lilac, 5)
  let arms = both(sleeve('M138 107L124 151') + at(122, 163, hand, 176, 0.73))
  if (kind === 'fold')
    arms =
      sleeve('M222 110L219 139L171 137') +
      at(165, 135, hand, -90, 0.72) +
      sleeve('M137 111L140 133L183 127') +
      at(192, 126, hand, 78, 0.75)
  if (kind === 'takbir')
    arms = both(sleeve('M139 107L125 131L115 88') + at(113, 79, hand, -9, 0.85))
  if (kind === 'dua')
    arms = both(
      sleeve('M139 112L138 146L159 122') + at(163, 115, hand, 22, 0.76),
    )
  const y = sitting ? 35 : 0
  if (sitting)
    arms = both(sleeve('M137 110L146 152') + at(149, 162, hand, 163, 0.74))
  return (
    floor +
    clothes +
    at(0, y, torso + at(180, 59, frontHead(turn), 0, 0.88) + arms) +
    (turn
      ? turn < 0
        ? arrow('M142 54Q111 55 97 80', 97, 80, 123)
        : arrow('M218 54Q249 55 263 80', 263, 80, 57)
      : '')
  )
}
function pose(key) {
  if (key === 'bow')
    return (
      floor +
      robe('M197 117Q253 97 253 129L266 221Q215 234 174 222L190 162Z') +
      path('M213 150Q209 191 190 223L210 225Z', lilac) +
      robe(
        'M119 104Q155 102 238 104Q248 104 253 111L263 161Q210 153 171 176L109 145Z',
      ) +
      at(109, 122, sideHead, -86, 0.85) +
      sleeve('M149 129L165 154L186 173') +
      at(195, 179, hand, 127, 0.78) +
      stroke('M108 81H247', '#6f60a8', 2.7) +
      both(spark(66, 92, 0.65))
    )
  if (key === 'prostrate')
    return (
      floor +
      path(
        'M260 192L275 205L280 225L260 226L257 213L237 210Z',
        cloth,
        edge,
        2,
      ) +
      robe(
        'M151 200Q170 139 227 134Q254 132 256 157L265 221Q242 235 151 226Z',
      ) +
      path('M223 160Q216 212 255 221L205 223Z', lilac) +
      robe('M103 176Q159 109 229 133L206 210Q166 196 122 225L85 215Z') +
      at(95, 199, sideHead, -108, 0.82) +
      sleeve('M155 179L166 201L126 221') +
      at(111, 222, hand, -92, 0.75) +
      stroke('M79 231H135M181 231H210M257 231H282', '#ffe399', 3)
    )
  if (key === 'sit' || key === 'tahiyat')
    return (
      floor +
      robe('M164 169Q103 192 103 213Q104 235 237 225Q255 215 222 174Z') +
      path('M162 212Q206 205 230 221Q154 231 109 218Z', lilac) +
      robe('M168 112Q190 92 216 118L244 202Q222 219 145 199Z') +
      at(181, 96, sideHead, -9, 0.95) +
      sleeve('M188 141L175 168L146 187') +
      at(134, 191, hand, -111, 0.73) +
      (key === 'tahiyat'
        ? stroke('M135 188L111 176', shade, 7) +
          stroke('M135 188L111 176', skin, 4)
        : '')
    )
  return standing(key)
}
function tap(x, y) {
  return at(
    x,
    y,
    stroke('M17 68V25Q17 15 27 15H91Q103 15 103 28V39', '#3c7180', 24) +
      stroke('M17 68V25Q17 15 27 15H91Q103 15 103 28V39', '#96ccd0', 18) +
      stroke('M17 7V-7M3 -7H33', '#267185', 9) +
      stroke('M93 37H113', '#356d7b', 9) +
      path('M94 43L112 43L116 116Q103 123 90 116Z', '#9cdef4') +
      stroke('M100 50V102M108 62V112', 'white', 3),
  )
}
function face() {
  return (
    path(
      'M97 261L104 213Q111 193 155 190L204 190Q249 194 257 218L266 261Z',
      '#f0a3a1',
      '#bb6970',
    ) +
    path('M151 173H209V197Q180 228 151 197Z', skin, shade) +
    circle(209, 39, 29, '#523635') +
    oval(180, 103, 78, 80, '#61403b') +
    both(oval(111, 128, 14, 21, skin)) +
    path(
      'M116 105Q138 104 152 64Q184 86 245 97V133Q241 191 180 191Q119 191 115 134Z',
      skin,
      shade,
      2,
    ) +
    both(
      stroke('M136 124q9 8 20 0', ink, 4) + oval(141, 142, 10, 5, '#ed8c78'),
    ) +
    stroke('M181 135l-4 6h7', shade, 3) +
    stroke('M171 158q9 4 18 0', ink, 3) +
    flower(231, 64)
  )
}
function wash(k) {
  if (k === 'tap')
    return (
      tap(103, 55) +
      path(
        'M80 175Q178 189 288 175Q277 218 246 220H119Q89 212 80 175Z',
        '#f9fffe',
        '#729ea5',
        3,
      ) +
      drop(179, 143, 0.7) +
      drop(230, 157, 0.7)
    )
  if (k === 'hands')
    return (
      tap(56, 46) +
      stroke('M57 208L143 174', shade, 37) +
      stroke('M57 208L143 174', skin, 33) +
      at(165, 168, hand, 77, 2) +
      stroke('M310 198L209 164', shade, 37) +
      stroke('M310 198L209 164', skin, 33) +
      at(182, 158, hand, -66, 1.8) +
      drop(161, 145) +
      drop(117, 209) +
      drop(206, 198, 0.74) +
      arrow('M130 222Q174 243 214 211', 214, 211, -35)
    )
  if (k === 'arm')
    return (
      tap(137, 28) +
      path(
        'M302 68Q251 119 234 134L128 113L116 163L232 190Q252 194 264 175L330 99Z',
        skin,
        shade,
        3,
      ) +
      at(99, 131, hand, -85, 2.1) +
      drop(259, 178) +
      drop(131, 161) +
      drop(189, 138, 0.74) +
      arrow('M70 193Q162 229 247 204', 247, 204, -16) +
      circle(240, 161, 19, '#fff7') +
      stroke('M226 163q9 12 24 2', shade, 3)
    )
  if (k === 'foot')
    return (
      tap(126, 28) +
      path(
        'M194 38H268L258 173Q263 201 246 211Q225 219 178 209L101 211Q53 214 56 190Q54 177 107 171L179 136Z',
        skin,
        shade,
        3,
      ) +
      stroke(
        'M64 184q20 -2 28 5M60 198q21 -2 28 4M208 163q16 24 30 -2',
        shade,
        2.6,
      ) +
      arrow('M67 155Q125 145 177 110L250 115', 250, 115, 7) +
      drop(221, 122) +
      drop(242, 141, 0.85) +
      drop(123, 189, 0.8)
    )
  if (k === 'order')
    return [
      ['face', 70, 80],
      ['arm', 222, 80],
      ['head', 70, 178],
      ['foot', 222, 178],
    ]
      .map(
        ([key, x, y], i) =>
          circle(x + 30, y, 48, '#fff') +
          at(x - 23, y - 38, wash(key), 0, 0.29) +
          circle(x - 11, y - 32, 14, '#138272') +
          `<text x="${x - 11}" y="${y - 27}" text-anchor="middle" fill="#fff" font-size="15">${i + 1}</text>`,
      )
      .join('')
  let action = ''
  if (k === 'face')
    action =
      both(
        stroke('M101 245L126 184', shade, 30) +
          stroke('M101 245L126 184', skin, 26) +
          at(138, 163, hand, 24, 1.55) +
          drop(145, 114, 0.85) +
          drop(155, 164, 0.65) +
          arrow('M91 89Q66 161 116 195', 116, 195, 35),
      ) + drop(183, 90)
  if (k === 'nose' || k === 'mouth') {
    const y = k === 'nose' ? 145 : 168
    action =
      stroke(`M106 253L145 ${y + 21}`, shade, 32) +
      stroke(`M106 253L145 ${y + 21}`, skin, 28) +
      at(160, y + 10, hand, 49, 1.6) +
      drop(182, y - 9, 0.65) +
      drop(197, y + 17, 0.8) +
      arrow(`M247 187L204 ${y}`, 204, y, k === 'nose' ? -132 : -152)
  }
  if (k === 'head')
    action =
      both(
        stroke('M57 182Q54 59 131 55', shade, 28) +
          stroke('M57 182Q54 59 131 55', skin, 24) +
          at(142, 56, hand, 75, 1.6) +
          drop(121, 79, 0.64),
      ) + arrow('M204 93Q232 8 143 24', 143, 24, 171)
  if (k === 'ear')
    action = both(
      stroke('M76 249L93 162', shade, 28) +
        stroke('M76 249L93 162', skin, 24) +
        at(99, 142, hand, 14, 1.35) +
        drop(94, 108, 0.64) +
        arrow('M69 111Q47 126 67 156', 67, 156, 55),
    )
  return face() + action
}
export function diagram(key, alt) {
  const washKey = [
    'hands',
    'mouth',
    'nose',
    'arm',
    'face',
    'head',
    'ear',
    'foot',
    'tap',
    'order',
  ].includes(key)
  const backdrop =
    path(
      'M24 265V148Q24 58 118 42L180 8L242 42Q336 58 336 148V265Z',
      washKey ? '#e1f5fa' : '#eae6fa',
    ) + both(spark(69, 56, 0.92) + spark(40, 146, 0.6) + spark(297, 192, 0.68))
  return `<svg class="step-art" role="img" aria-label="${alt}" viewBox="0 0 360 260" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">${backdrop}${washKey ? wash(key) : pose(key)}</svg>`
}
