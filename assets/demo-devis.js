(function(){
  // Tarifs fictifs de démonstration
  var TARIFS = {
    peinture:  {label:"Peinture murs et plafonds", prix:25},
    carrelage: {label:"Pose de carrelage",         prix:55},
    parquet:   {label:"Pose de parquet",           prix:45},
    isolation: {label:"Isolation intérieure",      prix:35}
  };
  var DEPLACEMENT = 60, DECHETS = 150, URGENCE = 0.15, TVA = 0.21;

  var form = document.getElementById('form');
  if(!form) return;
  var go = document.getElementById('go');
  var steps = [].slice.call(document.querySelectorAll('#pipe li'));
  var chrono = document.getElementById('chrono');
  var result = document.getElementById('result');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function eur(n){ return n.toLocaleString('fr-BE',{style:'currency',currency:'EUR'}); }
  function pdfText(s){ return String(s).replace(/[\u202f\u00a0]/g,' ').replace(/²/g,'2').replace(/ · /g,' - ').replace(/·/g,'-'); }
  function wait(ms){ return new Promise(function(r){ setTimeout(r, reduce ? 0 : ms); }); }
  function el(tag, cls, text){ var e=document.createElement(tag); if(cls)e.className=cls; if(text!=null)e.textContent=text; return e; }

  function compute(d){
    var t = TARIFS[d.travaux];
    var lines = [{desc: t.label + " (" + d.surface + " m² × " + eur(t.prix) + ")", amount: d.surface * t.prix}];
    lines.push({desc:"Déplacement (" + d.commune + ")", amount: DEPLACEMENT});
    if(d.dechets) lines.push({desc:"Évacuation des déchets", amount: DECHETS});
    var sub = lines.reduce(function(s,l){return s+l.amount},0);
    if(d.urgent) lines.push({desc:"Intervention urgente (+15 %)", amount: Math.round(sub*URGENCE*100)/100});
    var ht = lines.reduce(function(s,l){return s+l.amount},0);
    var tva = Math.round(ht*TVA*100)/100;
    return {lines:lines, ht:ht, tva:tva, ttc:Math.round((ht+tva)*100)/100};
  }

  function makePdf(d, q, num, today, until){
    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({unit:"mm", format:"a4"});
    var x = 20, y = 24;
    doc.setFont("helvetica","bold"); doc.setFontSize(18); doc.text("Rénovation Démo", x, y);
    doc.setFont("helvetica","normal"); doc.setFontSize(9); doc.setTextColor(110);
    doc.text(pdfText("Entreprise fictive · exemple généré automatiquement par yasscode.be"), x, y+6);
    doc.setTextColor(20); doc.setFontSize(12); doc.setFont("helvetica","bold");
    doc.text("DEVIS " + num, 190, y, {align:"right"});
    doc.setFont("helvetica","normal"); doc.setFontSize(10);
    doc.text("Date : " + today, 190, y+6, {align:"right"});
    doc.text("Valable jusqu'au " + until, 190, y+11, {align:"right"});
    y += 26;
    doc.setFont("helvetica","bold"); doc.text("Client", x, y);
    doc.setFont("helvetica","normal"); doc.text(pdfText(d.nom) + " · " + d.commune, x, y+6);
    y += 18;
    doc.setDrawColor(20); doc.setLineWidth(.5); doc.line(x, y, 190, y);
    doc.setFont("helvetica","bold"); doc.text("Description", x, y+6); doc.text("Montant HTVA", 190, y+6, {align:"right"});
    doc.setLineWidth(.2); doc.line(x, y+9, 190, y+9);
    y += 16; doc.setFont("helvetica","normal");
    q.lines.forEach(function(l){
      doc.text(pdfText(l.desc), x, y);
      doc.text(pdfText(eur(l.amount)), 190, y, {align:"right"});
      y += 8;
    });
    doc.line(110, y, 190, y); y += 7;
    doc.text("Total HTVA", 150, y, {align:"right"}); doc.text(pdfText(eur(q.ht)), 190, y, {align:"right"}); y += 7;
    doc.text("TVA 21 %", 150, y, {align:"right"}); doc.text(pdfText(eur(q.tva)), 190, y, {align:"right"}); y += 9;
    doc.setFont("helvetica","bold"); doc.setFontSize(13);
    doc.text("Total TVAC", 150, y, {align:"right"}); doc.text(pdfText(eur(q.ttc)), 190, y, {align:"right"});
    doc.setFont("helvetica","normal"); doc.setFontSize(8.5); doc.setTextColor(110);
    doc.text("Document de démonstration, sans valeur commerciale. Tarifs et entreprise fictifs.", x, 280);
    return doc;
  }

  function render(d, q, num, today, until, pdfUrl){
    result.textContent = '';
    var paper = el('div','paper');
    var ph = el('div','ph');
    var left = el('div'); left.appendChild(el('b',null,'Rénovation Démo')); left.appendChild(el('span',null,'Entreprise fictive'));
    var right = el('div'); right.style.textAlign='right'; right.appendChild(el('b',null,'Devis ' + num)); right.appendChild(el('span',null, today + ' · valable 30 jours'));
    ph.appendChild(left); ph.appendChild(right); paper.appendChild(ph);
    var who = el('div'); who.appendChild(el('strong',null,'Client : ')); who.appendChild(document.createTextNode(d.nom + ' · ' + d.commune));
    paper.appendChild(who);
    var tbl = el('table'); var thead = el('thead'); var trh = el('tr');
    trh.appendChild(el('th',null,'Description')); trh.appendChild(el('th','n','Montant HTVA')); thead.appendChild(trh); tbl.appendChild(thead);
    var tb = el('tbody');
    q.lines.forEach(function(l){ var tr=el('tr'); tr.appendChild(el('td',null,l.desc)); tr.appendChild(el('td','n',eur(l.amount))); tb.appendChild(tr); });
    tbl.appendChild(tb); paper.appendChild(tbl);
    var tot = el('div','tot');
    tot.appendChild(el('div',null,'Total HTVA : ' + eur(q.ht)));
    tot.appendChild(el('div',null,'TVA 21 % : ' + eur(q.tva)));
    tot.appendChild(el('div','big2','Total TVAC : ' + eur(q.ttc)));
    paper.appendChild(tot);
    paper.appendChild(el('p','foot','Document de démonstration, tarifs fictifs.'));
    result.appendChild(paper);

    var acts = el('div','acts');
    var dl = el('a','btn btn-go','Télécharger le PDF'); dl.href = pdfUrl; dl.download = 'devis-' + num + '.pdf';
    var again = el('button','btn btn-line','Refaire une demande'); again.type='button';
    again.addEventListener('click', function(){ document.getElementById('nom').focus(); });
    acts.appendChild(dl); acts.appendChild(again); result.appendChild(acts);

    var mail = el('div','mail');
    var mh = el('div','mh');
    mh.appendChild(el('span',null,'À : ' + d.nom));
    mh.appendChild(el('span',null,'Objet : Votre devis ' + num + ' (' + TARIFS[d.travaux].label.toLowerCase() + ')'));
    mail.appendChild(mh);
    var first = d.nom.split(' ')[0] || d.nom;
    mail.appendChild(el('p',null,'Bonjour ' + first + ','));
    mail.appendChild(el('p',null,'Merci pour votre demande. Vous trouverez votre devis en pièce jointe, pour un total de ' + eur(q.ttc) + ' TVAC.'));
    mail.appendChild(el('p',null,'Pour l\'accepter, il suffit de répondre « OK » à cet e-mail. Sans réponse de votre part, nous vous recontacterons dans 3 jours.'));
    mail.appendChild(el('p',null,'Rénovation Démo'));
    result.appendChild(mail);
  }

  var lastUrl = null;
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var surface = parseInt(document.getElementById('surface').value, 10);
    var nom = document.getElementById('nom').value.trim().slice(0, 60);
    if(!nom){ document.getElementById('nom').focus(); return; }
    if(!(surface >= 1 && surface <= 500)){ document.getElementById('surface').focus(); return; }
    var d = {
      nom: nom, surface: surface,
      travaux: document.getElementById('travaux').value,
      commune: document.getElementById('commune').value,
      dechets: document.getElementById('dechets').checked,
      urgent: document.getElementById('urgent').checked
    };
    go.disabled = true;
    if(window.innerWidth < 960){ document.getElementById('out-title').scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block:'start'}); }
    steps.forEach(function(s){ s.className=''; s.querySelector('time').textContent=''; });
    result.innerHTML = '<p class="empty">Traitement de la demande…</p>';
    var t0 = performance.now();
    var tick = setInterval(function(){ chrono.textContent = ((performance.now()-t0)/1000).toFixed(1).replace('.',',') + ' s'; }, 50);
    function stamp(i){ steps[i].className='done'; steps[i].querySelector('time').textContent = '+' + ((performance.now()-t0)/1000).toFixed(1).replace('.',',') + ' s'; }

    var q, num, today, until, pdfUrl;
    Promise.resolve()
      .then(function(){ steps[0].className='on'; return wait(300); }).then(function(){ stamp(0);
        steps[1].className='on'; return wait(350); }).then(function(){ stamp(1);
        steps[2].className='on'; q = compute(d); return wait(350); }).then(function(){ stamp(2);
        steps[3].className='on';
        var now = new Date(), end = new Date(now.getTime() + 30*864e5);
        num = 'D-' + now.getFullYear() + '-' + String(Math.floor(100 + Math.random()*900));
        today = now.toLocaleDateString('fr-BE'); until = end.toLocaleDateString('fr-BE');
        var doc = makePdf(d, q, num, today, until);
        if(lastUrl) URL.revokeObjectURL(lastUrl);
        pdfUrl = lastUrl = URL.createObjectURL(doc.output('blob'));
        return wait(400); }).then(function(){ stamp(3);
        steps[4].className='on'; return wait(300); }).then(function(){ stamp(4);
        clearInterval(tick);
        chrono.textContent = ((performance.now()-t0)/1000).toFixed(1).replace('.',',') + ' s';
        render(d, q, num, today, until, pdfUrl);
        go.disabled = false;
      })
      .catch(function(err){
        clearInterval(tick); go.disabled = false;
        result.innerHTML = '<p class="empty">Oups, la démo a rencontré un problème. Recharge la page et réessaie.</p>';
        if(window.console) console.error(err);
      });
  });
})();
