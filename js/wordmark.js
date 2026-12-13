/* ==========================================================================
   js/wordmark.js — Wordmark vectoriel BRUTALISTE sur-mesure (1 LIGNE)
   "VICTOR VALROFF CHHUN"
   Angles vifs, espacement serré, densité architecturale maximale.
   ========================================================================== */
(function () {
  const VIEW_W = 1412;
  const VIEW_H = 172;

  function rrect(x, y, w, h, tl, tr, br, bl) {
    return (
      `M${x + tl},${y}` +
      `H${x + w - tr}` +
      (tr ? `A${tr},${tr} 0 0 1 ${x + w},${y + tr}` : '') +
      `V${y + h - br}` +
      (br ? `A${br},${br} 0 0 1 ${x + w - br},${y + h}` : '') +
      `H${x + bl}` +
      (bl ? `A${bl},${bl} 0 0 1 ${x},${y + h - bl}` : '') +
      `V${y + tl}` +
      (tl ? `A${tl},${tl} 0 0 1 ${x + tl},${y}` : '') +
      'Z'
    );
  }

  // Glyphes brutalistes (coins nets r=2, courbes tendues r=14, découpes chirurgicales)
  const GLYPHS = {
    V: {
      w: 200,
      path:
        'M2,0 H68 L100,158 L132,0 H198 L200,2 V64 L150,240 H50 L0,64 V2 Z'
    },
    I: {
      w: 108,
      path: rrect(0, 0, 108, 240, 2, 2, 2, 2)
    },
    C: {
      w: 200,
      path:
        'M16,0 H198 L200,2 V76 H74 V164 H200 V238 L198,240 H16 A16,16 0 0 1 0,224 V16 A16,16 0 0 1 16,0 Z'
    },
    T: {
      w: 200,
      path:
        'M2,0 H198 L200,2 V80 H142 V238 L140,240 H60 L58,238 V80 H0 V2 Z'
    },
    O: {
      w: 200,
      path:
        rrect(0, 0, 200, 240, 16, 16, 16, 16) + ' ' + rrect(74, 62, 52, 116, 0, 0, 0, 0)
    },
    R: {
      w: 200,
      path:
        'M2,0 H182 A18,18 0 0 1 200,18 V120 H146 V148 H200 V238 L198,240 H124 V148 H74 V240 H2 L0,238 V2 Z ' +
        rrect(74, 48, 52, 50, 0, 0, 0, 0)
    },
    A: {
      w: 200,
      path:
        'M18,0 H182 A18,18 0 0 1 200,18 V238 L198,240 H136 L126,170 H74 L64,240 H2 L0,238 V18 A18,18 0 0 1 18,0 Z ' +
        rrect(76, 62, 48, 56, 0, 0, 0, 0)
    },
    L: {
      w: 200,
      path:
        'M2,0 H76 V164 H198 L200,166 V238 L198,240 H2 L0,238 V2 Z'
    },
    F: {
      w: 200,
      path:
        'M2,0 H198 L200,2 V64 H76 V104 H186 V158 H76 V238 L74,240 H2 L0,238 V2 Z'
    },
    H: {
      w: 200,
      path:
        'M2,0 H74 V92 H126 V0 H198 L200,2 V238 L198,240 H126 V148 H74 V240 H2 L0,238 V2 Z'
    },
    U: {
      w: 200,
      path:
        'M2,0 H72 V164 H128 V0 H198 L200,2 V224 A16,16 0 0 1 184,240 H16 A16,16 0 0 1 0,224 V2 Z'
    },
    N: {
      w: 200,
      path:
        'M2,0 H68 L132,128 V0 H198 L200,2 V238 L198,240 H132 L68,112 V240 H2 L0,238 V2 Z'
    }
  };

  // Placement resserré sur 1 ligne : VICTOR VALROFF CHHUN
  function getLayoutItems() {
    const words = [
      ['V', 'I', 'C', 'T', 'O', 'R'],
      ['V', 'A', 'L', 'R', 'O', 'F', 'F'],
      ['C', 'H', 'H', 'U', 'N']
    ];
    const sy = VIEW_H / 240;
    const letterGap = 4.5;
    const wordGap = 24;
    const items = [];
    let x = 0;

    words.forEach((word, wIdx) => {
      word.forEach((ch, cIdx) => {
        const g = GLYPHS[ch];
        const w = ch === 'I' ? 40 : (ch === 'L' || ch === 'F') ? 70 : 74;
        const sx = w / g.w;
        items.push({ ch, x, y: 0, sx, sy });
        x += w + (cIdx < word.length - 1 ? letterGap : 0);
      });
      if (wIdx < words.length - 1) x += wordGap;
    });

    return { items, totalW: x };
  }

  const { items: LAYOUT, totalW: ACTUAL_W } = getLayoutItems();

  function buildFinalPathsSvg() {
    return LAYOUT.map((it) => {
      const g = GLYPHS[it.ch];
      return `<path d="${g.path}" fill-rule="evenodd" transform="translate(${it.x.toFixed(2)},${it.y}) scale(${it.sx.toFixed(4)},${it.sy.toFixed(4)})"/>`;
    }).join('');
  }

  function createDataUri(color) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ACTUAL_W.toFixed(1)} ${VIEW_H}" width="${Math.round(ACTUAL_W)}" height="${VIEW_H}"><g fill="${color || '#2F00FF'}">${buildFinalPathsSvg()}</g></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  // Boîte calibrée (un peu plus contenue pour bien respirer dans le Hero)
  function getHeroBox(wrap) {
    const rect = wrap.getBoundingClientRect();
    const cw = Math.max(300, Math.round(rect.width));
    const ch = Math.max(160, Math.round(rect.height));
    const padX = cw * 0.14;
    const padY = ch * 0.24;
    const scale = Math.min((cw - padX * 2) / ACTUAL_W, (ch - padY * 2) / VIEW_H);
    const width = ACTUAL_W * scale;
    const height = VIEW_H * scale;
    const offsetX = (cw - width) / 2;
    const offsetY = (ch - height) / 2;
    return {
      cw,
      ch,
      offsetX,
      offsetY,
      left: rect.left + offsetX,
      top: rect.top + offsetY,
      width,
      height
    };
  }

  window.VVCWordmark = {
    VIEW_W: ACTUAL_W,
    VIEW_H,
    createDataUri,
    getHeroBox
  };
})();
