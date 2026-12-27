/* App appearance. No image filters; the approved light design remains untouched.
   This script can run synchronously in <head>, before body is constructed. */
(function(){
 const KEY='south1900-appearance-v1',VALID=['light','dark','system'];
 let pref='system',media=null;
 try{const saved=localStorage.getItem(KEY);if(VALID.includes(saved))pref=saved}catch{}
 try{media=window.matchMedia('(prefers-color-scheme: dark)')}catch{}
 function systemTheme(){
  try{let theme=window.SouthChrome?.systemTheme?.();if(theme==='dark'||theme==='light')return theme}catch{}
  return media?.matches?'dark':'light'
 }
 function apply(forceNative=false){
  const effective=pref==='system'?systemTheme():pref;
  const root=document.documentElement,changed=root.dataset.theme!==effective;
  root.dataset.theme=effective;root.dataset.themePreference=pref;
  const color=document.querySelector('meta[name="theme-color"]');if(color)color.setAttribute('content',effective==='dark'?'#161617':'#f7f6f2');
  try{window.SouthChrome?.setTheme?.(effective)}catch{}
  if(changed||forceNative)try{window.dispatchEvent(new CustomEvent('south-theme-changed',{detail:{preference:pref,effective}}))}catch{}
  return effective
 }
 window.southThemePreference=()=>pref;
 window.southThemeEffective=()=>document.documentElement.dataset.theme||apply();
 window.southSetTheme=mode=>{
  if(!VALID.includes(mode))return false;
  pref=mode;try{localStorage.setItem(KEY,mode)}catch{}
  apply(true);return true
 };
 const handleSystem=()=>{if(pref==='system')apply(true)};
 try{if(media?.addEventListener)media.addEventListener('change',handleSystem);else if(media?.addListener)media.addListener(handleSystem)}catch{}
 window.addEventListener('south-system-theme-changed',handleSystem);
 // Native bridge can become available slightly after head parsing.
 window.addEventListener('DOMContentLoaded',()=>apply(true),{once:true});
 apply()
})();
