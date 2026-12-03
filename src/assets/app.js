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
