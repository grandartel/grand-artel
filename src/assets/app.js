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
