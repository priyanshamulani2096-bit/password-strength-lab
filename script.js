(function(){
  'use strict';
  var $ = function(id){return document.getElementById(id)};
  var COMMON = ['password','123456','12345678','123456789','qwerty','abc123','letmein','welcome','admin','iloveyou',
    'monkey','dragon','football','login','princess','sunshine','master','shadow','passw0rd','india123','hello123','qwerty123','111111','000000'];
  var RUNS = ['abcdefghijklmnopqrstuvwxyz','0123456789','qwertyuiop','asdfghjkl','zxcvbnm'];
  var SPEEDS = [
    {name:'Online login (100 guesses/hour)', rate:100/3600},
    {name:'Offline attack, fast hash (10 billion/s)', rate:1e10},
    {name:'GPU cluster (1 trillion/s)', rate:1e12}
  ];
  var LEVELS = ['Very weak','Weak','Fair','Strong','Very strong'];

  function pool(p){
    var n=0;
    if(/[a-z]/.test(p)) n+=26;
    if(/[A-Z]/.test(p)) n+=26;
    if(/[0-9]/.test(p)) n+=10;
    if(/[^A-Za-z0-9]/.test(p)) n+=33;
    return n;
  }
  function findRuns(p){
    var s=p.toLowerCase(), count=0, i, j, seq, k;
    for(i=0;i<RUNS.length;i++){
      seq=RUNS[i];
      for(j=0;j<=seq.length-3;j++){
        k=seq.substr(j,3);
        if(s.indexOf(k)!==-1||s.indexOf(k.split('').reverse().join(''))!==-1) count++;
      }
    }
    return count;
  }
  function analyze(p){
    var res={bits:0,checks:[],tips:[]};
    if(!p){return res;}
    var lower=p.toLowerCase();
    var common=COMMON.some(function(w){return lower===w||lower.replace(/[^a-z0-9]/g,'')===w});
    var hasLow=/[a-z]/.test(p), hasUp=/[A-Z]/.test(p), hasNum=/[0-9]/.test(p), hasSym=/[^A-Za-z0-9]/.test(p);
    var repeats=/(.)\1{2,}/.test(p);
    var runs=findRuns(p);
    var endsYear=/(19|20)\d\d[^A-Za-z]{0,2}$/.test(p) || /\d{1,4}[!@#$%.]?$/.test(p) && p.replace(/\d+[!@#$%.]?$/,'').length>0 && /^[A-Za-z]+\d{1,4}[!@#$%.]?$/.test(p);
    var unique=new Set(p.split('')).size;

    var bits=p.length*Math.log2(Math.max(pool(p),2));
    if(repeats) bits-=Math.min(10,p.length*0.8);
    if(runs) bits-=Math.min(18,runs*7);
    if(endsYear) bits-=8;
    if(unique<p.length/2) bits-=6;
    if(common) bits=Math.min(bits,12);
    res.bits=Math.max(0,bits);

    res.checks=[
      {ok:p.length>=12,text:p.length+' characters '+(p.length>=12?'(12 or more is a good baseline)':'(aim for at least 12)')},
      {ok:hasLow&&hasUp,text:'Mixes upper and lower case'},
      {ok:hasNum,text:'Includes numbers'},
      {ok:hasSym,text:'Includes symbols'},
      {ok:!common,text:common?'Matches a very common password':'Not a well-known common password'},
      {ok:!runs,text:runs?'Contains a keyboard or alphabet run (like “abc” or “123”)':'No obvious keyboard or alphabet runs'},
      {ok:!repeats,text:repeats?'Repeats the same character three or more times':'No long repeated characters'},
      {ok:!endsYear,text:endsYear?'Ends with a predictable number or year':'No predictable number or year ending'}
    ];
    if(p.length<12) res.tips.push('Make it longer. Each extra character multiplies the work for an attacker, and length beats complexity.');
    if(!(hasLow&&hasUp&&hasNum&&hasSym)) res.tips.push('Add the character types you’re missing, but only after you’ve reached a good length.');
    if(common) res.tips.push('Avoid well-known passwords entirely. Attackers try these first.');
    if(runs) res.tips.push('Break up keyboard and alphabet runs. They are in every cracking wordlist.');
    if(repeats) res.tips.push('Replace repeated characters with unrelated ones.');
    if(endsYear) res.tips.push('Don’t finish with a year or short number. “Word + 2024!” is a pattern attackers expect.');
    if(!res.tips.length) res.tips.push('This looks solid. Use it for one account only and store it in a password manager.');
    return res;
  }
  function level(b){return b<28?0:b<40?1:b<60?2:b<80?3:4;}
  function fmt(sec){
    if(sec<1) return 'instantly';
    var u=[['year',31557600],['day',86400],['hour',3600],['minute',60],['second',1]];
    if(sec>=31557600*1e9) return 'longer than the age of the universe';
    for(var i=0;i<u.length;i++){
      var v=sec/u[i][1];
      if(v>=1){
        v=Math.floor(v);
        var s=v>=1e6?v.toExponential(1).replace('e+',' × 10^'):v.toLocaleString('en-US');
        return s+' '+u[i][0]+(v===1?'':'s');
      }
    }
    return 'instantly';
  }
  function render(){
    var p=$('pw').value, r=analyze(p), lv=level(r.bits), bars=$('meter').children, i;
    for(i=0;i<5;i++) bars[i].style.background = (p && i<=lv)? 'var(--s'+lv+')' : '';
    $('verdictText').textContent = p? LEVELS[lv] : 'Waiting for input';
    $('verdictText').style.color = p? 'var(--s'+lv+')' : '';
    $('bits').textContent = Math.round(r.bits)+' bits of entropy';
    var t=$('times'); t.innerHTML='';
    SPEEDS.forEach(function(s){
      var tr=document.createElement('tr'), a=document.createElement('td'), b=document.createElement('td');
      a.textContent=s.name;
      b.textContent = p? fmt(Math.pow(2,r.bits)/2/s.rate) : '—';
      tr.appendChild(a); tr.appendChild(b); t.appendChild(tr);
    });
    var c=$('checks'); c.innerHTML='';
    if(!p){var li=document.createElement('li'); li.textContent='Results appear as you type.'; c.appendChild(li);}
    r.checks.forEach(function(ck){
      var li=document.createElement('li'), m=document.createElement('span'), tx=document.createElement('span');
      li.className=ck.ok?'ok':'bad'; m.className='mark'; m.setAttribute('aria-hidden','true');
      m.textContent=ck.ok?'✓':'!'; tx.textContent=ck.text;
      var sr=document.createElement('span'); sr.className='sr'; sr.textContent=ck.ok?'Pass: ':'Issue: ';
      li.appendChild(m); li.appendChild(sr); li.appendChild(tx); c.appendChild(li);
    });
    var tp=$('tips'); tp.innerHTML='';
    (p? r.tips : ['Start typing to get suggestions.']).forEach(function(x){
      var li=document.createElement('li'); li.textContent=x; tp.appendChild(li);
    });
  }

  /* Generator using the browser's cryptographic random source */
  function randInt(max){
    var buf=new Uint32Array(1), limit=Math.floor(4294967296/max)*max;
    do{ crypto.getRandomValues(buf); }while(buf[0]>=limit);
    return buf[0]%max;
  }
  function generate(){
    var sets=[];
    if($('oLow').checked) sets.push('abcdefghijkmnopqrstuvwxyz');
    if($('oUp').checked) sets.push('ABCDEFGHJKLMNPQRSTUVWXYZ');
    if($('oNum').checked) sets.push('23456789');
    if($('oSym').checked) sets.push('!@#$%^&*()-_=+?');
    if(!sets.length){ $('genOut').textContent='Choose at least one character type.'; return ''; }
    var len=Math.max(+$('len').value, sets.length), all=sets.join(''), out=[], i;
    sets.forEach(function(s){ out.push(s[randInt(s.length)]); });
    while(out.length<len) out.push(all[randInt(all.length)]);
    for(i=out.length-1;i>0;i--){ var j=randInt(i+1), t=out[i]; out[i]=out[j]; out[j]=t; }
    var pw=out.join('');
    $('genOut').textContent=pw; $('copied').textContent='';
    return pw;
  }

  $('pw').addEventListener('input',render);
  $('toggle').addEventListener('click',function(){
    var f=$('pw'), show=f.type==='password';
    f.type=show?'text':'password'; this.textContent=show?'Hide':'Show'; this.setAttribute('aria-pressed',String(show));
  });
  $('len').addEventListener('input',function(){ $('lenOut').textContent=this.value; });
  $('gen').addEventListener('click',generate);
  $('copy').addEventListener('click',function(){
    var v=$('genOut').textContent; if(!v||v.indexOf('Choose')===0) return;
    var done=function(ok){ $('copied').textContent= ok?'Copied to clipboard.':'Copy blocked. Select the text and copy it manually.'; };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(v).then(function(){done(true)},function(){done(false)}); }
    else done(false);
  });
  $('test').addEventListener('click',function(){
    var v=$('genOut').textContent; if(!v||v.indexOf('Choose')===0) return;
    $('pw').value=v; render(); $('pw').focus();
  });
  $('themeBtn').addEventListener('click',function(){
    var root=document.documentElement, dark=getComputedStyle(root).colorScheme==='dark';
    root.setAttribute('data-theme',dark?'light':'dark');
  });
  generate(); render();
})();
