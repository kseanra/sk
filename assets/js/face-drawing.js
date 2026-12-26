// Draws a simple face from a set of choices, as an SVG string.
// Used by the character builder (/ai-video/). The drawings on the face shapes
// page were made with the same code and saved into that page.
(function(root){
  var INK = '#0b1b3d';
  var PLAIN = {skin:'#ffffff', hair:'#0b1b3d', iris:'#0071e3', lip:'#7fb8f2'};

  var SKIN = {verylight:'#f9e2d2', light:'#f0cbb0', medium:'#d9a47c', tan:'#bd8157', brown:'#8d5a3a', deep:'#573524'};
  var IRIS = {brown:'#6b3f1d', hazel:'#8f7434', green:'#4b8251', blue:'#3f7fc0', grey:'#7e8b96'};
  var HAIR = {black:'#1b1a1e', darkbrown:'#40281c', lightbrown:'#8a5f3d', blonde:'#dcb566', copper:'#b9562a', auburn:'#7a2e20', grey:'#94969c', white:'#e9e9ec', blue:'#2f6fd0', pink:'#e58db0'};

  // Half-widths at the forehead, cheekbones, jaw and chin, then the heights of the jaw and the chin.
  var FACE = {
    oval:   {f:43, c:49, j:38, n:21, jy:156, y:194},
    round:  {f:48, c:57, j:49, n:29, jy:151, y:182},
    square: {f:51, c:53, j:51, n:37, jy:160, y:186},
    heart:  {f:55, c:53, j:35, n:15, jy:156, y:195},
    long:   {f:41, c:43, j:38, n:23, jy:168, y:210},
    diamond:{f:40, c:57, j:36, n:15, jy:156, y:196}
  };

  var EYE = {
    almond:  {up:7,  low:5, tilt:-1},
    round:   {up:10, low:8, tilt:0},
    hooded:  {up:5,  low:5, tilt:0,  hood:true},
    upturned:{up:7,  low:5, tilt:-6},
    downturned:{up:7, low:5, tilt:5},
    deepset: {up:6,  low:5, tilt:0,  deep:true}
  };
  var BROW = {soft:[6, 4], high:[12, 3.6], straight:[1, 4], thick:[6, 7.5], thin:[7, 2]};
  var LIPS = {medium:[19, 6, 7, 2.5], full:[20, 9.5, 11, 3], thin:[19, 3, 3.5, 1.2], wide:[28, 5.5, 7, 2], bow:[18, 9, 7.5, 6]};

  function r(n){ return Math.round(n * 10) / 10; }

  // A smooth curve through a list of points.
  function curve(p, closed){
    var n = p.length;
    var at = function(i){ return closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]; };
    var d = 'M' + r(p[0][0]) + ' ' + r(p[0][1]);
    for (var i = 0; i < (closed ? n : n - 1); i++){
      var a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2);
      d += 'C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(r).join(' ');
    }
    return d + (closed ? 'Z' : '');
  }
  function path(d, fill, stroke, width, more){
    return '<path d="' + d + '" fill="' + (fill || 'none') + '"' +
      (stroke ? ' stroke="' + stroke + '" stroke-width="' + (width || 2) + '" stroke-linecap="round" stroke-linejoin="round"' : '') + (more || '') + '/>';
  }
  function circle(x, y, rad, fill, more){
    return '<circle cx="' + r(x) + '" cy="' + r(y) + '" r="' + rad + '" fill="' + fill + '"' + (more || '') + '/>';
  }

  function faceOutline(f){
    var right = [[f.f * 0.62, 46], [f.f, 76], [f.c, 114], [f.j, f.jy], [f.n, f.y - (f.y - f.jy) * 0.26]];
    var pts = [[100, 35]];
    right.forEach(function(p){ pts.push([100 + p[0], p[1]]); });
    pts.push([100, f.y]);
    right.slice().reverse().forEach(function(p){ pts.push([100 - p[0], p[1]]); });
    return curve(pts, true);
  }

  // Moves points in and out along a line of hair to show its texture.
  function texture(points, kind){
    if (kind === 'straight') return curve(points, true);
    var step = {wavy:15, curly:13, coily:9}[kind], size = {wavy:2.6, curly:4.5, coily:2.8}[kind];
    var out = [], run = 0;
    for (var i = 0; i < points.length; i++){
      var a = points[i], b = points[(i + 1) % points.length];
      var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      for (var t = 0; t < len; t += 1.6){
        var s = (run + t) / step * Math.PI;
        var push = kind === 'wavy' ? Math.sin(s) * size : Math.abs(Math.sin(s)) * size * 1.6 - size * 0.4;
        out.push([a[0] + dx * t / len + dy / len * push, a[1] + dy * t / len - dx / len * push]);
      }
      run += len;
    }
    return 'M' + out.map(function(p){ return r(p[0]) + ' ' + r(p[1]); }).join('L') + 'Z';
  }

  // The outside of the hair: down the left, over the head, down the right.
  function hairShape(f, bottom, extra){
    var w = Math.max(f.c, f.f) + 7 + extra, pts = [], a;
    var top = 26 - extra;
    var side = 96;
    for (a = 180; a >= 0; a -= 9){
      pts.push([100 + w * Math.cos(a * Math.PI / 180), side - (side - top) * Math.sin(a * Math.PI / 180)]);
    }
    var flare = bottom > 200 ? 6 : 1;
    pts.push([100 + w + flare * 0.5, (side + bottom) / 2], [100 + w + flare, bottom - 8], [100 + w - 8, bottom]);
    pts.push([100 - w + 8, bottom], [100 - w - flare, bottom - 8], [100 - w - flare * 0.5, (side + bottom) / 2]);
    return pts;
  }

  // The hair that sits on the forehead. Its lower edge is the hairline.
  function hairFront(f, style, extra, tied){
    var w = Math.max(f.c, f.f) + 5 + extra * 0.7, top = 26 - extra, pts = [], a;
    for (a = 180; a >= 0; a -= 10){
      pts.push([100 + w * Math.cos(a * Math.PI / 180), 98 - (98 - top) * Math.sin(a * Math.PI / 180)]);
    }
    var in1 = f.f - 1;
    var line;
    if (style === 'fringe') line = [[in1 + 1, 92], [in1 - 3, 86], [22, 89], [0, 88], [-22, 89], [-in1 + 3, 86], [-in1 - 1, 92]];
    else if (style === 'side') line = [[in1 + 2, 96], [in1 - 3, 80], [18, 68], [-20, 49], [-30, 60], [-in1 + 3, 78], [-in1 - 2, 96]];
    else if (style === 'back' || tied) line = [[in1 + 2, 92], [in1 - 4, 70], [28, 54], [0, 50], [-28, 54], [-in1 + 4, 70], [-in1 - 2, 92]];
    else line = [[in1 + 2, 98], [in1 - 3, 80], [24, 62], [0, 47], [-24, 62], [-in1 + 3, 80], [-in1 - 2, 98]];
    line.forEach(function(p){ pts.push([100 + p[0], p[1]]); });
    return pts;
  }

  function eye(side, o, col){
    var e = EYE[o.eyes] || EYE.almond;
    var x = 100 + side * 23, y = e.deep ? 116 : 115, w = o.eyes === 'round' ? 12 : 13.5;
    var inn = [x - side * w, y + 1], out = [x + side * w, y + e.tilt];
    var lid = 'Q' + r(x + side) + ' ' + r(y - e.up * 1.9) + ' ' + r(out[0]) + ' ' + r(out[1]);
    var shape = 'M' + r(inn[0]) + ' ' + r(inn[1]) + lid + 'Q' + r(x + side) + ' ' + r(y + e.low * 1.9) + ' ' + r(inn[0]) + ' ' + r(inn[1]) + 'Z';
    var id = 'eye' + (++root.faceDrawingCount);
    var s = '';
    if (e.deep) s += path('M' + (x - side * 16) + ' ' + (y - 2) + 'Q' + x + ' ' + (y - 22) + ' ' + (x + side * 16) + ' ' + (y - 4) + 'Q' + x + ' ' + (y - 9) + ' ' + (x - side * 16) + ' ' + (y - 2) + 'Z', INK, null, 0, ' opacity="0.28"');
    s += '<clipPath id="' + id + '"><path d="' + shape + '"/></clipPath>' + path(shape, '#ffffff');
    s += '<g clip-path="url(#' + id + ')">' + circle(x, y - 0.5, 6.6, col.iris) + circle(x, y - 0.5, 3, '#10131a') + circle(x + 2, y - 3, 1.3, '#ffffff') + '</g>';
    s += path(shape, null, INK, 1.1);
    s += path('M' + r(inn[0]) + ' ' + r(inn[1]) + lid, null, INK, e.hood ? 2 : 2.8);
    if (e.hood) s += path('M' + (x - side * 14) + ' ' + (y - 4) + 'Q' + (x + side * 3) + ' ' + (y - 18) + ' ' + (x + side * 17) + ' ' + (y + 1) + 'Q' + (x + side * 3) + ' ' + (y - 8) + ' ' + (x - side * 14) + ' ' + (y - 4) + 'Z', col.skin, INK, 1.6);
    else if (!e.deep) s += path('M' + (x - side * 11) + ' ' + (y - e.up - 2) + 'Q' + x + ' ' + (y - e.up * 1.6 - 5) + ' ' + (x + side * 12) + ' ' + r(y - e.up - 1 + e.tilt * 0.7), null, INK, 1.1, ' opacity="0.55"');
    return s;
  }

  function brow(side, o, col){
    var b = BROW[o.brows] || BROW.soft, x = 100 + side * 24, y = o.eyes === 'deepset' ? 100 : 96;
    return path('M' + (x - side * 14) + ' ' + (y + 1) + 'Q' + (x + side * 5) + ' ' + (y - b[0] * 1.5) + ' ' + (x + side * 17) + ' ' + (y + (b[0] > 2 ? 3 : 0)), null, col.brow, b[1]);
  }

  function nose(o){
    var k = {straight:[8, 6], button:[8.5, 5], aquiline:[8, 5.5], broad:[14, 9], narrow:[5.5, 3.2]}[o.nose] || [8, 6];
    var w = k[0], b = k[1], y = o.nose === 'button' ? 143 : 147, s = '';
    var top = o.nose === 'button' ? 128 : 112;
    if (o.nose === 'aquiline') s += path('M' + (100 - b) + ' ' + top + 'C' + (100 - b - 5) + ' 122 ' + (100 - b + 2) + ' 132 ' + (100 - b) + ' 139', null, INK, 1.8);
    else s += path('M' + (100 - b) + ' ' + top + 'Q' + (100 - b + 1.5) + ' ' + (top + 14) + ' ' + (100 - b) + ' ' + (y - 9), null, INK, 1.6, ' opacity="0.7"');
    s += path('M' + (100 - w) + ' ' + (y - 4) + 'Q' + (100 - w - 1) + ' ' + (y + 2) + ' ' + (100 - w * 0.45) + ' ' + y +
      'Q100 ' + (y + (o.nose === 'aquiline' ? 8 : 4)) + ' ' + (100 + w * 0.45) + ' ' + y + 'Q' + (100 + w + 1) + ' ' + (y + 2) + ' ' + (100 + w) + ' ' + (y - 4), null, INK, 2);
    return s;
  }

  function mouth(o, col){
    var m = LIPS[o.lips] || LIPS.medium, w = m[0], u = m[1], l = m[2], dip = m[3], y = 166;
    if (o.face === 'long') y = 171;
    var s = path('M' + (100 - w) + ' ' + y + 'Q' + (100 - w * 0.5) + ' ' + (y - u) + ' ' + (100 - w * 0.25) + ' ' + (y - u) + 'Q100 ' + (y - u + dip * 2 - 1) + ' ' + (100 + w * 0.25) + ' ' + (y - u) + 'Q' + (100 + w * 0.5) + ' ' + (y - u) + ' ' + (100 + w) + ' ' + y +
      'Q100 ' + (y + l * 2) + ' ' + (100 - w) + ' ' + y + 'Z', col.lip, INK, 1.2);
    return s + path('M' + (100 - w) + ' ' + y + 'Q' + (100 - w * 0.4) + ' ' + (y + 1.5) + ' 100 ' + (y + 1) + 'Q' + (100 + w * 0.4) + ' ' + (y + 1.5) + ' ' + (100 + w) + ' ' + y, null, INK, 1.8);
  }

  function beard(o, f, col){
    if (!o.beard || o.beard === 'none') return '';
    var moustache = path('M100 154Q90 151 80 162Q90 162 100 158.5Q110 162 120 162Q110 151 100 154Z', col.hair);
    if (o.beard === 'moustache') return moustache;
    var low = f.y + {stubble:0, short:3, full:20}[o.beard];
    var pts = [[100 + f.c - 1, 124], [100 + f.j + 1, f.jy], [100 + f.n + 3, low - (f.y - f.jy) * 0.26], [100, low], [100 - f.n - 3, low - (f.y - f.jy) * 0.26], [100 - f.j - 1, f.jy], [100 - f.c + 1, 124], [100 - f.j + 9, 148], [73, 157], [100, 153], [127, 157], [100 + f.j - 9, 148]];
    return path(curve(pts, true), col.hair, null, 0, o.beard === 'stubble' ? ' opacity="0.3"' : '') + (o.beard === 'stubble' ? '' : moustache);
  }

  function detail(o, f, col){
    var s = '';
    if (o.detail === 'freckles'){
      [[70, 134], [76, 138], [65, 139], [82, 133], [72, 143], [118, 133], [124, 138], [130, 134], [135, 139], [128, 143], [95, 131], [105, 133]].forEach(function(p){ s += circle(p[0], p[1], 1.4, '#7a4326', ' opacity="0.75"'); });
    }
    if (o.detail === 'scar') s += path('M128 84L120 105', null, col.skin, 4) + path('M128 84L120 105', null, '#a8443a', 1.6);
    if (o.detail === 'mole') s += circle(119, 156, 2, '#3a2018');
    if (o.detail === 'glasses') s += '<g fill="#ffffff" fill-opacity="0.18" stroke="#1d1d1f" stroke-width="2.6"><circle cx="77" cy="115" r="18.5"/><circle cx="123" cy="115" r="18.5"/><path d="M95.5 113Q100 109 104.5 113M58.5 113L' + r(100 - f.c) + ' 109M141.5 113L' + r(100 + f.c) + ' 109" fill="none"/></g>';
    return s;
  }

  function lerpColour(hex, amount){
    return '#' + [1, 3, 5].map(function(i){
      var v = parseInt(hex.slice(i, i + 2), 16);
      v = Math.round(amount < 0 ? v * (1 + amount) : v + (255 - v) * amount);
      return ('0' + v.toString(16)).slice(-2);
    }).join('');
  }

  // choices: ids from the builder. plain: true uses the site's blues, not real skin and hair colours.
  function draw(o, settings){
    settings = settings || {};
    var f = FACE[o.face] || FACE.oval;
    var col = settings.plain ? {skin:PLAIN.skin, hair:PLAIN.hair, iris:PLAIN.iris, lip:PLAIN.lip} : {
      skin: SKIN[o.skin] || SKIN.medium,
      hair: HAIR[o.haircolour] || HAIR.darkbrown,
      iris: IRIS[o.eyecolour] || IRIS.brown
    };
    if (!settings.plain) col.lip = {verylight:'#d98a86', light:'#cd7d74', medium:'#b8645a', tan:'#a15145', brown:'#7c3a34', deep:'#6d332f'}[o.skin] || '#b8645a';
    // Bald, white and very fair hair still need brows that can be seen.
    col.brow = lerpColour(col.hair, o.haircolour === 'white' || o.haircolour === 'blonde' ? -0.3 : -0.1);
    if (o.length === 'bald' && !settings.plain) col.brow = '#40281c';
    var shade = settings.plain ? '#dcebfb' : lerpColour(col.skin, -0.14);
    var strand = lerpColour(col.hair, o.haircolour === 'white' ? -0.2 : 0.22);

    var len = o.length || 'short', style = o.hairstyle || 'loose', tex = o.texture || 'straight';
    var hasHair = len !== 'bald' && len !== 'shaved' && !settings.noHair;
    var tied = style === 'ponytail' || style === 'bun' || style === 'braids';
    var extra = {straight:0, wavy:2, curly:7, coily:10}[tex];
    var bottom = {short:112, chin:178, shoulder:216, long:256}[len] || 112;
    if (style === 'back' && len === 'short') extra = Math.max(0, extra - 2);

    var s = '';
    if (hasHair){
      if (style === 'bun') s += path(texture(ring(100, 18 - extra * 0.6, 21), tex), col.hair, INK, 1);
      if (style === 'ponytail') s += path(texture([[140, 60], [162, 78], [170, 120], [166, bottom - 14], [156, bottom], [148, bottom - 22], [150, 130], [138, 92]].reverse(), tex), col.hair, INK, 1);
      s += path(texture(hairShape(f, tied ? 122 : bottom, extra * (tied ? 0.3 : 1)), tied ? 'straight' : tex), lerpColour(col.hair, -0.18));
    }
    // Neck and shoulders
    if (!settings.faceOnly){
      s += path('M80 168L80 212Q80 220 100 222Q120 220 120 212L120 168Z', shade);
      s += path('M18 262Q22 226 62 218L80 211Q100 230 120 211L138 218Q178 226 182 262Z', settings.shirt || '#0060c2');
      s += path('M80 206L80 211Q100 230 120 211L120 206Z', shade);
    }
    // Ears
    s += '<ellipse cx="' + (100 - f.c - 1) + '" cy="122" rx="7" ry="13" fill="' + shade + '" stroke="' + INK + '" stroke-width="1.2"/><ellipse cx="' + (100 + f.c + 1) + '" cy="122" rx="7" ry="13" fill="' + shade + '" stroke="' + INK + '" stroke-width="1.2"/>';
    s += path(faceOutline(f), col.skin, INK, settings.faceOnly ? 3 : 1.6);
    if (settings.outlineOnly) return s;
    if (len === 'shaved' && !settings.noHair) s += path(curve(hairFront(f, 'back', -11, true), true), col.hair, null, 0, ' opacity="0.5"');
    s += beard(o, f, col);
    s += eye(-1, o, col) + eye(1, o, col) + brow(-1, o, col) + brow(1, o, col) + nose(o) + mouth(o, col);
    if (hasHair){
      s += path(texture(hairFront(f, style, extra * (tied ? 0.3 : 1), tied), tied ? 'straight' : tex), col.hair);
      if (style === 'braids'){
        [-1, 1].forEach(function(side){
          var x = 100 + side * (f.c + 5), end = Math.max(bottom, 200) - 6;
          for (var y = 122; y < end; y += 13) s += '<ellipse cx="' + r(x + side * 2) + '" cy="' + y + '" rx="9" ry="8.5" fill="' + col.hair + '" stroke="' + strand + '" stroke-width="1.4"/>';
          s += '<rect x="' + r(x + side * 2 - 5) + '" y="' + (end - 1) + '" width="10" height="4" rx="2" fill="#0071e3"/>';
        });
      }
      if (tex === 'straight' || tied){
        var lines = style === 'fringe' ? ['M84 36L82 80', 'M100 33L100 80', 'M116 36L118 80'] : style === 'side' ? ['M74 48Q96 40 138 70', 'M76 42Q104 32 144 60'] : ['M94 46Q72 48 58 74', 'M106 46Q128 48 142 74'];
        if (style === 'back' || tied) lines = ['M100 48L100 32', 'M80 52Q82 40 88 33', 'M120 52Q118 40 112 33'];
        lines.forEach(function(d){ s += path(d, null, strand, 1.4, ' opacity="0.7"'); });
      }
      if (o.detail === 'streak') s += path(style === 'fringe' ? 'M84 32Q80 60 82 87' : 'M92 36Q66 44 56 84', null, o.haircolour === 'white' || o.haircolour === 'grey' ? '#5b5d63' : '#f1f1f4', 6);
    }
    return s + detail(o, f, col);
  }

  function ring(x, y, rad){
    var pts = [];
    for (var a = 180; a > -180; a -= 20) pts.push([x + rad * Math.cos(a * Math.PI / 180), y - rad * Math.sin(a * Math.PI / 180)]);
    return pts;
  }

  // Side views, because the bridge of a nose is easiest to see from the side.
  var PROFILE = {
    straight:'M30 12Q26 26 28 34L12 68Q12 75 22 76L28 77Q27 84 30 90',
    button:'M30 12Q27 26 29 38Q28 52 19 60Q11 62 14 69Q18 75 28 74Q27 82 30 90',
    aquiline:'M30 12Q26 24 27 30Q13 40 13 58Q11 70 13 75Q20 78 28 77Q27 84 30 90',
    broad:'M30 12Q26 26 29 36Q24 54 13 63Q8 72 19 77L30 78Q28 84 30 90',
    narrow:'M30 12Q26 24 27 32L9 69Q10 74 20 74L28 76Q27 84 30 90'
  };

  function svg(viewBox, body){
    return '<svg viewBox="' + viewBox + '" aria-hidden="true" focusable="false">' + body + '</svg>';
  }

  // The small drawing on each option button.
  function tile(group, id){
    var o = {face:'oval', eyes:'almond', brows:'soft', nose:'straight', lips:'medium', length:'short', texture:'straight', hairstyle:'loose'};
    var plain = {plain:true, shirt:'#8fc1f5'};
    o[group] = id;
    if (group === 'face') return svg('30 20 140 200', draw(o, {plain:true, faceOnly:true, noHair:true}));
    if (group === 'eyes' || group === 'brows') return svg('56 78 88 54', eye(-1, o, PLAIN) + eye(1, o, PLAIN) + brow(-1, o, {brow:INK}) + brow(1, o, {brow:INK}));
    if (group === 'nose') return svg('0 4 96 88', path(PROFILE[id], null, INK, 2.6) + '<g transform="translate(-34 -62)">' + nose(o).replace(/opacity="0.7"/g, '') + '</g>');
    if (group === 'lips') return svg('66 146 68 42', mouth(o, PLAIN));
    if (group === 'texture'){ o.length = 'chin'; }
    if (group === 'hairstyle' && ['ponytail', 'braids', 'bun'].indexOf(id) !== -1){ o.length = 'long'; }
    if (group === 'hairstyle' && id === 'side'){ o.length = 'chin'; }
    if (group === 'hairstyle' && id === 'loose'){ o.length = 'chin'; }
    return svg('12 -8 176 270', draw(o, plain));
  }

  root.faceDrawingCount = 0;
  root.FaceDrawing = {
    draw: function(o, settings){ return svg('0 -8 200 270', draw(o, settings)); },
    inner: draw,
    tile: tile,
    FACE: FACE,
    colours: {skin:SKIN, eyecolour:IRIS, haircolour:HAIR}
  };
})(typeof window === 'undefined' ? globalThis : window);
