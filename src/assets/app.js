(function(){
 var $=function(i){return document.getElementById(i)};
 var cards=[].slice.call(document.querySelectorAll("#list .card"));
 if(!$("go")||!$("list"))return;
 function apply(){
  var d=$("fd").value,m=$("fm").value,r=$("fr").value,n=0;
  cards.forEach(function(c){
   var ok=(!d||c.dataset.d===d)&&(!m||c.dataset.m===m)&&(!r||(r==="4"?+c.dataset.r>=4:c.dataset.r===r));
   c.hidden=!ok;if(ok)n++;
  });
  $("cnt").textContent="Найдено: "+n;
  $("empty").hidden=n>0;
 }
 $("go").addEventListener("click",function(){apply();$("catalog").scrollIntoView()});
 ["fd","fm","fr"].forEach(function(i){$(i).addEventListener("change",apply)});
 apply();
})();

/* Звонок с компьютера: tel: там ничего не делает, поэтому копируем номер и показываем его */
(function(){
 var mobile=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(window.matchMedia&&matchMedia("(pointer:coarse)").matches);
 if(mobile)return;
 var t;
 function toast(num){
  var el=document.getElementById("phonetoast");
  if(!el){el=document.createElement("div");el.id="phonetoast";el.setAttribute("role","status");document.body.appendChild(el)}
  el.textContent="Наш телефон: "+num+" (номер скопирован)";
  el.className="show";clearTimeout(t);t=setTimeout(function(){el.className=""},7000);
 }
 document.addEventListener("click",function(e){
  var a=e.target.closest&&e.target.closest('a[href^="tel:"]');
  if(!a)return;
  e.preventDefault();
  var raw=a.getAttribute("href").replace("tel:","");
  var f=raw.length===13?raw.slice(0,3)+" ("+raw.slice(3,6)+") "+raw.slice(6,9)+"-"+raw.slice(9,11)+"-"+raw.slice(11,13):raw;
  try{navigator.clipboard.writeText(raw)}catch(x){}
  toast(f);
 });
})();

/* Галерея на странице квартиры: просмотр фото на весь экран, стрелки, свайп */
(function(){
 var links=[].slice.call(document.querySelectorAll(".gal a"));
 if(!links.length)return;
 var i=0,box=document.createElement("div");
 box.id="lb";box.hidden=true;
 box.innerHTML='<button class="lbx" type="button" aria-label="Закрыть">×</button><button class="lbp" type="button" aria-label="Назад">‹</button><img alt=""><button class="lbn" type="button" aria-label="Вперёд">›</button><div class="lbc"></div>';
 document.body.appendChild(box);
 var img=box.querySelector("img"),cnt=box.querySelector(".lbc");
 function show(n){i=(n+links.length)%links.length;img.src=links[i].href;img.alt=links[i].querySelector("img").alt;cnt.textContent=(i+1)+" / "+links.length}
 function open(n){show(n);box.hidden=false;document.body.style.overflow="hidden"}
 function close(){box.hidden=true;document.body.style.overflow=""}
 links.forEach(function(a,n){a.addEventListener("click",function(e){e.preventDefault();open(n)})});
 box.querySelector(".lbx").addEventListener("click",close);
 box.querySelector(".lbp").addEventListener("click",function(){show(i-1)});
 box.querySelector(".lbn").addEventListener("click",function(){show(i+1)});
 box.addEventListener("click",function(e){if(e.target===box)close()});
 document.addEventListener("keydown",function(e){if(box.hidden)return;if(e.key==="Escape")close();if(e.key==="ArrowLeft")show(i-1);if(e.key==="ArrowRight")show(i+1)});
 var x0=null;
 box.addEventListener("touchstart",function(e){x0=e.touches[0].clientX},{passive:true});
 box.addEventListener("touchend",function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)show(i+(dx<0?1:-1));x0=null});
 if(links.length<2){box.querySelector(".lbp").hidden=true;box.querySelector(".lbn").hidden=true}
})();

/* Форма заявки: отправляем без перезагрузки страницы и показываем понятный ответ прямо в форме */
(function(){
 var f=document.getElementById("zayavka");
 if(!f||!window.fetch||!window.FormData)return;
 var msg=document.getElementById("zayavka-msg"),btn=f.querySelector("button[type=submit]");
 var fields=[].slice.call(f.children).filter(function(el){return el!==msg&&el.tagName!=="INPUT"&&!el.hidden});
 var ERR="<b>Заявка не отправилась</b>Пожалуйста, попробуйте ещё раз или позвоните нам по телефону ниже.";
 function say(kind,html){msg.className="fmsg "+kind;msg.innerHTML=html;msg.hidden=false}
 function showFields(on){fields.forEach(function(el){el.hidden=!on})}
 f.addEventListener("submit",function(e){
  e.preventDefault();
  btn.disabled=true;say("wait","Отправляем заявку…");
  fetch(f.action,{method:"POST",body:new FormData(f),headers:{"X-Requested-With":"fetch"}})
   .then(function(r){return r.json()})
   .then(function(d){
    if(d&&d.ok){
     f.reset();showFields(false);
     say("ok","<b>Спасибо, заявка принята!</b>Мы свяжемся с вами в течение дня.<br><a href=\"#\" id=\"zayavka-again\">Отправить ещё одну заявку</a>");
     document.getElementById("zayavka-again").addEventListener("click",function(ev){ev.preventDefault();msg.hidden=true;showFields(true)});
    } else say("err",ERR);
   })
   .catch(function(){say("err",ERR)})
   .then(function(){btn.disabled=false;msg.scrollIntoView({block:"nearest",behavior:"smooth"})});
 });
})();
