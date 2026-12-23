(function(){
  // Live date checker in the "Write a regex with AI" guide. Runs both of the
  // guide's patterns, and the calendar check, on whatever the reader types.
  var input = document.getElementById('tryDate');
  if (!input) return;

  var FIRST = /^\d{4}-\d{2}-\d{2}$/;
  var FIXED = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

  function isRealDate(text){
    var date = new Date(text + 'T00:00:00Z');
    return !isNaN(date) && date.toISOString().slice(0, 10) === text;
  }

  var samples = document.querySelectorAll('[data-date]');

  function show(id, accepts, real){
    var el = document.getElementById(id);
    el.textContent = !accepts ? 'Rejects it' : real ? 'Accepts it' : 'Accepts it, wrongly';
    el.classList.toggle('wrong', accepts !== real);
  }

  function check(){
    var text = input.value.trim();
    var real = FIXED.test(text) && isRealDate(text);
    show('resFirst', FIRST.test(text), real);
    show('resFixed', FIXED.test(text), real);
    show('resReal', real, real);
    samples.forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.date === text ? 'true' : 'false'); });
  }

  input.addEventListener('input', check);
  samples.forEach(function(b){
    b.addEventListener('click', function(){ input.value = b.dataset.date; check(); });
  });
  check();
})();
