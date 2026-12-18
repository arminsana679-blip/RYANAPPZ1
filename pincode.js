// 🔒 Pincode voor Kaartje, Boek, Krant en Muismat. Elke keer als je de pagina opent, vraagt hij de code.
(function(){
  var CODE='2580';
  var st=document.createElement('style');st.id='pinVerberg';
  st.textContent='body>*:not(#pinLaag){visibility:hidden!important}';
  document.head.appendChild(st);
  function bouw(){
    var d=document.createElement('div');d.id='pinLaag';
    d.innerHTML='<style>#pinLaag{position:fixed;inset:0;z-index:2147483647;background:#0b1220;display:flex;align-items:center;justify-content:center;font-family:-apple-system,system-ui,Segoe UI,Arial,sans-serif;color:#fff}'+
      '#pinLaag .pk{background:#111a2e;border:1px solid #24324f;border-radius:18px;padding:26px 22px;width:min(320px,90vw);text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.5)}'+
      '#pinLaag h2{margin:0 0 6px;font-size:20px}#pinLaag p{margin:0 0 14px;color:#94a3b8;font-size:14px}'+
      '#pinLaag input{width:100%;box-sizing:border-box;font-size:28px;letter-spacing:12px;text-align:center;padding:10px;border-radius:12px;border:1px solid #334155;background:#0b1220;color:#fff;outline:none}'+
      '#pinLaag button{margin-top:12px;width:100%;padding:12px;border:0;border-radius:12px;background:#0a84ff;color:#fff;font-size:16px;font-weight:700;cursor:pointer}'+
      '#pinLaag a{display:inline-block;margin-top:12px;color:#94a3b8;font-size:13px;text-decoration:none}#pinLaag .fout{color:#f87171;min-height:18px;margin-top:8px;font-size:13px}</style>'+
      '<form class="pk" autocomplete="off"><h2>🔒 Pincode</h2><p>Voer de pincode in om verder te gaan.</p>'+
      '<input id="pinIn" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="••••">'+
      '<div class="fout" id="pinFout"></div><button type="submit">Open</button><br><a href="index.html">← Terug naar de app</a></form>';
    document.body.appendChild(d);
    var inp=d.querySelector('#pinIn'),fout=d.querySelector('#pinFout');
    function check(){
      if(inp.value===CODE){d.remove();st.remove();}
      else{fout.textContent='❌ Verkeerde code, probeer opnieuw.';inp.value='';inp.focus();}
    }
    d.querySelector('form').addEventListener('submit',function(e){e.preventDefault();check();});
    inp.addEventListener('input',function(){fout.textContent='';if(inp.value.length===4)check();});
    setTimeout(function(){inp.focus();},50);
  }
  if(document.body)bouw();else document.addEventListener('DOMContentLoaded',bouw);
})();
