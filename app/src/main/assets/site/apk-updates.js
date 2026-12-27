/* Native code owns every network request, signature check, and activation.
 * A web page cannot provide a URL, key, filename or release version. */
(function(){
 function panel(){
  const status=document.querySelector('#south-update-status'),b=document.querySelector('[data-south-update-check]'),version=document.querySelector('#south-update-version');
  if(!status||!b||!version)return;
  const bridge=window.SouthUpdates;
  if(!bridge){status.textContent='浏览器预览随发布更新；安装版支持软件内更新。';b.hidden=true;return;}
  try{
   const state=JSON.parse(bridge.status());
   status.textContent=String(state.message||'等待检查更新');
   version.textContent='内容版本 '+state.revision+(state.downloaded>0?' · 仅下载 '+state.downloaded+' 个变化资源':'');
   b.hidden=!state.configured;b.disabled=!!state.checking;b.textContent=state.checking?'正在检查':'检查更新';
  }catch{status.textContent='更新暂不可用，继续使用当前版本';b.hidden=true;}
 }
 let announced=0;
 function onUpdate(){
   panel();
   try{
    const state=JSON.parse(window.SouthUpdates.status());
    if(state.pending>state.revision&&state.pending!==announced){
     announced=state.pending;
     if(typeof toast==='function')toast('新版内容已准备好，下次启动自动更新');
    }
   }catch{}
 }
 window.southUpdatePanel=panel;
 window.addEventListener('south-content-update',onUpdate);
 document.addEventListener('click',e=>{if(e.target.closest('[data-south-update-check]')){try{window.SouthUpdates?.check();panel();}catch{}}});
 // Only report ready after the existing application has rendered a route.
 if(document.querySelector('#app')?.dataset.page&&typeof route==='function'&&typeof showPlayer==='function'){
  try{window.SouthUpdates?.ready();}catch{}
 }
 panel();
})();
