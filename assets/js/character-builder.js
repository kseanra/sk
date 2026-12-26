(function(){
  // The character builder on /ai-video/. Choices become three prompts for Google Flow.
  var panel = document.getElementById('makerPanel');
  if (!panel || !window.FaceDrawing) return;

  // Each option: [id, label, words for the prompt]. {c} is replaced by a colour.
  var GROUPS = {
    who: {label:'Character', options:[['woman','Woman','woman'], ['man','Man','man'], ['person','Person','person']]},
    age: {label:'Age', options:[['20','20s'], ['30','30s'], ['40','40s'], ['50','50s'], ['60','60s'], ['70','70s']]},
    build: {label:'Build', options:[['slim','Slim','a slim build'], ['average','Average','an average build'], ['athletic','Athletic','an athletic build'], ['broad','Broad','a broad-shouldered build'], ['full','Full','a full, rounded build']]},
    skin: {label:'Skin tone', swatch:true, options:[['verylight','Very light','a very light skin tone'], ['light','Light','a light skin tone'], ['medium','Medium','a medium skin tone'], ['tan','Tan','a tan skin tone'], ['brown','Brown','a brown skin tone'], ['deep','Deep brown','a deep brown skin tone']]},
    face: {label:'Face shape', draw:true, options:[
      ['oval','Oval','an oval face, slightly longer than it is wide, with a softly rounded chin'],
      ['round','Round','a round face, almost as wide as it is long, with full cheeks and a soft jaw'],
      ['square','Square','a square face, with forehead, cheeks and jaw about the same width and a strong, angular jaw'],
      ['heart','Heart','a heart-shaped face, wide at the forehead and narrowing to a small, pointed chin'],
      ['long','Long','a long, narrow face with a tall forehead and straight sides'],
      ['diamond','Diamond','a diamond-shaped face, widest at high cheekbones, with a narrow forehead and a narrow chin']]},
    eyes: {label:'Eye shape', draw:true, options:[
      ['almond','Almond','almond-shaped {c} eyes that taper at both corners'],
      ['round','Round','large, round {c} eyes'],
      ['hooded','Hooded','hooded {c} eyes, with a fold of skin resting over the upper lids'],
      ['upturned','Upturned','{c} eyes that tilt up at the outer corners'],
      ['downturned','Downturned','{c} eyes that tilt down at the outer corners'],
      ['deepset','Deep-set','deep-set {c} eyes beneath a strong brow bone']]},
    eyecolour: {label:'Eye colour', swatch:true, options:[['brown','Brown','brown'], ['hazel','Hazel','hazel'], ['green','Green','green'], ['blue','Blue','blue'], ['grey','Grey','grey']]},
    brows: {label:'Eyebrows', draw:true, options:[['soft','Soft arch','softly arched eyebrows'], ['high','High arch','high, sharply arched eyebrows'], ['straight','Straight','straight, flat eyebrows'], ['thick','Thick','thick, full eyebrows'], ['thin','Thin','thin, fine eyebrows']]},
    nose: {label:'Nose', draw:true, options:[
      ['straight','Straight','a straight nose with an even bridge'],
      ['button','Button','a small button nose with a rounded tip'],
      ['aquiline','Aquiline','an aquiline nose with a high, gently curved bridge'],
      ['broad','Broad','a broad nose with a wide base'],
      ['narrow','Narrow','a narrow nose with a slim bridge']]},
    lips: {label:'Lips', draw:true, options:[
      ['medium','Medium','lips of medium fullness'],
      ['full','Full','full, rounded lips'],
      ['thin','Thin','thin lips'],
      ['wide','Wide','a wide mouth'],
      ['bow','Bow-shaped','bow-shaped lips with two clear peaks in the upper lip']]},
    length: {label:'Hair length', draw:true, options:[['bald','Bald','a bald head'], ['shaved','Shaved','closely shaved'], ['short','Short','short'], ['chin','Chin','chin-length'], ['shoulder','Shoulder','shoulder-length'], ['long','Long','long']]},
    texture: {label:'Hair texture', draw:true, options:[['straight','Straight','straight'], ['wavy','Wavy','wavy'], ['curly','Curly','curly'], ['coily','Coily','tightly coiled']]},
    hairstyle: {label:'Hair style', draw:true, options:[
      ['loose','Natural','worn loose with a centre parting'],
      ['side','Side part','with a deep side parting'],
      ['fringe','Fringe','with a full fringe (bangs) down to the eyebrows'],
      ['back','Swept back','swept back off the forehead'],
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
      ['mole','Beauty mark','a small beauty mark above the left side of the lips'],
      ['streak','Silver streak','a single silver streak at the front of the hair']]},
    look: {label:'Look', options:[['photo','Real-life','Photorealistic'], ['three','3D animation','Stylised 3D animated'], ['drawn','2D illustration','Clean 2D illustrated']]},
    shot: {label:'Camera', options:[['close','Close-up','Close-up shot'], ['medium','Waist up','Medium shot, from the waist up,'], ['wide','Full body','Wide shot, showing the full body,']]}
  };

  var TEXT = {
    clothes: ['Clothes', 'a dark green raincoat over a cream jumper'],
    name: ['Name', 'Mara'],
    action: ['What are they doing?', 'walking slowly and looking up at the lanterns'],
    place: ['Where?', 'a busy night market just after rain']
  };

  var TABS = [
    ['Person', ['who', 'age', 'build', 'skin']],
    ['Face', ['face']],
    ['Eyes', ['eyes', 'eyecolour', 'brows']],
    ['Nose', ['nose']],
    ['Lips', ['lips']],
    ['Hair', ['length', 'texture', 'hairstyle', 'haircolour', 'beard']],
    ['Details', ['detail', 'clothes', 'look']],
    ['Scene', ['name', 'shot', 'action', 'place']]
  ];

  var START = {who:'woman', age:'30', build:'average', skin:'medium', face:'heart', eyes:'almond', eyecolour:'green', brows:'soft', nose:'straight', lips:'full',
    length:'shoulder', texture:'wavy', hairstyle:'side', haircolour:'auburn', beard:'none', detail:'freckles', look:'photo', shot:'medium'};
  Object.keys(TEXT).forEach(function(k){ START[k] = TEXT[k][1]; });

  var KEY = 'aisk-character';
  var state = Object.assign({}, START);
  try {
    var saved = JSON.parse(sessionStorage.getItem(KEY)) || {};
    Object.keys(START).forEach(function(k){
      if (typeof saved[k] === 'string' && (TEXT[k] || find(k, saved[k]))) state[k] = saved[k];
    });
  } catch (e) {}
  // The face shapes page links here with a shape already chosen.
  var asked = new URLSearchParams(location.search).get('face');
  if (asked && find('face', asked)){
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
    return GROUPS[group].options.filter(function(o){ return o[0] === id; })[0];
  }
  function words(group){ return find(group, state[group])[2]; }

  // ---- which choices make sense together ----
  function hasStyle(){ return state.length !== 'bald' && state.length !== 'shaved'; }
  function allowed(group, id){
    if (group === 'texture' || group === 'hairstyle'){
      if (!hasStyle()) return false;
      if (group === 'texture' || id === undefined) return true;
      if (state.length === 'short') return ['ponytail', 'bun', 'braids'].indexOf(id) === -1;
      if (state.length === 'chin') return id !== 'braids' && id !== 'ponytail';
    }
    if (group === 'haircolour') return state.length !== 'bald' || ['none', 'stubble'].indexOf(state.beard) === -1;
    if (group === 'detail' && id === 'streak') return hasStyle();
    return true;
  }
  function tidy(){
    if (!allowed('hairstyle', state.hairstyle)) state.hairstyle = 'loose';
    if (!allowed('detail', state.detail)) state.detail = 'none';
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
    var s = has + words('skin') + ' and ' + words('face') + '. ' +
      has + words('eyes').replace('{c}', words('eyecolour')) + ', and ' + words('brows') + '. ' +
      has + words('nose') + ' and ' + words('lips') + '. ' +
      has + hairWords() + '.';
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
          '\n\nCalm, neutral expression with the mouth closed. Soft, even light. Plain light grey background.';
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
    var b = button(g.draw ? 'look' : 'chip', '', state[group] === o[0]);
    if (g.draw) b.innerHTML = FaceDrawing.tile(group, o[0]);
    if (g.swatch){
      var dot = document.createElement('i');
      dot.className = 'dot';
      dot.style.background = FaceDrawing.colours[group][o[0]];
      b.appendChild(dot);
    }
    var label = document.createElement('span');
    label.textContent = o[1];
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
        list.className = g.draw ? 'looks' : 'chips';
        g.options.forEach(function(o){ list.appendChild(optionButton(group, o)); });
        box.appendChild(head);
        box.appendChild(list);
      }
      panel.appendChild(box);
    });
    tabBox.querySelectorAll('button').forEach(function(b, n){
      b.setAttribute('aria-pressed', n === i ? 'true' : 'false');
      if (n === i) tabBox.scrollLeft = b.offsetLeft - tabBox.offsetLeft - 40;
    });
    next.textContent = i < TABS.length - 1 ? 'Next: ' + TABS[i + 1][0] : 'See your prompts';
    update();
  }

  function update(){
    panel.querySelectorAll('[data-box]').forEach(function(box){
      box.classList.toggle('hidden', !allowed(box.dataset.box));
    });
    panel.querySelectorAll('[data-group]').forEach(function(b){
      b.setAttribute('aria-pressed', state[b.dataset.group] === b.dataset.id ? 'true' : 'false');
      b.classList.toggle('hidden', !allowed(b.dataset.group, b.dataset.id));
    });
    preview.innerHTML = FaceDrawing.draw(state);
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
      var list = GROUPS[group].options;
      // Most characters get no beard, so that it stays a choice and not a habit.
      state[group] = group === 'beard' && (state.who !== 'man' || Math.random() < 0.5) ? 'none' : list[Math.floor(Math.random() * list.length)][0];
    });
    tidy();
    update();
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
