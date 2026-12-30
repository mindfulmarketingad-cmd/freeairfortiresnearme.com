/** Tiny client script: iOS/iPadOS directions open Apple Maps; mobile stays in the same tab. */
export const DIRECTIONS_SCRIPT = `(function(){
function appleDevice(){
  var ua=navigator.userAgent||"";
  return /iPad|iPhone|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
}
function mobileDevice(){
  var ua=navigator.userAgent||"";
  return appleDevice()||/Android|Mobile/i.test(ua);
}
function appleHref(el){
  var lat=el.getAttribute("data-lat");
  var lng=el.getAttribute("data-lng");
  var dest="";
  if(lat&&lng) dest=lat+","+lng;
  else {
    var address=el.getAttribute("data-address");
    if(address) dest=encodeURIComponent(address);
  }
  if(!dest) return "";
  var href="https://maps.apple.com/?daddr="+dest;
  var name=el.getAttribute("data-name");
  if(name) href+="&q="+encodeURIComponent(name);
  return href;
}
function apply(el){
  if(!el||!el.getAttribute) return;
  if(appleDevice()){
    var href=appleHref(el);
    if(href) el.setAttribute("href",href);
  }
  if(mobileDevice()){
    el.removeAttribute("target");
  } else {
    el.setAttribute("target","_blank");
    el.setAttribute("rel","noopener noreferrer");
  }
}
function scan(root){
  if(!root||!root.querySelectorAll) return;
  var links=root.querySelectorAll("a[data-directions]");
  for(var i=0;i<links.length;i++) apply(links[i]);
}
scan(document);
document.addEventListener("click",function(event){
  var node=event.target;
  var el=node&&node.closest?node.closest("a[data-directions]"):null;
  if(el) apply(el);
},true);
if(window.MutationObserver){
  new MutationObserver(function(mutations){
    for(var i=0;i<mutations.length;i++){
      var added=mutations[i].addedNodes;
      for(var j=0;j<added.length;j++){
        var node=added[j];
        if(!node||node.nodeType!==1) continue;
        if(node.matches&&node.matches("a[data-directions]")) apply(node);
        scan(node);
      }
    }
  }).observe(document.documentElement,{childList:true,subtree:true});
}
})();`;
