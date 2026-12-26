// Draws a face from a set of choices, as an SVG string.
// Used by the character builder (/ai-video/). The homepage and the
// face shapes page use it through data-draw.
(function(root){
  var INK = '#0b1b3d';

  var SKIN = {verylight:'#f9e2d2', light:'#f0cbb0', medium:'#d9a47c', tan:'#bd8157', brown:'#8d5a3a', deep:'#573524'};
  var LIP = {verylight:'#d98a86', light:'#cd7d74', medium:'#b8645a', tan:'#a15145', brown:'#85423a', deep:'#74393a'};
  var IRIS = {brown:'#6b3f1d', hazel:'#8f7434', green:'#4b8251', blue:'#3f7fc0', grey:'#7e8b96'};
  var HAIR = {black:'#1b1a1e', darkbrown:'#40281c', lightbrown:'#8a5f3d', blonde:'#dcb566', copper:'#b9562a', auburn:'#7a2e20', grey:'#94969c', white:'#e9e9ec', blue:'#2f6fd0', pink:'#e58db0'};

  // Half-widths at the forehead, cheekbones, jaw and chin, then the heights of the jaw and the chin.
  var FACE = {
    oval:   {f:44, c:49, j:39, n:21, jy:156, y:193},
    melon:  {f:46, c:48, j:33, n:12, jy:157, y:198},
    round:  {f:48, c:57, j:49, n:29, jy:151, y:182},
    square: {f:51, c:53, j:51, n:37, jy:160, y:186},
    heart:  {f:56, c:53, j:35, n:15, jy:156, y:194},
    long:   {f:41, c:43, j:38, n:23, jy:168, y:210},
    diamond:{f:41, c:57, j:36, n:15, jy:156, y:196},
    chiselled:{f:46, c:52, j:42, n:25, jy:161, y:195, lean:true},
    pear:   {f:40, c:49, j:53, n:32, jy:157, y:188}
  };

  // Eye shapes, for an eye about 100 wide with its inner corner on the left.
  // inn and out are the corners. up and low are the curve points of each lid, inner end first.
  // fold is the gap between the lashes and the eyelid crease.
  var EYE = {
    peach:      {inn:[-52, 8],  up:[-34, -24, 16, -36], out:[56, -8],  low:[-22, 21, 30, 13], fold:9, puffy:true},
    phoenix:    {inn:[-54, 11], up:[-30, -13, 14, -27], out:[60, -18], low:[-22, 18, 30, 10], fold:4},
    softphoenix:{inn:[-53, 6],  up:[-30, -18, 18, -28], out:[57, -7],  low:[-22, 17, 30, 13], fold:4},
    apricot:    {inn:[-48, 5],  up:[-32, -34, 24, -40], out:[48, 2],   low:[-24, 27, 28, 27], fold:7},
    willow:     {inn:[-54, 3],  up:[-26, -21, 24, -22], out:[55, 0],   low:[-26, 15, 28, 15], fold:5},
    fox:        {inn:[-57, 13], up:[-34, -10, 14, -26],  out:[60, -13], low:[-28, 16, 28, 12],  fold:5},
    almond:     {inn:[-51, 4],  up:[-28, -27, 22, -31], out:[52, -2],  low:[-24, 20, 28, 20], fold:7},
    single:     {inn:[-51, 5],  up:[-28, -16, 20, -26], out:[53, -3],  low:[-24, 18, 28, 16], fold:0},
    doe:        {inn:[-49, 5],  up:[-34, -36, 22, -43], out:[50, 1],   low:[-24, 28, 28, 28], fold:8, lash:1.45},
    heavy:      {inn:[-51, 5],  up:[-26, -15, 24, -18], out:[52, 1],   low:[-24, 22, 28, 21], fold:15},
    cat:        {inn:[-51, 9],  up:[-32, -20, 14, -38], out:[58, -19], low:[-20, 23, 34, 9],  fold:7, lash:1.4},
    round:      {inn:[-45, 4],  up:[-34, -44, 30, -45], out:[45, 4],   low:[-26, 33, 28, 33], fold:6},
    hooded:     {inn:[-50, 4],  up:[-26, -20, 24, -23], out:[50, 3],   low:[-24, 20, 28, 20], hood:true},
    upturned:   {inn:[-50, 9],  up:[-32, -21, 14, -40], out:[53, -14], low:[-20, 24, 34, 13], fold:7},
    downturned: {inn:[-50, -3], up:[-26, -33, 26, -29], out:[52, 11],  low:[-26, 18, 24, 27], fold:7},
    deepset:    {inn:[-49, 4],  up:[-28, -24, 22, -28], out:[50, 0],   low:[-24, 19, 28, 19], fold:11, deep:true}
  };
  // Four curve points from the inner end to the tail, then the thickness and the strength of the colour.
  var BROW = {
    willow:  {p:[[10, 2], [20, -7], [33, -9], [44, 3]], w:4.6, a:0.9},
    sword:   {p:[[10, 4], [21, -2], [35, -12], [44, -5]], w:7, a:1},
    mountain:{p:[[10, 1], [21, -5], [33, -6], [46, 2]], w:3.4, a:0.6},
    straight:{p:[[10, 0], [20, -2], [32, -2], [42, 0]], w:6, a:0.9},
    crescent:{p:[[10, 4], [18, -13], [35, -14], [44, 4]], w:4, a:0.9},
    soft:    {p:[[10, 2], [20, -5], [31, -8], [43, 1]], w:6, a:0.85},
    high:    {p:[[10, 4], [22, -5], [33, -19], [43, 1]], w:5, a:0.9},
    thin:    {p:[[10, 2], [20, -6], [32, -9], [44, 2]], w:2.6, a:0.95},
    thick:   {p:[[9, 1], [20, -5], [31, -8], [44, 1]], w:9.5, a:0.95}
  };
  // w: half-width at the nostrils. b: half-width of the bridge. tip: size of the tip. y: base. drop: how far the tip hangs.
  var NOSE = {
    straight:{w:10,  b:4.5, tip:5,   y:147, drop:3},
    xuandan: {w:11,  b:4.5, tip:7.5, y:148, drop:4.5},
    greek:   {w:9.5, b:5,   tip:4.5, y:148, drop:3, top:95},
    aquiline:{w:10,  b:4.8, tip:4.8, y:148, drop:7.5, hump:true},
    roman:   {w:10.5, b:5.4, tip:5.4, y:148, drop:4, hump:true, top:100},
    snub:    {w:9.5, b:4,   tip:6.5, y:142, drop:-0.8, top:122},
    button:  {w:9,   b:3.8, tip:6,   y:143, drop:0.5, top:122},
    narrow:  {w:7.2, b:3,   tip:3.8, y:147, drop:3},
    broad:   {w:15,  b:7.5, tip:8.5, y:147, drop:3.5},
    soft:    {w:11.5, b:6.5, tip:6.5, y:146, drop:3, top:126, faint:true}
  };
  // Half-width, upper lip, lower lip, dip in the upper lip, how far the corners lift.
  var LIPS = {
    natural:{w:18, u:6,   l:8.5, d:2, up:0},
    petal:  {w:18, u:7.5, l:10.5, d:4.2, up:0.5, notch:true},
    smile:  {w:21, u:5.5, l:8.5, d:2, up:3.8},
    mshape: {w:18.5, u:8.5, l:7.5, d:5.5, up:0},
    cherry: {w:12.5, u:7, l:8.5, d:3, up:0.5},
    full:   {w:20.5, u:9.5, l:12.5, d:2.5, up:0},
    thin:   {w:19, u:3,   l:4.2, d:1, up:0},
    leaf:   {w:19, u:6.5, l:9,  d:0, up:0},
    pouty:  {w:18, u:6.5, l:13, d:2.2, up:0},
    down:   {w:19, u:6,   l:8,  d:2, up:-3},
    wide:   {w:26, u:6,   l:8.5, d:2, up:0.5}
  };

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

  function lerpColour(hex, amount){
    return '#' + [1, 3, 5].map(function(i){
      var v = parseInt(hex.slice(i, i + 2), 16);
      v = Math.round(amount < 0 ? v * (1 + amount) : v + (255 - v) * amount);
      return ('0' + v.toString(16)).slice(-2);
    }).join('');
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

  // The outside of the hair: over the head and down both sides.
  function hairShape(f, bottom, extra, wolf){
    var w = Math.max(f.c, f.f) + 7 + extra, pts = [], a;
    var top = 24 - extra, side = 96;
    for (a = 180; a >= 0; a -= 9){
      pts.push([100 + w * Math.cos(a * Math.PI / 180), side - (side - top) * Math.sin(a * Math.PI / 180)]);
    }
    if (wolf){
      // Layers that kick out at the cheek, then thin out below it
      var half = [[w + 5, 128], [w + 13, 150], [w - 1, 156], [w + 6, 180], [w - 6, 184], [w + 1, bottom], [w - 18, bottom - 10], [w - 22, bottom + 2]];
      half.forEach(function(p){ pts.push([100 + p[0], Math.min(p[1], bottom + 2)]); });
      half.slice().reverse().forEach(function(p){ pts.push([100 - p[0], Math.min(p[1], bottom + 2)]); });
      return pts;
    }
    var flare = bottom > 200 ? 6 : 1;
    pts.push([100 + w + flare * 0.5, (side + bottom) / 2], [100 + w + flare, bottom - 8], [100 + w - 8, bottom]);
    pts.push([100 - w + 8, bottom], [100 - w - flare, bottom - 8], [100 - w - flare * 0.5, (side + bottom) / 2]);
    return pts;
  }

  // The hair that sits on the forehead. Its lower edge is the hairline.
  function hairFront(f, style, extra, tied){
    var w = Math.max(f.c, f.f) + 5 + extra * 0.7, top = 24 - extra, pts = [], a;
    for (a = 180; a >= 0; a -= 10){
      pts.push([100 + w * Math.cos(a * Math.PI / 180), 98 - (98 - top) * Math.sin(a * Math.PI / 180)]);
    }
    var i = f.f - 1, c = f.c, line;
    if (style === 'fringe' || style === 'hime') line = [[i + 1, 92], [i - 3, 87], [22, 90], [0, 89], [-22, 90], [-i + 3, 87], [-i - 1, 92]];
    else if (style === 'wispy') line = [[i + 2, 98], [i - 4, 78], [30, 66], [0, 56], [-30, 66], [-i + 4, 78], [-i - 2, 98]];
    else if (style === 'curtain' || style === 'wolf') line = [[c + 4, 134], [c - 5, 122], [i - 8, 92], [22, 72], [2, 50], [-2, 50], [-22, 72], [-i + 8, 92], [-c + 5, 122], [-c - 4, 134]];
    else if (style === 'side') line = [[i + 2, 96], [i - 3, 80], [18, 68], [-20, 50], [-30, 60], [-i + 3, 78], [-i - 2, 96]];
    else if (style === 'back' || tied) line = [[i + 2, 92], [i - 4, 70], [28, 55], [0, 51], [-28, 55], [-i + 4, 70], [-i - 2, 92]];
    else line = [[i + 2, 98], [i - 3, 80], [24, 63], [0, 48], [-24, 63], [-i + 3, 80], [-i - 2, 98]];
    line.forEach(function(p){ pts.push([100 + p[0], p[1]]); });
    return pts;
  }

  // Hair filled with colour, light and strands. lines are strand paths.
  function hairFill(d, colour, lines, dark){
    var id = 'hair' + (++root.faceDrawingCount);
    var base = dark ? lerpColour(colour, -0.22) : colour;
    var s = '<defs><clipPath id="' + id + '"><path d="' + d + '"/></clipPath><linearGradient id="' + id + 'g" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + base + '"/><stop offset="0.28" stop-color="' + lerpColour(base, dark ? 0.04 : 0.2) + '"/><stop offset="0.6" stop-color="' + base + '"/><stop offset="1" stop-color="' + lerpColour(base, -0.2) + '"/></linearGradient></defs>';
    s += path(d, 'url(#' + id + 'g)');
    var light = '', deep = '';
    lines.forEach(function(l, n){ if (n % 2) light += l; else deep += l; });
    return s + '<g clip-path="url(#' + id + ')">' + path(deep, null, lerpColour(base, -0.45), 1, ' opacity="0.45"') + path(light, null, lerpColour(base, 0.4), 0.9, ' opacity="0.4"') + '</g>';
  }
  function topStrands(style, tied, w){
    var lines = [], n;
    var part = style === 'side' ? 74 : 100;
    if (style === 'back' || tied){
      for (n = -8; n <= 8; n++) lines.push('M' + r(100 + n * 6.4) + ' ' + r(52 + n * n * 0.75) + 'Q' + r(100 + n * 6.2) + ' 34 ' + r(100 + n * 3) + ' 20');
      return lines;
    }
    if (style === 'fringe' || style === 'hime'){
      for (n = -11; n <= 11; n++) lines.push('M' + r(100 + n * 1.6) + ' 22Q' + r(100 + n * 4.6) + ' 50 ' + r(100 + n * 5) + ' 98');
      return lines;
    }
    for (n = 0; n < 9; n++){
      [-1, 1].forEach(function(side){
        var reach = side < 0 ? part - 100 + w : 100 + w - part;
        lines.push('M' + part + ' ' + r(24 + n * 3.4) + 'Q' + r(part + side * reach * (0.55 + n * 0.02)) + ' ' + r(24 + n * 5.4) + ' ' + r(part + side * (reach + 2 - n * 2.2)) + ' 134');
      });
    }
    return lines;
  }
  function sideStrands(w, bottom, kind){
    var lines = [];
    [-1, 1].forEach(function(side){
      for (var n = 0; n < 10; n++){
        var x = 100 + side * (w + 9 - n * 5), d = 'M' + r(x) + ' 88';
        var bend = {straight:0.6, wavy:3.4, curly:0, coily:0}[kind];
        for (var y = 88; y < bottom; y += 18) d += 'q' + r(bend * (y / 18 % 2 < 1 ? 1 : -1)) + ' 9 0 18';
        if (bend) lines.push(d);
      }
    });
    return lines;
  }
  // Small loops, for curly and coily hair
  function loops(w, top, bottom, kind){
    var lines = [], size = kind === 'curly' ? 5 : 3, gap = kind === 'curly' ? 11 : 7.5, row = 0;
    for (var y = top; y < bottom; y += gap){
      for (var x = 100 - w - 8 + (row % 2) * gap / 2; x < 108 + w; x += gap) lines.push('M' + r(x) + ' ' + r(y) + 'a' + size + ' ' + size + ' 0 1 1 ' + r(size * 1.3) + ' ' + r(size * 0.8));
      row++;
    }
    return lines;
  }

  // A point on a lid. t runs from 0 at the inner corner to 1 at the outer one.
  function onLid(a, c, b, t){
    var u = 1 - t;
    return [0, 1].map(function(i){
      return u * u * u * a[i] + 3 * u * u * t * c[i] + 3 * u * t * t * c[i + 2] + t * t * t * b[i];
    });
  }
  function lift(c, by){ return [c[0], c[1] - by, c[2], c[3] - by]; }
  function cubic(c, b){ return 'C' + c.concat(b).map(r).join(' '); }

  // One eye, drawn 100 wide around 0,0 with the inner corner on the left.
  function eyeArt(e, col){
    var id = 'eye' + (++root.faceDrawingCount);
    var ink = col.ink || INK, shade = lerpColour(col.skin, -0.3);
    var back = [e.low[2], e.low[3], e.low[0], e.low[1]];
    var upper = 'M' + e.inn.map(r).join(' ') + cubic(e.up, e.out);
    var opening = upper + cubic(back, e.inn) + 'Z';
    var top = onLid(e.inn, e.up, e.out, 0.52), base = onLid(e.inn, e.low, e.out, 0.5);
    var tall = base[1] - top[1];
    // A little of the iris always sits under the upper lid, as it does in a relaxed eye.
    var rad = 18.5, cx = 1, cy = Math.max(top[1] + rad - 5, (top[1] + base[1]) / 2 - 1);
    if (tall > 44) cy = (top[1] + base[1]) / 2 - 2;
    var s = '<defs><clipPath id="' + id + '"><path d="' + opening + '"/></clipPath>' +
      '<radialGradient id="' + id + 'i"><stop offset="0.3" stop-color="' + lerpColour(col.iris, 0.18) + '"/><stop offset="0.75" stop-color="' + col.iris + '"/><stop offset="1" stop-color="' + lerpColour(col.iris, -0.55) + '"/></radialGradient>' +
      '<radialGradient id="' + id + 's"><stop offset="0" stop-color="' + shade + '" stop-opacity="' + (e.deep ? 0.95 : 0.5) + '"/><stop offset="1" stop-color="' + shade + '" stop-opacity="0"/></radialGradient></defs>';
    // Soft shadow in the socket
    s += '<ellipse cx="' + (e.deep ? -8 : 0) + '" cy="' + (e.deep ? -20 : -10) + '" rx="72" ry="' + (e.deep ? 34 : 32) + '" fill="url(#' + id + 's)"/>';
    // Soft fullness under the lower lashes
    if (e.puffy){
      s += path('M-34 23' + cubic([-14, 32, 20, 30], [40, 17]), null, lerpColour(col.skin, 0.3), 8, ' opacity="0.45"');
      s += path('M-30 30' + cubic([-12, 39, 20, 37], [42, 22]), null, shade, 1.6, ' opacity="0.55"');
    }
    // Eyelid crease
    if (e.fold){
      var wide = e.fold > 5;
      var from = wide ? [e.inn[0] + 5, e.inn[1] - 8] : [e.inn[0] + 18, e.inn[1] - 11];
      s += path('M' + from.map(r).join(' ') + cubic(lift(e.up, e.fold * 1.35), [e.out[0] + 3, e.out[1] - e.fold * 0.7]), null, lerpColour(col.skin, -0.55), e.deep ? 3 : 2.2, ' opacity="0.85"');
    }
    // The eyeball
    s += path(opening, '#f7f3ef');
    s += '<g clip-path="url(#' + id + ')">' + circle(e.inn[0] + 5, e.inn[1] - 1, 6, '#d99a92');
    s += circle(cx, cy, rad, 'url(#' + id + 'i)');
    for (var a = 0; a < 360; a += 24){
      var ca = Math.cos(a * Math.PI / 180), sa = Math.sin(a * Math.PI / 180);
      s += path('M' + r(cx + ca * 9) + ' ' + r(cy + sa * 9) + 'L' + r(cx + ca * 15) + ' ' + r(cy + sa * 15), null, lerpColour(col.iris, 0.35), 0.9, ' opacity="0.55"');
    }
    s += circle(cx, cy, 7.6, '#0d0b0c') + path(upper, null, '#2b2320', 13, ' opacity="0.22"') + circle(cx + 5, cy - 6, 2.7, '#ffffff') + circle(cx - 6, cy + 7, 1.3, '#ffffff', ' opacity="0.6"') + '</g>';
    // Lower lid, then the lash line, which is thicker towards the outer corner
    s += path('M' + e.inn.map(r).join(' ') + cubic(e.low, e.out), null, lerpColour(col.skin, -0.5), 1.5);
    s += path(upper + 'L' + r(e.out[0] + 5) + ' ' + r(e.out[1] - 3) + cubic([e.up[2] + 4, e.up[3] - 6, e.up[0], e.up[1] - 2.5], e.inn) + 'Z', ink);
    // Lashes
    var t, p;
    for (t = 0.2; t < 0.99 && !e.hood; t += 0.075){
      p = onLid(e.inn, e.up, e.out, t);
      var size = (3 + t * 6.5) * (e.lash || 1), lean = (t - 0.35) * 11;
      s += path('M' + r(p[0]) + ' ' + r(p[1] - 1) + 'q' + r(lean * 0.3) + ' ' + r(-size * 0.7) + ' ' + r(lean) + ' ' + r(-size), null, ink, 1.3);
    }
    for (t = 0.45; t < 0.96; t += 0.1){
      p = onLid(e.inn, e.low, e.out, t);
      s += path('M' + r(p[0]) + ' ' + r(p[1]) + 'l' + r((t - 0.3) * 4) + ' 3.4', null, ink, 0.8, ' opacity="0.6"');
    }
    // A hooded lid: the skin comes down over the crease and rests on the lashes
    if (e.hood){
      s += path('M-46 -6' + cubic([-24, -34, 26, -36], [58, 4]) + cubic([26, -17, -22, -17], [-46, -6]) + 'Z', lerpColour(col.skin, -0.06));
      s += path('M-44 -5' + cubic([-22, -18, 26, -18], [59, 5]), null, lerpColour(col.skin, -0.58), 2.4);
    }
    return s;
  }

  function eye(side, o, col){
    var y = o.eyes === 'deepset' ? 116 : 115;
    return '<g transform="translate(' + (100 + side * 24) + ' ' + y + ') scale(' + side * 0.3 + ' 0.3)">' + eyeArt(EYE[o.eyes] || EYE.almond, col) + '</g>';
  }

  function brow(side, o, col){
    var b = BROW[o.brows] || BROW.soft, y = o.eyes === 'deepset' ? 98.5 : 96, over = [], under = [], hairs = '';
    var c = [b.p[1][0], b.p[1][1], b.p[2][0], b.p[2][1]];
    for (var n = 0; n <= 12; n++){
      var t = n / 12, p = onLid(b.p[0], c, b.p[3], t);
      var half = b.w / 2 * Math.min(1, 0.72 + t * 1.2) * Math.pow(1 - t, 0.55) + 0.25;
      over.push([100 + side * p[0], y + p[1] - half]);
      under.unshift([100 + side * p[0], y + p[1] + half]);
      if (n < 11) hairs += 'M' + r(100 + side * p[0]) + ' ' + r(y + p[1] + half * 0.9) + 'l' + r(side * (1.2 + t * 3)) + ' ' + r(-half * 1.9 * (1 - t * 0.6));
    }
    return '<g opacity="' + b.a + '">' + path(curve(over.concat(under), true), col.brow, null, 0, ' opacity="0.72"') + path(hairs, null, lerpColour(col.brow, -0.25), 0.7) + '</g>';
  }

  function nose(o, col, blur){
    var k = NOSE[o.nose] || NOSE.straight, y = k.y, w = k.w, b = k.b, s = '';
    var dark = lerpColour(col.skin, -0.34), line = lerpColour(col.skin, -0.55), light = lerpColour(col.skin, 0.5);
    var top = k.top || 105, soft = ' filter="url(#' + blur + ')"';
    // Shaded sides of the bridge, with the light coming from the left
    [-1, 1].forEach(function(side){
      var x = 100 + side * (b + 2), bump = k.hump ? side * 2.4 : 0;
      s += path('M' + r(x + side * 1.5) + ' ' + top + 'C' + r(x + bump - side) + ' ' + r(top + 12) + ' ' + r(x + bump) + ' ' + r(y - 22) + ' ' + r(x + side) + ' ' + r(y - 9), null, dark, side > 0 ? 4 : 2.6, ' opacity="' + (side > 0 ? 0.55 : 0.3) * (k.faint ? 0.6 : 1) + '"' + soft);
    });
    s += '<ellipse cx="100" cy="' + (y + 5 + k.drop * 0.5) + '" rx="' + w * 0.9 + '" ry="3" fill="' + dark + '" opacity="0.5"' + soft + '/>';
    s += path('M100 ' + (top + 3) + 'L100 ' + (y - 13), null, light, b * 0.8, ' opacity="' + (k.faint ? 0.25 : 0.5) + '"' + soft);
    if (k.hump) s += '<ellipse cx="100" cy="119" rx="3.4" ry="4.5" fill="' + light + '" opacity="0.7"' + soft + '/>';
    s += '<ellipse cx="' + (100 + k.tip * 0.45) + '" cy="' + (y - 4) + '" rx="' + k.tip + '" ry="' + k.tip * 0.8 + '" fill="' + dark + '" opacity="0.25"' + soft + '/>';
    s += '<ellipse cx="99" cy="' + (y - 7) + '" rx="' + k.tip * 0.5 + '" ry="' + k.tip * 0.4 + '" fill="' + light + '" opacity="0.8"' + soft + '/>';
    // Nostrils, wings and the line under the tip
    [-1, 1].forEach(function(side){
      s += '<ellipse cx="' + r(100 + side * w * 0.5) + '" cy="' + r(y + ({button:-0.6, snub:-1}[o.nose] || 0.4)) + '" rx="' + r(w * 0.25) + '" ry="' + ({button:1.6, snub:2.4}[o.nose] || 1.3) + '" transform="rotate(' + side * 14 + ' ' + r(100 + side * w * 0.5) + ' ' + y + ')" fill="' + lerpColour(col.skin, -0.72) + '"/>';
      s += path('M' + r(100 + side * (w - 1.5)) + ' ' + (y - 8) + 'C' + r(100 + side * (w + 2.5)) + ' ' + (y - 5) + ' ' + r(100 + side * (w + 1.5)) + ' ' + (y + 2) + ' ' + r(100 + side * w * 0.72) + ' ' + r(y + 0.8), null, line, 1.1, ' opacity="0.8"');
    });
    return s + path('M' + r(100 - w * 0.34) + ' ' + r(y + 1) + 'Q100 ' + r(y + 1 + k.drop * 1.4) + ' ' + r(100 + w * 0.34) + ' ' + r(y + 1), null, line, 1.1, ' opacity="0.75"');
  }

  function mouth(o, col, blur){
    var m = LIPS[o.lips] || LIPS.natural, w = m.w, y = o.face === 'long' ? 172 : 167, cy = y - m.up;
    var L = 100 - w, R = 100 + w, pk = w * 0.27, line = lerpColour(col.lip, -0.55), soft = ' filter="url(#' + blur + ')"';
    var seam = 'C' + [100 - w * 0.55, y + 1 + m.up * 0.5, 100 - w * 0.25, y - 0.6, 100, y + 0.8].map(r).join(' ') + 'C' + [100 + w * 0.25, y - 0.6, 100 + w * 0.55, y + 1 + m.up * 0.5, R, cy].map(r).join(' ');
    var upper = 'M' + L + ' ' + r(cy) + 'C' + [100 - w * 0.7, cy - m.u * 0.45, 100 - pk * 1.7, y - m.u, 100 - pk, y - m.u].map(r).join(' ') +
      'Q' + [100 - pk * 0.4, y - m.u, 100, y - m.u + m.d].map(r).join(' ') + 'Q' + [100 + pk * 0.4, y - m.u, 100 + pk, y - m.u].map(r).join(' ') +
      'C' + [100 + pk * 1.7, y - m.u, 100 + w * 0.7, cy - m.u * 0.45, R, cy].map(r).join(' ');
    var back = 'C' + [100 + w * 0.55, y + 1 + m.up * 0.5, 100 + w * 0.25, y - 0.6, 100, y + 0.8].map(r).join(' ') + 'C' + [100 - w * 0.25, y - 0.6, 100 - w * 0.55, y + 1 + m.up * 0.5, L, cy].map(r).join(' ') + 'Z';
    var bottom = m.notch ?
      'C' + [100 + w * 0.8, y + m.l * 0.6, 100 + w * 0.55, y + m.l, 100 + w * 0.34, y + m.l].map(r).join(' ') + 'Q' + [100 + w * 0.12, y + m.l, 100, y + m.l - 1.8].map(r).join(' ') + 'Q' + [100 - w * 0.12, y + m.l, 100 - w * 0.34, y + m.l].map(r).join(' ') + 'C' + [100 - w * 0.55, y + m.l, 100 - w * 0.8, y + m.l * 0.6, L, cy].map(r).join(' ') :
      'C' + [100 + w * 0.7, y + m.l * 0.75, 100 + w * 0.4, y + m.l, 100, y + m.l].map(r).join(' ') + 'C' + [100 - w * 0.4, y + m.l, 100 - w * 0.7, y + m.l * 0.75, L, cy].map(r).join(' ');
    var s = '<ellipse cx="100" cy="' + r(y + m.l + 3.5) + '" rx="' + r(w * 0.55) + '" ry="2.6" fill="' + lerpColour(col.skin, -0.4) + '" opacity="0.5"' + soft + '/>';
    s += path('M' + L + ' ' + r(cy) + seam + bottom + 'Z', lerpColour(col.lip, 0.1));
    s += path(upper + back, lerpColour(col.lip, -0.1));
    if (m.notch){
      s += '<ellipse cx="' + r(100 - w * 0.3) + '" cy="' + r(y + m.l * 0.5) + '" rx="' + r(w * 0.2) + '" ry="' + r(m.l * 0.2) + '" fill="#ffffff" opacity="0.4"' + soft + '/><ellipse cx="' + r(100 + w * 0.3) + '" cy="' + r(y + m.l * 0.5) + '" rx="' + r(w * 0.2) + '" ry="' + r(m.l * 0.2) + '" fill="#ffffff" opacity="0.3"' + soft + '/>';
    } else s += '<ellipse cx="98" cy="' + r(y + m.l * 0.5) + '" rx="' + r(w * 0.42) + '" ry="' + r(m.l * 0.17) + '" fill="#ffffff" opacity="0.4"' + soft + '/>';
    s += path('M' + L + ' ' + r(cy) + seam, null, line, 1.1);
    [L, R].forEach(function(x){ s += circle(x, cy, 0.9, line, ' opacity="0.6"'); });
    return s;
  }

  function beard(o, f, col, blur){
    if (!o.beard || o.beard === 'none') return '';
    var y = o.face === 'long' ? 5 : 0;
    var moustache = path('M100 ' + (153 + y) + 'Q90 ' + (150 + y) + ' 78 ' + (163 + y) + 'Q89 ' + (162 + y) + ' 100 ' + (158.5 + y) + 'Q111 ' + (162 + y) + ' 122 ' + (163 + y) + 'Q110 ' + (150 + y) + ' 100 ' + (153 + y) + 'Z', col.hair);
    if (o.beard === 'moustache') return moustache;
    var low = f.y + {stubble:-1, short:3, full:20}[o.beard];
    var chin = low - (f.y - f.jy) * 0.26;
    var pts = [[100 + f.c - 1, 124], [100 + f.j + 1, f.jy], [100 + f.n + 3, chin], [100, low], [100 - f.n - 3, chin], [100 - f.j - 1, f.jy], [100 - f.c + 1, 124], [100 - f.j + 9, 148 + y], [73, 157 + y], [100, 153 + y], [127, 157 + y], [100 + f.j - 9, 148 + y]];
    if (o.beard === 'stubble') return path(curve(pts, true), lerpColour(col.hair, -0.2), null, 0, ' opacity="0.26" filter="url(#' + blur + ')"');
    var lines = [];
    for (var x = 100 - f.c; x < 100 + f.c; x += 3.2) lines.push('M' + r(x) + ' 122Q' + r(x + (100 - x) * 0.1) + ' 165 ' + r(x + (100 - x) * 0.4) + ' ' + (low + 4));
    return hairFill(curve(pts, true), col.hair, lines) + moustache;
  }

  function detail(o, f, col){
    var s = '', spot = lerpColour(col.skin, -0.5);
    if (o.detail === 'freckles'){
      [[70, 134], [76, 138], [65, 139], [82, 133], [72, 143], [118, 133], [124, 138], [130, 134], [135, 139], [128, 143], [95, 129], [105, 131], [79, 142], [121, 143], [68, 131], [132, 130]].forEach(function(p, n){ s += circle(p[0], p[1], n % 3 ? 0.9 : 1.3, spot, ' opacity="0.6"'); });
    }
    if (o.detail === 'scar') s += path('M130 82Q126 92 121 104', null, lerpColour(col.skin, 0.25), 2.6) + path('M130 82Q126 92 121 104', null, lerpColour(col.skin, -0.3), 0.8);
    if (o.detail === 'mole') s += circle(120, 156, 1.5, '#3a2018');
    if (o.detail === 'tearmole') s += circle(131, 126, 1.4, '#3a2018');
    if (o.detail === 'dimples') [-1, 1].forEach(function(side){ s += path('M' + (100 + side * 31) + ' 156Q' + (100 + side * 35) + ' 161 ' + (100 + side * 32) + ' 167', null, spot, 1.5, ' opacity="0.65"'); });
    if (o.detail === 'glasses') s += '<g fill="#ffffff" fill-opacity="0.1" stroke="#1d1d1f" stroke-width="2.4"><circle cx="76.5" cy="115" r="18.5"/><circle cx="123.5" cy="115" r="18.5"/><path d="M95 113Q100 109 105 113M58 113L' + r(100 - f.c) + ' 109M142 113L' + r(100 + f.c) + ' 109" fill="none"/></g>';
    return s;
  }

  // choices: ids from the builder.
  // settings.outlineOnly: just the outline of the face, for the measured drawings on the face shapes page.
  function draw(o, settings){
    settings = settings || {};
    var f = FACE[o.face] || FACE.oval;
    var ear = function(fill, stroke){
      return [-1, 1].map(function(side){ return '<ellipse cx="' + (100 + side * (f.c + 1)) + '" cy="122" rx="7" ry="13" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.2"/>'; }).join('');
    };
    if (settings.outlineOnly) return ear('#dcebfb', INK) + path(faceOutline(f), '#ffffff', INK, 3);

    var col = {skin:SKIN[o.skin] || SKIN.medium, lip:LIP[o.skin] || LIP.medium, hair:HAIR[o.haircolour] || HAIR.darkbrown, iris:IRIS[o.eyecolour] || IRIS.brown, ink:'#21150f'};
    // Bald, white and very fair hair still need brows that can be seen.
    col.brow = o.length === 'bald' ? '#40281c' : lerpColour(col.hair, o.haircolour === 'white' || o.haircolour === 'blonde' ? -0.35 : -0.1);
    var edge = lerpColour(col.skin, -0.42), shade = lerpColour(col.skin, -0.2);
    var id = 'face' + (++root.faceDrawingCount), blur = id + 'b', soft = ' filter="url(#' + blur + ')"';

    var len = o.length || 'short', style = o.hairstyle || 'loose', tex = o.texture || 'straight';
    var hasHair = len !== 'bald' && len !== 'shaved';
    var tied = style === 'ponytail' || style === 'bun' || style === 'braids' || style === 'crown';
    var extra = {straight:0, wavy:2, curly:7, coily:10}[tex] * (tied ? 0.3 : 1);
    var bottom = {short:112, chin:178, shoulder:216, long:256}[len] || 112;
    var shown = tied ? 'straight' : tex, w = Math.max(f.c, f.f) + 7;
    var curls = tex === 'curly' || tex === 'coily';

    var s = '<defs><filter id="' + blur + '" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.7"/></filter>' +
      '<filter id="' + id + 'w" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>' +
      '<clipPath id="' + id + 'c"><path d="' + faceOutline(f) + '"/></clipPath>' +
      '<radialGradient id="' + id + 's" cx="0.44" cy="0.42" r="0.66"><stop offset="0" stop-color="' + lerpColour(col.skin, 0.14) + '"/><stop offset="0.6" stop-color="' + col.skin + '"/><stop offset="1" stop-color="' + lerpColour(col.skin, -0.2) + '"/></radialGradient></defs>';
    if (hasHair){
      if (style === 'bun') s += hairFill(texture(ring(100, 17 - extra * 0.6, 21), tex), col.hair, ['M84 10Q100 -8 116 10', 'M82 18Q100 0 118 18', 'M86 28Q104 8 119 24', 'M92 34Q108 18 116 30']);
      if (style === 'ponytail') s += hairFill(texture([[140, 60], [162, 78], [170, 120], [166, bottom - 14], [156, bottom], [148, bottom - 22], [150, 130], [138, 92]].reverse(), tex), col.hair, ['M142 66Q160 90 158 ' + bottom, 'M146 66Q166 96 162 ' + bottom, 'M144 74Q156 100 153 ' + bottom, 'M150 70Q170 110 164 ' + bottom], true);
      s += hairFill(texture(hairShape(f, tied ? 122 : bottom, extra, style === 'wolf'), shown), col.hair, curls && !tied ? loops(w + 8, 20, bottom, tex) : sideStrands(w, tied ? 122 : bottom, shown), true);
    }
    // Neck and shoulders
    s += path('M80 168L80 212Q80 220 100 222Q120 220 120 212L120 168Z', shade);
    s += '<ellipse cx="102" cy="' + (f.y + 3) + '" rx="17" ry="8" fill="' + lerpColour(col.skin, -0.5) + '" opacity="0.6"' + soft + '/>';
    s += path('M18 262Q22 226 62 218L80 211Q100 230 120 211L138 218Q178 226 182 262Z', '#0a55ad') + path('M80 206L80 211Q100 230 120 211L120 206Z', shade);
    s += path('M79 211Q100 232 121 211', null, '#083f82', 2.2);
    // Head
    s += ear(shade, edge) + path(faceOutline(f), 'url(#' + id + 's)', edge, 1.1);
    s += '<g clip-path="url(#' + id + 'c)">';
    [-1, 1].forEach(function(side){
      s += '<ellipse cx="' + (100 + side * (f.c - 14)) + '" cy="139" rx="11" ry="7" fill="' + col.lip + '" opacity="0.26" filter="url(#' + id + 'w)"/>';
      s += path('M' + (100 + side * (f.c + 1)) + ' 128Q' + (100 + side * (f.c - 5)) + ' 146 ' + (100 + side * (f.j - 2)) + ' ' + (f.jy + 6), null, edge, 9, ' opacity="' + (side > 0 ? 0.5 : 0.26) + '" filter="url(#' + id + 'w)"');
    });
    if (f.lean) [-1, 1].forEach(function(side){
      s += path('M' + (100 + side * 47) + ' 138Q' + (100 + side * 36) + ' 146 ' + (100 + side * 30) + ' 160', null, edge, 6, ' opacity="0.55"' + soft);
    });
    // Shadow cast by the hair
    if (hasHair) s += path(curve(hairFront(f, style, extra, tied), true), lerpColour(col.skin, -0.55), null, 0, ' opacity="0.4" transform="translate(1 4)"' + soft);
    if (len === 'shaved') s += path(curve(hairFront(f, 'back', -11, true), true), col.hair, null, 0, ' opacity="0.6"' + soft);
    s += '</g>';
    s += beard(o, f, col, blur);
    s += eye(-1, o, col) + eye(1, o, col) + brow(-1, o, col) + brow(1, o, col) + nose(o, col, blur) + mouth(o, col, blur);
    if (hasHair){
      if (style === 'hime') [-1, 1].forEach(function(side){
        var a = 100 + side * (f.f - 7), b = 100 + side * (w - 1);
        s += hairFill('M' + a + ' 80L' + b + ' 80L' + b + ' 153L' + a + ' 153Z', col.hair, [0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map(function(k){ return 'M' + r(a + (b - a) * k) + ' 80v74'; }));
      });
      s += hairFill(texture(hairFront(f, style, extra, tied), shown), col.hair, curls && !tied ? loops(w + 8, 12, 100, tex) : topStrands(style, tied, w));
      if (style === 'wispy') s += path([-30, -24, -19, -12, -6, 1, 7, 13, 20, 25, 31].map(function(x, n){ return 'M' + r(100 + x * 0.8) + ' 54Q' + r(100 + x) + ' 72 ' + (100 + x + (n % 2 ? 1.5 : -1.5)) + ' ' + (88 + n % 3 * 2); }).join(''), null, col.hair, 2.1, ' opacity="0.9"');
      if (style === 'braids'){
        [-1, 1].forEach(function(side){
          var x = 100 + side * (f.c + 6), end = Math.max(bottom, 200) - 6, y;
          for (y = 122; y < end; y += 11){
            s += '<ellipse cx="' + r(x - 3.5) + '" cy="' + y + '" rx="8" ry="5.4" transform="rotate(38 ' + r(x - 3.5) + ' ' + y + ')" fill="' + col.hair + '" stroke="' + lerpColour(col.hair, 0.3) + '" stroke-width="0.7"/>';
            s += '<ellipse cx="' + r(x + 3.5) + '" cy="' + (y + 5) + '" rx="8" ry="5.4" transform="rotate(-38 ' + r(x + 3.5) + ' ' + (y + 5) + ')" fill="' + lerpColour(col.hair, -0.12) + '" stroke="' + lerpColour(col.hair, 0.3) + '" stroke-width="0.7"/>';
          }
          s += path('M' + r(x - 5) + ' ' + (y + 2) + 'L' + r(x) + ' ' + (y + 14) + 'L' + r(x + 5) + ' ' + (y + 2) + 'Z', col.hair) + '<rect x="' + r(x - 5) + '" y="' + y + '" width="10" height="3.6" rx="1.8" fill="#1d1d1f"/>';
        });
      }
      if (style === 'crown'){
        for (var a = 8; a <= 172; a += 8.2){
          var ang = a * Math.PI / 180, bx = 100 + (w - 3) * Math.cos(ang), by = 92 - 58 * Math.sin(ang);
          s += '<ellipse cx="' + r(bx) + '" cy="' + r(by) + '" rx="8" ry="5" transform="rotate(' + r(130 - a) + ' ' + r(bx) + ' ' + r(by) + ')" fill="' + lerpColour(col.hair, 0.06) + '" stroke="' + lerpColour(col.hair, -0.45) + '" stroke-width="0.8"/>';
        }
      }
      if (o.detail === 'streak') s += path(style === 'fringe' || style === 'hime' ? 'M86 26Q80 60 81 88' : style === 'back' || tied ? 'M88 53Q86 38 92 24' : 'M95 30Q66 44 55 88', null, o.haircolour === 'white' || o.haircolour === 'grey' ? '#5b5d63' : '#f1f1f4', 5, ' opacity="0.9"');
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
    straight:'M34 4Q28 20 30 28L13 66Q12 74 22 76L29 77Q27 86 31 96',
    xuandan:'M34 4Q28 20 30 28Q23 46 16 56Q6 62 9 71Q14 79 23 76L29 78Q27 86 31 96',
    greek:'M32 4L28 24L12 66Q11 74 21 76L29 77Q27 86 31 96',
    aquiline:'M34 4Q28 18 29 26Q14 36 13 56Q9 70 11 77Q18 80 29 77Q27 86 31 96',
    roman:'M34 4Q29 16 28 22Q17 32 15 50L12 67Q12 74 22 76L29 77Q27 86 31 96',
    snub:'M34 4Q29 20 32 36Q29 50 18 55Q9 57 13 65Q20 74 30 75Q28 86 31 96',
    button:'M34 4Q29 20 31 34Q29 50 20 58Q11 60 13 67Q18 75 29 75Q27 86 31 96',
    narrow:'M34 4Q28 20 29 28L9 67Q10 73 20 74L29 76Q27 86 31 96',
    broad:'M34 4Q28 20 31 32Q26 52 15 60Q7 70 18 77L30 78Q28 86 31 96',
    soft:'M34 4Q31 20 33 36Q30 52 20 60Q12 67 19 75L30 77Q28 86 31 96'
  };

  function svg(viewBox, body){
    return '<svg viewBox="' + viewBox + '" aria-hidden="true" focusable="false">' + body + '</svg>';
  }

  // The small drawing on each option button.
  // now: the choices so far, so that each option is shown in the chosen colours.
  function tile(group, id, now){
    now = now || {};
    var o = {face:'oval', eyes:'almond', brows:'soft', nose:'straight', lips:'natural', length:'short', texture:'straight', hairstyle:'back', skin:now.skin || 'medium', haircolour:now.haircolour || 'darkbrown', eyecolour:now.eyecolour || 'brown'};
    o[group] = id;
    if (group === 'eyes'){
      var real = {skin:SKIN[o.skin], iris:IRIS[o.eyecolour], ink:'#21150f'};
      return svg('-76 -52 152 92', '<rect x="-80" y="-60" width="160" height="110" fill="' + real.skin + '"/>' + eyeArt(EYE[id], real));
    }
    if (group === 'brows') return svg('54 74 92 56', draw(o));
    if (group === 'nose'){
      return '<svg viewBox="0 0 132 80" aria-hidden="true" focusable="false"><rect width="132" height="80" fill="#eef5ff"/><g transform="translate(4 -6) scale(0.92)">' +
        path(PROFILE[id] + 'L62 96L62 4Z', SKIN[o.skin]) + path(PROFILE[id], null, lerpColour(SKIN[o.skin], -0.5), 1.8) + '</g><svg x="62" y="0" width="70" height="80" viewBox="73 97 54 61.7">' + draw(o) + '</svg></svg>';
    }
    if (group === 'lips') return svg('64 146 72 43.6', draw(o));
    if (group === 'face') return svg('30 8 140 208', draw(o));
    if (group === 'texture'){ o.length = 'chin'; o.hairstyle = 'loose'; }
    if (group === 'length') o.hairstyle = 'loose';
    if (group === 'hairstyle') o.length = {back:'short', fringe:'chin', side:'chin', wispy:'chin', curtain:'shoulder', wolf:'shoulder', loose:'shoulder'}[id] || 'long';
    return svg('12 -8 176 270', draw(o));
  }

  root.faceDrawingCount = 0;
  root.FaceDrawing = {
    draw: function(o, settings){ return svg(settings && settings.zoom ? '40 54 120 162' : '0 -8 200 270', draw(o, settings)); },
    inner: draw,
    tile: tile,
    FACE: FACE,
    colours: {skin:SKIN, eyecolour:IRIS, haircolour:HAIR}
  };

  // Fills any element that has data-draw with the face it describes.
  if (root.document) root.document.querySelectorAll('[data-draw]').forEach(function(el){
    el.innerHTML = root.FaceDrawing.draw(JSON.parse(el.dataset.draw));
  });
})(typeof window === 'undefined' ? globalThis : window);
