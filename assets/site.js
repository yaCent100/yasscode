(function(){
  var top=document.getElementById('top');
  if(top)addEventListener('scroll',function(){top.classList.toggle('scrolled',scrollY>8)},{passive:true});

  // automation demo on the home page
  var run=document.getElementById('run');
  if(run){
    var items=[].slice.call(run.querySelectorAll('.step, .doc, .result'));
    var timers=[];
    var reduce=matchMedia('(prefers-reduced-motion: reduce)');
    var showAll=function(){items.forEach(function(el){el.classList.add('on');if(el.classList.contains('step'))el.classList.add('done')})};
    var play=function(){
      timers.forEach(clearTimeout);timers=[];
      items.forEach(function(el){el.classList.remove('on','done')});
      if(reduce.matches){showAll();return}
      var t=300;
      items.forEach(function(el){
        timers.push(setTimeout(function(){el.classList.add('on')},t));
        if(el.classList.contains('step'))timers.push(setTimeout(function(){el.classList.add('done')},t+450));
        t+=el.classList.contains('doc')?700:650;
      });
    };
    document.getElementById('replay').addEventListener('click',play);
    if(reduce.addEventListener)reduce.addEventListener('change',function(){if(reduce.matches){timers.forEach(clearTimeout);showAll()}});
    if('IntersectionObserver' in window){
      var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){play();io.disconnect()}},{threshold:.35});
      io.observe(run);
    } else play();
  }

  // time-saved calculator
  var h=document.getElementById('h'),p=document.getElementById('p');
  if(h&&p){
    var calc=function(){
      var hours=h.value*p.value*46;
      document.getElementById('ho').textContent=h.value+' h';
      document.getElementById('po').textContent=p.value;
      document.getElementById('hours').textContent=hours.toLocaleString('fr-BE');
      document.getElementById('days').textContent=Math.round(hours/8).toLocaleString('fr-BE');
    };
    h.addEventListener('input',calc);p.addEventListener('input',calc);calc();
  }

  // filters on the tips page
  var filters=document.querySelector('.filters');
  if(filters){
    var posts=[].slice.call(document.querySelectorAll('.posts .post'));
    var feature=function(){
      var first=null;
      posts.forEach(function(el){el.classList.remove('featured');if(!first&&!el.hidden)first=el});
      if(first)first.classList.add('featured');
    };
    feature();
    filters.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;
      [].forEach.call(filters.querySelectorAll('button'),function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
      var c=b.getAttribute('data-cat');
      posts.forEach(function(el){el.hidden=!(c==='all'||el.getAttribute('data-cat')===c)});
      feature();
    });
  }
})();
