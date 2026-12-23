(function(){
  // Google Analytics — one loader here means no page has to include it directly.
  var gaLoader = document.createElement('script');
  gaLoader.src = '/assets/js/analytics.js';
  document.head.appendChild(gaLoader);

  // AdSense — only pushes into ad slots that actually have a rendered width,
  // avoiding "No slot size for availableWidth=0" when .ad-rail is display:none
  // (below the 1100px breakpoint where the sidebar rail is hidden).
  var adsLoader = document.createElement('script');
  adsLoader.src = '/assets/js/ads.js';
  document.head.appendChild(adsLoader);

  var SECTIONS = [
    {label:'AI Guides',    href:'/ai-guides/'},
    {label:'AI News',      href:'/ai-news/'},
    {label:'Prompts',      href:'/prompts/'},
    {label:'Tools',        href:'/tools/'},
    {label:'Fix an Error', href:'/errors/'}
  ];

  function isActive(path, href){
    if (href === '/') return path === '/' || path === '/index.html';
    return path.indexOf(href) === 0;
  }

  function buildHeader(){
    var path = window.location.pathname;
    var navHtml = SECTIONS.map(function(s){
      var cls = isActive(path, s.href) ? ' class="active" aria-current="true"' : '';
      return '<a href="' + s.href + '"' + cls + '>' + s.label + '</a>';
    }).join('');

    return (
      '<header class="site-header"><div class="site-header-in">' +
        '<a class="brand" href="/" aria-label="Aisk home">' +
          '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 100 100"><rect width="100" height="100" rx="24" fill="#1d1d1f"/><path d="M50 22c-17 0-30 11-30 25 0 8 4 15 11 19l-3 13 15-8c2 .4 4.5 .6 7 .6 17 0 30-11 30-25S67 22 50 22z" fill="#fff"/><circle cx="50" cy="47" r="7" fill="#0071e3"/></svg>' +
          '<span><b>ai</b>sk</span>' +
        '</a>' +
        '<nav class="primary-nav" aria-label="Main">' + navHtml + '</nav>' +
        '<div class="site-search">' +
          '<label class="sr-only" for="siteSearch">Search the site</label>' +
          '<input type="text" id="siteSearch" placeholder="Search" autocomplete="off">' +
          '<div class="search-results hidden" id="siteSearchResults"></div>' +
        '</div>' +
      '</div></header>'
    );
  }

  function buildFooter(){
    return (
      '<footer class="site-footer">' +
        '<span>Aisk: practical AI guides, with free tools to get the job done.</span>' +
        '<span class="foot-links">' +
          '<a href="/guides/">Cheat sheets</a>' +
          '<a href="/about/">About</a>' +
          '<a href="/contact/">Contact</a>' +
          '<a href="/privacy/">Privacy</a>' +
          '<a href="/terms/">Terms</a>' +
          '<a href="/cookie-policy/">Cookies</a>' +
        '</span>' +
      '</footer>'
    );
  }

  function mount(id, html){
    var el = document.getElementById(id);
    if (el) el.outerHTML = html;
  }

  mount('site-header', buildHeader());
  mount('site-footer', buildFooter());

  // ---- sitewide search dropdown (uses SITE_INDEX from site-search.js) ----
  var input = document.getElementById('siteSearch');
  var results = document.getElementById('siteSearchResults');
  if (input && results && window.SITE_INDEX){
    var activeIdx = -1;
    var currentMatches = [];
    // Suggestions shown when the search box is focused but still empty, so a
    // developer sees useful shortcuts immediately instead of a blank dropdown.
    var POPULAR = window.SITE_INDEX.filter(function(item){ return item.popular; }).slice(0, 6);

    function renderMatches(matches, label, emptyMessage){
      currentMatches = matches;
      if (!matches.length){
        results.innerHTML = '<div class="r-empty">' + emptyMessage + '</div>';
      } else {
        var head = label ? '<div class="r-section-label">' + label + '</div>' : '';
        results.innerHTML = head + matches.map(function(item, i){
          return '<a href="' + item.url + '" data-idx="' + i + '"><span class="r-cat">' + item.category + '</span><span>' + item.title + '</span></a>';
        }).join('');
      }
      activeIdx = -1;
      results.classList.remove('hidden');
    }

    function render(term){
      if (!term){
        if (!POPULAR.length){
          results.classList.add('hidden');
          results.innerHTML = '';
          activeIdx = -1;
          return;
        }
        renderMatches(POPULAR, 'Popular', 'no matches');
        return;
      }
      var t = term.toLowerCase();
      var matches = window.SITE_INDEX.filter(function(item){
        return (item.title + ' ' + item.keywords + ' ' + item.category).toLowerCase().indexOf(t) !== -1;
      }).slice(0, 8);
      renderMatches(matches, null, 'no matches for "' + term + '"');
    }

    input.addEventListener('input', function(){ render(input.value.trim()); });
    input.addEventListener('focus', function(){ render(input.value.trim()); });

    input.addEventListener('keydown', function(e){
      var links = results.querySelectorAll('a');
      if (!links.length) return;
      if (e.key === 'ArrowDown'){
        e.preventDefault();
        activeIdx = Math.min(activeIdx + 1, links.length - 1);
      } else if (e.key === 'ArrowUp'){
        e.preventDefault();
        activeIdx = Math.max(activeIdx - 1, 0);
      } else if (e.key === 'Enter'){
        if (activeIdx >= 0 && links[activeIdx]){
          window.location.href = links[activeIdx].getAttribute('href');
        }
        return;
      } else {
        return;
      }
      links.forEach(function(l, i){ l.classList.toggle('active-result', i === activeIdx); });
    });

    document.addEventListener('click', function(e){
      if (e.target !== input && !results.contains(e.target)){
        results.classList.add('hidden');
      }
    });

    document.addEventListener('keydown', function(e){
      // Leave "/" alone while someone is typing in a tool, a filter or a form.
      if (e.key === '/' && !e.target.closest('input, textarea, select')){
        e.preventDefault();
        input.focus();
      }
    });
  }
})();
