(function(){
  // Cost calculator in the "RAG or long context" guide. Input tokens only.
  var form = document.getElementById('costForm');
  if (!form) return;

  function value(id){ return Math.max(0, Number(document.getElementById(id).value) || 0); }

  function show(id, dollars){
    document.getElementById(id).textContent = dollars.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  }

  function update(){
    var millionsOfDocs = value('costDocs') * value('costQuestions') / 1e6;
    var millionsOfPieces = value('costPieces') * value('costQuestions') / 1e6;
    show('costFull', millionsOfDocs * value('costInput'));
    show('costBest', millionsOfDocs * value('costCached'));
    show('costSearch', millionsOfPieces * value('costInput'));
  }

  form.addEventListener('input', update);
  update();
})();
