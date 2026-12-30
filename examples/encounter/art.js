'use strict';

// One set of cut-paper silhouettes for the hiring board, court and reader.
const ink = (() => {
  const metal = 'url(#brass)';
  const dark = '#111824';
  const shield = `
    <path d="M92 116L130 96L169 116L163 148Q158 171 130 188Q102 171 97 148Z" fill="${metal}"/>
    <path d="M99 119L130 104L162 119L156 149L147 164L130 180L112 164L105 149Z" fill="#204b5c"/>
    <path d="M130 105L162 119L156 149L147 164L130 180Z" fill="#16293a" stroke="none"/>
    <path d="M130 110L136 130L155 135L136 141L130 165L124 141L106 135L124 130Z" fill="${metal}" stroke-width="2"/>
    <circle cx="130" cy="135" r="6" fill="#f3f5cb" stroke-width="2"/>`;
  const gear = {
    ash:shield,
    broken:`
      <path d="M92 116L119 101L117 117L127 127L113 145L124 153L117 178Q98 166 96 147Z" fill="${metal}"/>
      <path d="M101 120L111 114L119 128L106 146L116 155L113 166L104 148Z" fill="#16415b" stroke="none"/>
      <path d="M146 105L171 121L163 154Q156 174 132 185L138 157L128 146L143 127L134 117Z" fill="${metal}"/>
      <path d="M147 115L163 124L157 151L143 170L145 155L137 145L151 126L144 119Z" fill="#16293a" stroke="none"/>
      <path d="M129 107L138 126L121 145L132 156L125 177" fill="none" stroke="#fff1bc" stroke-width="3"/>`,
    soot:`
      <path d="M114 57L111 184" stroke="#efe2b3" stroke-width="2"/>
      <path d="M116 55Q162 70 166 119Q164 161 110 185L119 168Q153 153 153 119Q151 79 120 71Z" fill="${metal}"/>
      <path d="M90 123L171 114" stroke="#edba69" stroke-width="5"/>
      <path d="M79 115L96 117L105 122L94 128L76 130L86 123Z" fill="#b3eee3"/>
      <path d="M177 113L154 106L159 115L157 126Z" fill="#fff3bd"/>
      <path d="M152 103L165 100M154 129L165 132" fill="none" stroke="#adf4e3"/>`,
    moss:`
      <circle cx="135" cy="103" r="9" fill="#8d472e" stroke="#ffdb85"/>
      <circle cx="137" cy="162" r="13" fill="#e9874d"/>
      <path d="M95 158Q110 151 110 126C110 97 159 99 159 127Q160 151 175 158L174 164H95Z" fill="${metal}"/>
      <path d="M119 143L123 120M108 150H163M114 134H154" stroke="#8f4727" fill="none"/>
      <path d="M136 114L143 128L136 141L129 128Z" fill="#10685c"/>
      <path d="M107 154H162" fill="none" stroke="#fff6ae"/>`,
    flint:`
      <path d="M105 188L143 63" stroke="#351f28" stroke-width="12"/>
      <path d="M105 188L143 63" stroke="#d87a4f" stroke-width="5"/>
      <path d="M129 58L164 13L157 68L139 78Z" fill="#fff2b0"/>
      <path d="M164 13L139 78L157 68Z" fill="#92bec1" stroke-width="2"/>
      <path d="M141 75L173 76L166 84L178 91L139 86Z" fill="#ed5d39"/>
      <path d="M129 75L147 81M126 81L144 87" stroke="#fdd077"/>`
  };
  function owl(id, cloak, trim, eye) {
    const crest = id === 'moss'
      ? `<path d="M80 53Q37 39 40 14Q67 7 82 40Q85 13 111 8Q115 37 80 53Z" fill="#97cc86"/>`
      : id === 'flint'
        ? `<path d="M64 46Q39 23 10 46Q17 18 42 21L34 16Q80 -4 96 37L89 57Z" fill="#f0542f"/>
           <path d="M36 29Q54 22 79 45" stroke="#ffbc5a" fill="none"/>`
        : '';
    const headgear = id === 'moss' ? `
      <path d="M22 79Q18 32 77 30Q126 29 136 80L116 72L79 59L34 75Z" fill="#42786a"/>
      <path d="M31 57L61 43L49 55L83 38L114 54" fill="none" stroke="#84ae7b" stroke-width="3"/>`
      : `<path d="M28 66L30 26L56 43Q76 36 99 43L128 26L125 67Z" fill="${trim}"/>
         <path d="M36 40L55 52L38 53ZM119 40L103 51L118 53Z" fill="${cloak}" stroke-width="2"/>`;
    return `<g id="owl-${id}" stroke="${dark}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
      <path d="M56 133L40 168L65 167L64 181L90 181L88 168L109 180L131 164L112 126Z" fill="${dark}"/>
      <path d="M49 159L41 162L30 177L60 176L69 164ZM94 166L94 178L120 180L117 170Z" fill="${metal}"/>
      <path d="M56 86Q30 99 25 139L7 165L43 155L34 169Q81 162 89 144L121 152L111 94Z" fill="${cloak}"/>
      <path d="M55 108L29 149L44 139L37 153L75 119" stroke="${trim}" stroke-width="3" fill="none"/>
      <path d="M51 111L55 145L81 163L113 144L111 100Z" fill="${dark}"/>
      <path d="M52 121L81 133L114 120L105 142L81 153L58 142Z" fill="${cloak}"/>
      <path d="M55 130L81 143L110 129M61 143L81 153L101 144" stroke="${trim}" stroke-width="3" fill="none"/>
      <path d="M34 106L58 89L109 91L133 104L121 118L100 111L80 126L59 112L36 121L22 118Z" fill="${metal}"/>
      <path d="M41 119L36 133L48 144L64 134L57 119Z" fill="${cloak}"/>
      <path d="M35 119L56 116L59 126L37 130Z" fill="${trim}"/>
      ${crest}${headgear}
      <path d="M19 54L50 58L81 45L108 57L139 49L127 81L134 88L113 96L112 104L81 116L48 103L48 96L26 92L32 83Z" fill="${cloak}"/>
      <path d="M24 58Q41 58 76 77L80 86Q93 61 134 54Q107 103 80 110Q48 103 24 58" fill="${trim}" stroke-width="2"/>
      <path d="M35 64Q66 68 80 84Q104 63 125 61L116 85L99 97L80 91L59 97L42 86Z" fill="${dark}"/>
      <path d="M47 73L70 81Q58 97 47 73M93 80L116 70Q107 95 93 80" fill="${eye}" stroke="none"/>
      <path d="M72 85L81 78L90 84L81 100Z" fill="#ffd46a" stroke-width="3"/>
      <path d="M53 51L81 41L105 51L93 62L81 76L72 62Z" fill="${metal}"/>
      <path d="M75 53L81 47L88 53L81 63Z" fill="${cloak}" stroke="none"/>
      <path d="M28 52L55 57M114 54L134 47" stroke="${trim}" stroke-width="3"/>
      ${gear[id]}
    </g>`;
  }
  const foes = `<g id="owl-scout" stroke="#1b151e" stroke-width="5" stroke-linejoin="round">
    <path d="M6 48L77 74L90 43L106 74L174 48L145 91L160 96L124 115L100 117L89 147L76 118L49 113L21 99L37 93Z" fill="url(#red)"/>
    <path d="M23 60L71 88L54 97L30 88M160 61L108 89L124 96L144 89" fill="#ffb452"/>
    <circle cx="90" cy="96" r="28" fill="#431d2a"/>
    <path d="M70 97Q92 69 111 97Q90 119 70 97" fill="#ffeda4"/><path d="M90 83L94 97L90 111L86 97Z"/>
  </g>
  <g id="owl-hammer" stroke="#171725" stroke-width="5" stroke-linejoin="round">
    <path d="M51 142L97 42L114 50L68 151Z" fill="url(#brass)"/>
    <path d="M57 18L83 21L132 44L162 51L144 105L118 96L65 72L36 60Z" fill="url(#red)"/>
    <path d="M56 18L78 25L56 72L33 65ZM141 48L164 55L144 107L120 98Z" fill="url(#brass)"/>
    <path d="M91 41L111 56L91 79L80 58Z" fill="#fff4b4"/>
    <path d="M13 103L35 115M23 82L47 100M111 153L92 120" stroke="#fa9552"/>
  </g>
  <g id="owl-furnace" stroke="#20151f" stroke-width="5" stroke-linejoin="round">
    <path d="M8 135L22 111L19 64L40 74L53 24L72 51L90 19L110 50L133 25L143 74L164 65L160 113L172 136Z" fill="url(#red)"/>
    <path d="M34 130Q39 53 89 61Q143 53 146 130Z" fill="#501924"/>
    <path d="M58 129Q39 103 73 79Q68 102 81 105Q75 74 105 63Q99 87 120 99Q137 111 116 129Z" fill="#ffbf52"/>
    <path d="M33 88L43 137M66 74L69 136M114 74L110 136M148 87L137 139" stroke-width="9"/>
    <path d="M81 129L92 91L101 129Z" fill="#fff5c9" stroke="none"/>
  </g>`;
  const library = `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
    <linearGradient id="brass" x2="0.35" y2="1">
      <stop stop-color="#fff5bd"/><stop offset=".46" stop-color="#eeb953"/><stop offset=".62" stop-color="#ab522b"/><stop offset="1" stop-color="#ffd88b"/>
    </linearGradient>
    <linearGradient id="red" x2="0.4" y2="1">
      <stop stop-color="#ffa15d"/><stop offset=".5" stop-color="#ba3840"/><stop offset="1" stop-color="#542338"/>
    </linearGradient>
    ${owl('ash','#356387','#ffcf7e','#c7fff6')}
    ${owl('broken','#356387','#ffcf7e','#c7fff6')}
    ${owl('soot','#294961','#73d8cb','#c7fff6')}
    ${owl('moss','#256153','#c3e3a9','#f7fc93')}
    ${owl('flint','#813249','#f79b5e','#ffde75')}
    ${foes}
  </defs></svg>`;
  function figure(id) {
    return `<svg class="art" viewBox="0 0 180 192" aria-hidden="true"><use href="#owl-${id}"/></svg>`;
  }
  return {library, figure};
})();
