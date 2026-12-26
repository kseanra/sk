(function(){
  // The character builder on /ai-video/. Choices become three prompts for Google Flow.
  var panel = document.getElementById('makerPanel');
  if (!panel || !window.FaceDrawing) return;

  // Each option: [id, label, words for the prompt, Chinese name]. {c} is replaced by a colour.
  // Named shapes put the Chinese name in the prompt too. It can only mean the feature,
  // where a word such as "peach blossom" could also mean a flower.
  // photo: this group's options have photos, /assets/img/shapes/<group>-<id>-woman.webp and -man.webp,
  // 360 pixels wide and this many pixels high.
  var GROUPS = {
    who: {label:'Character', options:[['woman','Woman','woman'], ['man','Man','man'], ['person','Person','person']]},
    age: {label:'Age', options:[['20','20s'], ['30','30s'], ['40','40s'], ['50','50s'], ['60','60s'], ['70','70s']]},
    build: {label:'Build', options:[['slim','Slim','a slim build'], ['average','Average','an average build'], ['athletic','Athletic','an athletic build'], ['broad','Broad','a broad-shouldered build'], ['full','Full','a full, rounded build']]},
    skin: {label:'Skin tone', swatch:true, options:[['verylight','Very light','a very light skin tone'], ['light','Light','a light skin tone'], ['medium','Medium','a medium skin tone'], ['tan','Tan','a tan skin tone'], ['brown','Brown','a brown skin tone'], ['deep','Deep brown','a deep brown skin tone']]},
    face: {label:'Face shape', photo:450, options:[
      ['oval','Oval','an oval face (鹅蛋脸): gently longer than it is wide, with full, smooth cheeks and a softly rounded chin','鹅蛋脸'],
      ['melon','Melon seed','a melon-seed face (瓜子脸): a slim oval with smooth cheeks that taper to a small, delicate chin','瓜子脸'],
      ['round','Round','a round face (圆脸): almost as wide as it is long, with full cheeks and a soft, curved jaw','圆脸'],
      ['square','Square','a square face (国字脸): forehead, cheekbones and jaw about the same width, with a strong, angular jaw','国字脸'],
      ['heart','Heart','a heart-shaped face (心形脸): wide at the forehead, narrowing to a small, pointed chin','心形脸'],
      ['long','Long','a long face (长脸): tall and slim, with a high forehead and nearly straight sides','长脸'],
      ['diamond','Diamond','a diamond-shaped face (菱形脸): widest at high, clear cheekbones, with a narrow forehead and a narrow chin','菱形脸'],
      ['pear','Pear','a pear-shaped face (梨形脸): a narrower forehead that widens to a full, broad jaw','梨形脸']]},
    eyes: {label:'Eye shape', photo:223, options:[
      ['peach','Peach blossom','peach blossom eyes (桃花眼): long {c} eyes with a softly curved upper lid, a deep eyelid crease, pointed inner corners and slim outer corners that lift slightly, with a gentle fullness under the lower lashes','桃花眼'],
      ['phoenix','Phoenix','phoenix eyes (丹凤眼): long, narrow {c} eyes with outer corners that rise clearly towards the temples, a fine inner crease and upper lids that cover the top of the irises','丹凤眼'],
      ['softphoenix','Soft phoenix','soft phoenix eyes (瑞凤眼): long, slim {c} eyes with outer corners that lift gently and upper lids that rest over the top of the irises','瑞凤眼'],
      ['apricot','Apricot','apricot eyes (杏眼): large, rounded {c} eyes, wide open with most of the irises showing, and softly pointed corners','杏眼'],
      ['willow','Willow leaf','willow-leaf eyes (柳叶眼): long, slim {c} eyes with a flat, gentle curve and corners that sit almost level','柳叶眼'],
      ['fox','Fox','fox eyes (狐狸眼): long, narrow {c} eyes with inner corners that dip down and slim outer corners that sweep up and out','狐狸眼'],
      ['round','Round','round eyes (圆眼): wide-open {c} eyes with a high curve to the upper lids','圆眼'],
      ['single','Single eyelid','single-eyelid eyes (单眼皮): {c} eyes with smooth upper lids and no crease','单眼皮'],
      ['downturned','Drooping','gently drooping eyes (下垂眼): {c} eyes with outer corners that sit lower than the inner corners','下垂眼']]},
    eyecolour: {label:'Eye colour', swatch:true, options:[['brown','Brown','brown'], ['hazel','Hazel','hazel'], ['green','Green','green'], ['blue','Blue','blue'], ['grey','Grey','grey']]},
    brows: {label:'Eyebrows', photo:223, options:[
      ['willow','Willow leaf','willow-leaf eyebrows (柳叶眉): slim and softly curved, tapering to a fine tail','柳叶眉'],
      ['sword','Sword','sword eyebrows (剑眉): straight and dense, angled upwards to a clear peak','剑眉'],
      ['mountain','Far mountain','distant-mountain eyebrows (远山眉): long, slender and light in colour, with a low, gentle curve','远山眉'],
      ['straight','Straight','straight eyebrows (一字眉): flat and even, with almost no arch','一字眉'],
      ['crescent','Crescent','crescent eyebrows (弯月眉): a smooth, rounded curve with a slender tail','弯月眉'],
      ['soft','Soft arch','natural eyebrows with a soft arch'],
      ['thick','Thick','thick, full eyebrows with visible individual hairs']]},
    gaze: {label:'Expression', options:[['calm','Calm','Calm, neutral expression'], ['dreamy','Soft and dreamy','A soft, dreamy gaze with a little moisture shining in the eyes'], ['focused','Sharp and focused','A steady, focused gaze'], ['warm','Warm','A warm, kind gaze with relaxed eyes']]},
    nose: {label:'Nose', photo:259, options:[
      ['straight','Straight','a straight nose with an even bridge and a neat tip'],
      ['xuandan','Straight, full tip','a xuandan nose (悬胆鼻): a straight, clear bridge that widens softly to a full, rounded tip','悬胆鼻'],
      ['aquiline','Aquiline','an aquiline nose (鹰钩鼻): a high, curved bridge with a tip that points slightly down','鹰钩鼻'],
      ['button','Small, lifted','a small, lifted nose (小翘鼻): short and neat, with a rounded tip that turns up slightly','小翘鼻'],
      ['broad','Broad','a broad nose with a wide base and a full, rounded tip'],
      ['soft','Low bridge','a nose with a low, soft bridge and a gently rounded tip']]},
    lips: {label:'Lips', photo:223, options:[
      ['natural','Natural','lips of medium fullness with a natural, clear outline'],
      ['petal','Petal','petal lips (花瓣唇): a clear M-shaped upper lip and a full lower lip with a slight dip in the centre','花瓣唇'],
      ['smile','Smiling','smile lips (微笑唇): corners that turn up naturally, even at rest','微笑唇'],
      ['mshape','M-shaped','M-shaped lips (M字唇): two clear peaks in the upper lip with a deep dip between them','M字唇'],
      ['cherry','Cherry','a small cherry mouth (樱桃小嘴): narrow, full and softly rounded','樱桃小嘴'],
      ['full','Full','full lips (厚唇): both lips thick and rounded','厚唇'],
      ['thin','Thin','thin lips (薄唇): both lips slim, with a fairly straight line','薄唇'],
      ['leaf','Leaf','leaf-shaped lips (叶型唇): smooth and rounded, with almost no dip in the upper lip','叶型唇']]},
    length: {label:'Hair length', photo:479, options:[['bald','Bald','a bald head'], ['shaved','Shaved','closely shaved'], ['short','Short','short'], ['chin','Chin','chin-length'], ['shoulder','Shoulder','shoulder-length'], ['long','Long','long']]},
    texture: {label:'Hair texture', photo:479, options:[['straight','Straight','straight'], ['wavy','Wavy','wavy'], ['curly','Curly','curly'], ['coily','Coily','tightly coiled']]},
    hairstyle: {label:'Hair style', photo:479, options:[
      ['loose','Centre part','worn loose with a centre parting'],
      ['side','Side part','with a deep side parting'],
      ['back','Swept back','swept back off the forehead'],
      ['fringe','Full fringe','with a full, straight fringe (bangs) down to the eyebrows'],
      ['wispy','Wispy fringe','with a light, wispy fringe (see-through bangs) that shows the forehead'],
      ['curtain','Curtain fringe','with a curtain fringe (curtain bangs), parted in the centre and sweeping out over the cheekbones'],
      ['hime','Hime cut','in a hime cut (公主切): a blunt fringe, straight cheek-length side locks and longer hair behind','公主切'],
      ['wolf','Wolf cut','in a wolf cut: short, choppy layers around the crown and longer, thinner ends'],
      ['ponytail','Ponytail','tied back in a ponytail'],
      ['bun','Top bun','tied up in a bun on top of the head'],
      ['braids','Two braids','in two braids that hang in front of the shoulders']]},
    haircolour: {label:'Hair colour', swatch:true, options:[['black','Black','black'], ['darkbrown','Dark brown','dark brown'], ['lightbrown','Light brown','light brown'], ['blonde','Blonde','blonde'], ['copper','Copper','copper red'], ['auburn','Auburn','auburn'], ['grey','Grey','grey'], ['white','White','white'], ['blue','Blue','bright blue'], ['pink','Pink','pastel pink']]},
    beard: {label:'Facial hair', options:[['none','None',''], ['stubble','Stubble','light stubble'], ['short','Short beard','a short, neat {c} beard'], ['full','Full beard','a full {c} beard'], ['moustache','Moustache','a {c} moustache']]},
    detail: {label:'One thing people remember', options:[
      ['none','Nothing',''],
      ['freckles','Freckles','freckles across the nose and cheeks'],
      ['glasses','Round glasses','round, dark-framed glasses'],
      ['scar','Brow scar','a thin scar through the left eyebrow'],
      ['tearmole','Mark under eye','a tiny beauty mark just below the left eye'],
      ['dimples','Dimples','a dimple in each cheek'],
      ['mole','Beauty mark','a small beauty mark above the left side of the lips'],
      ['streak','Silver streak','a single silver streak at the front of the hair']]},
    look: {label:'Look', options:[['photo','Real-life','Photorealistic'], ['three','3D animation','Stylised 3D animated'], ['drawn','2D illustration','Clean 2D illustrated']]},
    shot: {label:'Camera', options:[['close','Close-up','Close-up shot'], ['medium','Waist up','Medium shot, from the waist up,'], ['wide','Full body','Wide shot, showing the full body,']]}
  };

  // The groups above hold the East Asia options. These replace them when Europe is chosen.
  // Figurative names, such as doe eyes, stay out of the prompt: a tool may draw the animal.
  var EUROPE = {
    face: [
      ['oval','Oval','an oval face, gently longer than it is wide, with a softly rounded chin'],
      ['heart','Heart','a heart-shaped face, wide at the forehead and narrowing to a small, pointed chin'],
      ['round','Round','a round face, almost as wide as it is long, with full cheeks and a soft, curved jaw'],
      ['square','Square-jawed','a square-jawed face, with forehead, cheekbones and jaw about the same width and clear corners to the jaw'],
      ['chiselled','Chiselled','a lean, chiselled face with high cheekbones, slightly hollow cheeks and a sharply defined jaw'],
      ['long','Oblong','an oblong face, tall and slim, with a high forehead and nearly straight sides'],
      ['diamond','Diamond','a face that is widest at high cheekbones, with a narrow forehead and a narrow chin'],
      ['pear','Triangular','a face with a narrower forehead that widens to a full, broad jaw']],
    eyes: [
      ['almond','Almond','almond-shaped {c} eyes, slightly wider than they are tall, that taper at both corners'],
      ['doe','Doe','large, rounded {c} eyes, wide open and gentle, with long lashes and most of the irises showing'],
      ['heavy','Heavy-lidded','heavy-lidded {c} eyes, with relaxed upper lids that rest low over the irises and a visible crease'],
      ['hooded','Hooded','hooded {c} eyes, with a fold of skin below the eyebrow resting over the upper lids'],
      ['deepset','Deep-set','deep-set {c} eyes beneath a strong brow bone, with soft shadow in the sockets'],
      ['cat','Cat-eye','{c} eyes that lift sharply at the outer corners, with a clear crease and defined upper lashes'],
      ['round','Round','round {c} eyes with a high curve to the lids and a little white showing around the irises'],
      ['downturned','Downturned','{c} eyes with outer corners that slope gently down']],
    brows: [
      ['soft','Soft arch','natural eyebrows with a soft arch'],
      ['high','High arch','high, clearly arched eyebrows'],
      ['crescent','Rounded','rounded eyebrows that follow one smooth curve'],
      ['straight','Straight','straight, flat eyebrows with almost no arch'],
      ['thick','Bushy','bushy, full eyebrows with visible individual hairs'],
      ['thin','Thin','thin, finely shaped eyebrows']],
    nose: [
      ['straight','Straight','a straight nose with an even bridge and a neat tip'],
      ['roman','Roman','a Roman nose: a high, prominent bridge that curves outwards slightly, with a strong profile'],
      ['greek','Grecian','a Grecian nose: a high bridge that runs in one straight line from the forehead, with almost no dip between the eyes'],
      ['aquiline','Aquiline','an aquiline nose: a thin, clearly curved bridge with a tip that points slightly down'],
      ['button','Button','a small, compact nose with a soft, rounded tip'],
      ['snub','Snub','a short, upturned nose with a rounded tip and nostrils just visible from the front'],
      ['narrow','Narrow','a narrow nose with a slim bridge and small nostrils'],
      ['broad','Broad','a broad nose with a wide base and a full, rounded tip']],
    lips: [
      ['natural','Natural','lips of medium fullness with a natural, clear outline'],
      ["mshape","Cupid’s bow","lips with a sharply defined cupid’s bow: two clear peaks in the upper lip with a dip between them"],
      ['cherry','Rosebud','a small, narrow mouth with full, softly rounded lips'],
      ['full','Full','full lips, evenly plump on the top and bottom'],
      ['pouty','Pouty','slightly pouting lips, with a lower lip that is clearly fuller than the upper'],
      ['thin','Thin','thin, fairly straight lips'],
      ['wide','Wide','a wide mouth with corners that reach towards the cheeks'],
      ['down','Downturned','lips with corners that turn down slightly at rest']],
    hairstyle: [
      ['loose','Centre part','worn loose with a centre parting'],
      ['side','Side part','with a deep side parting'],
      ['back','Swept back','swept back off the forehead'],
      ['fringe','Blunt fringe','with a blunt, straight fringe (bangs) down to the eyebrows'],
      ['curtain','Curtain fringe','with a curtain fringe (curtain bangs), parted in the centre and sweeping out over the cheekbones'],
      ['wolf','Shag','in a shag cut: choppy, feathered layers from the crown to the ends'],
      ['crown','Crown braid','in a braid that wraps around the top of the head like a headband'],
      ['bun','Top bun','tied up in a bun on top of the head'],
      ['ponytail','Ponytail','tied back in a ponytail'],
      ['braids','Two plaits','in two plaits (braids) that hang in front of the shoulders']]
  };
  function options(group){
    return state.region === 'europe' && EUROPE[group] || GROUPS[group].options;
  }

  var TEXT = {
    clothes: ['Clothes', 'a dark green raincoat over a cream jumper'],
    name: ['Name', 'Mara'],
    action: ['What are they doing?', 'walking slowly and looking up at the lanterns'],
    place: ['Where?', 'a busy night market just after rain']
  };

  var TABS = [
    ['Person', ['who', 'age', 'build', 'skin']],
    ['Face', ['face']],
    ['Eyes', ['eyes', 'eyecolour', 'brows', 'gaze']],
    ['Nose', ['nose']],
    ['Lips', ['lips']],
    ['Hair', ['length', 'texture', 'hairstyle', 'haircolour', 'beard']],
    ['Details', ['detail', 'clothes', 'look']],
    ['Scene', ['name', 'shot', 'action', 'place']]
  ];

  var START = {region:'asia', who:'woman', age:'30', build:'average', skin:'medium', face:'melon', eyes:'peach', eyecolour:'brown', brows:'willow', gaze:'calm', nose:'xuandan', lips:'petal',
    length:'shoulder', texture:'wavy', hairstyle:'curtain', haircolour:'darkbrown', beard:'none', detail:'tearmole', look:'photo', shot:'medium'};
  Object.keys(TEXT).forEach(function(k){ START[k] = TEXT[k][1]; });

  var KEY = 'aisk-character';
  var state = Object.assign({}, START);
  try {
    var saved = JSON.parse(sessionStorage.getItem(KEY)) || {};
    if (saved.region === 'europe') state.region = 'europe';
    Object.keys(START).forEach(function(k){
      if (k !== 'region' && typeof saved[k] === 'string' && (TEXT[k] || find(k, saved[k]))) state[k] = saved[k];
    });
  } catch (e) {}
  // The face shapes page links here with a shape already chosen.
  var asked = new URLSearchParams(location.search).get('face');
  // That page uses the East Asia names.
  if (asked && GROUPS.face.options.some(function(o){ return o[0] === asked; })){
    state.region = 'asia';
    Object.keys(EUROPE).forEach(function(group){
      if (!find(group, state[group])) state[group] = START[group];
    });
    state.face = asked;
    // Drop it from the address, so that a reload keeps any later choice.
    history.replaceState(null, '', location.pathname + location.hash);
  }

  var tab = asked ? 1 : 0;
  var output = 'face';
  var preview = document.getElementById('makerFace');
  var out = document.getElementById('makerOut');
  var where = document.getElementById('makerWhere');
  var tabBox = document.getElementById('makerTabs');
  var next = document.getElementById('makerNext');

  function find(group, id){
    return options(group).filter(function(o){ return o[0] === id; })[0];
  }
  function words(group){ return find(group, state[group])[2]; }

  // ---- which choices make sense together ----
  function hasStyle(){ return state.length !== 'bald' && state.length !== 'shaved'; }
  function allowed(group, id){
    if (group === 'texture' || group === 'hairstyle'){
      if (!hasStyle()) return false;
      if (group === 'texture' || id === undefined) return true;
      if (state.length === 'short') return ['loose', 'side', 'back', 'fringe', 'wispy'].indexOf(id) !== -1;
      if (state.length === 'chin') return ['hime', 'braids', 'ponytail', 'crown'].indexOf(id) === -1;
      if (id === 'hime') return state.texture === 'straight';
    }
    if (group === 'haircolour') return state.length !== 'bald' || ['none', 'stubble'].indexOf(state.beard) === -1;
    if (group === 'detail' && id === 'streak') return hasStyle();
    return true;
  }
  function tidy(){
    if (!allowed('hairstyle', state.hairstyle)) state.hairstyle = 'loose';
    if (!allowed('detail', state.detail)) state.detail = 'none';
  }

  // The closest shape in the other set, for options that only one of them has.
  var NEAREST = {
    europe: {face:{melon:'heart'}, eyes:{peach:'heavy', phoenix:'cat', softphoenix:'almond', apricot:'doe', willow:'almond', fox:'cat', single:'hooded'},
      brows:{willow:'soft', sword:'straight', mountain:'thin'}, nose:{xuandan:'straight', soft:'button'}, lips:{petal:'pouty', smile:'natural', leaf:'full'}, hairstyle:{wispy:'fringe', hime:'fringe'}},
    asia: {face:{chiselled:'diamond'}, eyes:{almond:'softphoenix', doe:'apricot', heavy:'peach', hooded:'single', deepset:'peach', cat:'fox'},
      brows:{high:'sword', thin:'mountain'}, nose:{roman:'aquiline', greek:'xuandan', snub:'button', narrow:'straight'}, lips:{pouty:'petal', wide:'smile', down:'natural'}, hairstyle:{crown:'bun'}}
  };
  function setRegion(region){
    if (region === state.region) return;
    state.region = region;
    Object.keys(EUROPE).forEach(function(group){
      if (!find(group, state[group])) state[group] = NEAREST[region][group][state[group]];
    });
    tidy();
    showTab(tab);
  }

  // ---- the words ----
  function pronoun(){
    return {woman:['She', 'her', 'has', 'wears'], man:['He', 'his', 'has', 'wears'], person:['They', 'their', 'have', 'wear']}[state.who];
  }
  function clean(key){ return state[key].replace(/\s+/g, ' ').trim().replace(/[.\s]+$/, ''); }
  function nameTag(){ return state.name.replace(/[^\p{L}\p{N}]/gu, '') || 'Character'; }

  function hairWords(){
    if (state.length === 'bald') return 'a bald head';
    if (state.length === 'shaved') return 'closely shaved ' + words('haircolour') + ' hair';
    return words('length') + ', ' + words('texture') + ' ' + words('haircolour') + ' hair ' +
      (state.hairstyle === 'loose' && state.length === 'short' ? 'in a simple, natural style' : words('hairstyle'));
  }
  function person(){ return 'an adult ' + state.who + ' in ' + pronoun()[1] + ' ' + state.age + 's'; }
  function description(){
    var p = pronoun(), has = p[0] + ' ' + p[2] + ' ';
    var s = [words('skin'), words('face'), words('eyes').replace('{c}', words('eyecolour')), words('brows'), words('nose'), words('lips'), hairWords()]
      .map(function(line){ return has + line + '.'; }).join(' ');
    if (state.beard !== 'none') s += ' ' + has + words('beard').replace('{c}', words('haircolour')) + '.';
    if (state.detail !== 'none') s += ' ' + (state.detail === 'glasses' ? p[0] + ' ' + p[3] + ' ' : has) + words('detail') + '.';
    return s;
  }
  function wears(){
    var c = clean('clothes');
    return c ? ' ' + pronoun()[0] + ' ' + pronoun()[3] + ' ' + c + '.' : '';
  }

  var OUTPUTS = {
    face: {
      where: 'In a Flow project, choose Characters, paste this into the prompt box and generate. Keep the image you like best.',
      write: function(){
        return words('look') + ' portrait of ' + person() + ', head and shoulders, facing the camera.\n\n' + description() + wears() +
          '\n\n' + words('gaze') + '. Mouth closed. ' +
          (state.look === 'photo' ? 'Natural skin texture with fine pores, individual strands of hair and realistic proportions. 85mm portrait lens. ' : '') +
          'Soft, even light. Plain light grey background.';
      }
    },
    body: {
      where: 'Make a new image in Flow and add your face image to the prompt with the Add button. Then upload the result as the second image of your character.',
      write: function(){
        return words('look') + ' full-length image of the same ' + state.who + ' as in the reference image, standing and facing the camera, visible from head to shoes.\n\n' +
          'Keep the face, hair and skin tone exactly as they are in the reference image. ' + pronoun()[0] + ' ' + pronoun()[2] + ' ' + words('build') + '.' + wears() +
          '\n\nRelaxed pose with arms at the sides. Soft, even light. Plain light grey background.';
      }
    },
    video: {
      where: 'Save your character with this name first. In Flow, type @ and pick the name from the list, so that Flow links your images.',
      write: function(){
        var c = clean('clothes');
        return words('shot') + ' of @' + nameTag() + ' ' + (clean('action') || '[doing something]') + ' in ' + (clean('place') || '[a place]') + '.\n\n' +
          'Keep ' + pronoun()[1] + ' face, hair and ' + (c ? 'clothes (' + c + ')' : 'clothes') + ' the same as in the reference images.\n\n' +
          words('look') + ' style. One continuous shot with slow, steady camera movement.';
      }
    }
  };

  // ---- drawing the page ----
  function button(cls, text, pressed){
    var b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    if (text) b.textContent = text;
    return b;
  }

  function optionButton(group, o){
    var g = GROUPS[group];
    var b = button(g.photo ? 'look' : 'chip', '', state[group] === o[0]);
    if (g.photo){
      var photo = document.createElement('img');
      photo.width = 360;
      photo.height = g.photo;
      photo.alt = '';
      b.appendChild(photo);
    }
    if (g.swatch){
      var dot = document.createElement('i');
      dot.className = 'dot';
      dot.style.background = FaceDrawing.colours[group][o[0]];
      b.appendChild(dot);
    }
    var label = document.createElement('span');
    label.textContent = o[1];
    if (o[3]){
      var name = document.createElement('small');
      name.lang = 'zh-Hans';
      name.textContent = o[3];
      label.appendChild(name);
    }
    b.appendChild(label);
    b.dataset.group = group;
    b.dataset.id = o[0];
    b.addEventListener('click', function(){
      state[group] = o[0];
      tidy();
      update();
    });
    return b;
  }

  // Women's photos for a woman, men's for a man, and every other one of each for a person.
  function showPhotos(){
    panel.querySelectorAll('.looks').forEach(function(list){
      list.querySelectorAll('.look').forEach(function(b, i){
        var who = state.who === 'person' ? ['woman', 'man'][i % 2] : state.who;
        var src = '/assets/img/shapes/' + b.dataset.group + '-' + b.dataset.id + '-' + who + '.webp';
        if (b.firstChild.getAttribute('src') !== src) b.firstChild.src = src;
      });
    });
  }

  function showTab(i){
    tab = i;
    panel.innerHTML = '';
    TABS[i][1].forEach(function(group){
      var box = document.createElement('div');
      if (TEXT[group]){
        var label = document.createElement('label');
        label.className = 'maker-label';
        label.htmlFor = 'maker-' + group;
        label.textContent = TEXT[group][0];
        var field = document.createElement('input');
        field.className = 'box';
        field.id = 'maker-' + group;
        field.type = 'text';
        field.maxLength = 160;
        field.value = state[group];
        field.autocomplete = 'off';
        field.addEventListener('input', function(){ state[group] = field.value; update(); });
        box.appendChild(label);
        box.appendChild(field);
      } else {
        var g = GROUPS[group];
        box.setAttribute('role', 'group');
        box.setAttribute('aria-labelledby', 'maker-' + group);
        box.dataset.box = group;
        var head = document.createElement('h3');
        head.className = 'maker-label';
        head.id = 'maker-' + group;
        head.textContent = g.label;
        var list = document.createElement('div');
        list.className = g.photo ? 'looks' : 'chips';
        options(group).forEach(function(o){ list.appendChild(optionButton(group, o)); });
        box.appendChild(head);
        box.appendChild(list);
      }
      panel.appendChild(box);
    });
    tabBox.querySelectorAll('button').forEach(function(b, n){
      b.setAttribute('aria-pressed', n === i ? 'true' : 'false');
    });
    next.textContent = i < TABS.length - 1 ? 'Next: ' + TABS[i + 1][0] : 'See your prompts';
    update();
  }

  var regions = document.querySelectorAll('[data-region]');
  regions.forEach(function(b){
    b.addEventListener('click', function(){ setRegion(b.dataset.region); });
  });

  function update(){
    regions.forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.region === state.region ? 'true' : 'false'); });
    panel.querySelectorAll('[data-box]').forEach(function(box){
      box.classList.toggle('hidden', !allowed(box.dataset.box));
    });
    panel.querySelectorAll('[data-group]').forEach(function(b){
      b.setAttribute('aria-pressed', state[b.dataset.group] === b.dataset.id ? 'true' : 'false');
      b.classList.toggle('hidden', !allowed(b.dataset.group, b.dataset.id));
    });
    showPhotos();
    // Move in closer while choosing eyes, nose or lips.
    preview.innerHTML = FaceDrawing.draw(state, {zoom: ['Eyes', 'Nose', 'Lips'].indexOf(TABS[tab][0]) !== -1});
    out.textContent = OUTPUTS[output].write();
    where.textContent = OUTPUTS[output].where;
    try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  function goTo(id){
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id).scrollIntoView({behavior: calm ? 'auto' : 'smooth'});
  }

  TABS.forEach(function(t, i){
    var b = button('chip', t[0], i === tab);
    b.addEventListener('click', function(){ showTab(i); });
    tabBox.appendChild(b);
  });
  next.addEventListener('click', function(){
    if (tab === TABS.length - 1){ goTo('your-prompts'); return; }
    showTab(tab + 1);
    // On a phone the next choices start above the button that was tapped.
    if (tabBox.getBoundingClientRect().top < preview.getBoundingClientRect().bottom && window.innerWidth <= 820 || tabBox.getBoundingClientRect().top < 0) goTo('makerControls');
  });

  document.getElementById('makerSurprise').addEventListener('click', function(){
    Object.keys(GROUPS).forEach(function(group){
      if (group === 'look' || group === 'shot') return;
      var list = options(group);
      // Most characters get no beard, so that it stays a choice and not a habit.
      state[group] = group === 'beard' && (state.who !== 'man' || Math.random() < 0.5) ? 'none' : list[Math.floor(Math.random() * list.length)][0];
    });
    tidy();
    update();
  });

  // ---- ready-made characters ----
  var CAST = [
    {region:'asia', name:'Mara', who:'woman', age:'20', build:'slim', skin:'light', face:'melon', eyes:'peach', eyecolour:'brown', brows:'willow', gaze:'dreamy', nose:'xuandan', lips:'petal', length:'long', texture:'straight', hairstyle:'hime', haircolour:'black', beard:'none', detail:'tearmole', clothes:'a pale blue silk shirt and grey trousers', shot:'medium', action:'turning slowly to look out of the window', place:'a quiet train carriage at sunset'},
    {region:'europe', name:'Theo', who:'man', age:'50', build:'broad', skin:'deep', face:'square', eyes:'hooded', eyecolour:'brown', brows:'thick', gaze:'warm', nose:'broad', lips:'full', length:'short', texture:'coily', hairstyle:'loose', haircolour:'grey', beard:'short', detail:'glasses', clothes:'a navy work jacket over a white T-shirt, and dark trousers', shot:'medium', action:'wiping his hands on a cloth and starting to smile', place:'a small bicycle workshop in the morning'},
    {region:'europe', name:'Juno', who:'woman', age:'70', build:'average', skin:'verylight', face:'diamond', eyes:'deepset', eyecolour:'blue', brows:'high', gaze:'focused', nose:'aquiline', lips:'thin', length:'chin', texture:'wavy', hairstyle:'side', haircolour:'white', beard:'none', detail:'dimples', clothes:'a mustard yellow wool coat', shot:'close', action:'reading a letter and then looking up', place:'a windy harbour under grey clouds'},
    {region:'asia', name:'Remy', who:'person', age:'30', build:'athletic', skin:'tan', face:'oval', eyes:'phoenix', eyecolour:'hazel', brows:'sword', gaze:'calm', nose:'straight', lips:'mshape', length:'shoulder', texture:'curly', hairstyle:'back', haircolour:'copper', beard:'none', detail:'scar', clothes:'a black denim jacket with the collar up, and black jeans', shot:'wide', action:'walking towards the camera without hurrying', place:'an empty city street just after rain'}
  ];
  var cast = document.getElementById('makerCast');
  CAST.forEach(function(who){
    var card = document.createElement('button');
    card.type = 'button';
    card.className = 'cast';
    card.innerHTML = FaceDrawing.draw(who);
    var label = document.createElement('span');
    label.textContent = who.name;
    card.appendChild(label);
    card.addEventListener('click', function(){
      Object.assign(state, who, {look:'photo'});
      tidy();
      showTab(tab);
      goTo('your-prompts');
    });
    cast.appendChild(card);
  });

  var outTabs = document.querySelectorAll('[data-output]');
  outTabs.forEach(function(b){
    b.addEventListener('click', function(){
      output = b.dataset.output;
      outTabs.forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      update();
    });
  });

  document.getElementById('builder').classList.add('ready');
  showTab(tab);
})();
