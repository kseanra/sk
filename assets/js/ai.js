(function(){
  // Shared behaviour for the homepage, the AI guides and the prompts page.
  // Each part does nothing when its elements are not on the page.

  // ---- copy buttons: data-copy holds the id of the element to copy ----
  document.querySelectorAll('[data-copy]').forEach(function(btn){
    var label = btn.textContent;
    var timer;
    function show(message){
      btn.textContent = message;
      clearTimeout(timer);
      timer = setTimeout(function(){ btn.textContent = label; }, 1800);
    }
    btn.addEventListener('click', function(){
      var text = document.getElementById(btn.dataset.copy).textContent;
      if (!navigator.clipboard){ show('Select it to copy'); return; }
      navigator.clipboard.writeText(text).then(
        function(){ show('Copied'); },
        function(){ show('Select it to copy'); }
      );
    });
  });

  // ---- homepage: guide shelf arrows ----
  var shelf = document.getElementById('guideShelf');
  if (shelf){
    document.querySelectorAll('[data-shelf]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        shelf.scrollBy({left: Number(btn.dataset.shelf) * 640, behavior: calm ? 'auto' : 'smooth'});
      });
    });
  }

  // Marks one button in a group as chosen.
  function press(buttons, chosen){
    buttons.forEach(function(b){ b.setAttribute('aria-pressed', b === chosen ? 'true' : 'false'); });
  }

  // ---- homepage: prompt tabs ----
  var tabs = document.querySelectorAll('[data-prompt]');
  tabs.forEach(function(tab){
    tab.addEventListener('click', function(){
      press(tabs, tab);
      document.getElementById('homePrompt').textContent = tab.dataset.prompt;
    });
  });

  // ---- prompts page: builder ----
  var job = document.getElementById('job');
  if (job){
    var must = document.getElementById('must');
    var shape = document.getElementById('shape');
    var built = document.getElementById('built');
    var tip = document.getElementById('builtTip');
    var SHAPES = {
      code: 'Give me the code first, then explain it in a few short lines.',
      steps: 'Give me numbered steps. Put one action in each step.',
      table: 'Give me a table. Leave a cell blank if you do not know.',
      short: 'Give me five short points, most important first.'
    };
    var build = function(){
      var want = job.value.trim().replace(/[.\s]+$/, '') || '[What you want]';
      var rules = must.value.trim();
      built.textContent = want + (/[?!]$/.test(want) ? '' : '.') + '\n\n' +
        (rules ? 'These things must be true: ' + rules + '\n\n' : '') +
        SHAPES[shape.value] +
        '\n\nIf anything is unclear, ask me before you start. If you are unsure of something, say so.';
      tip.textContent = rules ? 'Clear limits. Better answers.' : 'What must never happen?';
    };
    job.form.addEventListener('submit', function(e){ e.preventDefault(); });
    [job, must, shape].forEach(function(field){ field.addEventListener('input', build); });
    build();
  }

  // ---- news page: open an earlier question when a link points to it ----
  function openLinked(){
    var target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (target && target.tagName === 'DETAILS'){
      target.open = true;
      target.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', openLinked);
  openLinked();

  // ---- news page: topic filter ----
  var topics = document.querySelectorAll('[data-news]');
  topics.forEach(function(btn){
    btn.addEventListener('click', function(){
      var topic = btn.dataset.news;
      press(topics, btn);
      document.querySelectorAll('.update').forEach(function(update){
        var shown = 0;
        update.querySelectorAll('.story').forEach(function(story){
          var match = topic === 'all' || story.dataset.topic === topic;
          story.classList.toggle('hidden', !match);
          if (match) shown++;
        });
        update.classList.toggle('hidden', shown === 0);
      });
    });
  });

  // ---- prompts page: search and filter ----
  var find = document.getElementById('findPrompt');
  if (find){
    var cards = document.querySelectorAll('.prompt-card');
    var filters = document.querySelectorAll('[data-filter]');
    var empty = document.getElementById('noPrompts');
    var kind = 'All';
    var apply = function(){
      var term = find.value.trim().toLowerCase();
      var visible = 0;
      cards.forEach(function(card){
        var text = (card.querySelector('h3').textContent + ' ' + card.querySelector('p').textContent).toLowerCase();
        var match = (kind === 'All' || card.dataset.kind === kind) && text.indexOf(term) !== -1;
        card.classList.toggle('hidden', !match);
        if (match) visible++;
      });
      empty.classList.toggle('hidden', visible !== 0);
    };
    find.addEventListener('input', apply);
    filters.forEach(function(btn){
      btn.addEventListener('click', function(){
        kind = btn.dataset.filter;
        press(filters, btn);
        apply();
      });
    });
    apply();
  }
})();
