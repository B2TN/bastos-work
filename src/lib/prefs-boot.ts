export const PREFS_KEY = 'bastos:prefs:v1';

/** Exécuté dans <head> avant le premier affichage pour éviter un flash de thème ou de flèche. */
export const bootScript = `(function(){var r=document.documentElement,p={};try{p=JSON.parse(localStorage.getItem('${PREFS_KEY}'))||{}}catch(e){}var t=p.theme||'light';r.dataset.theme=t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';var m=p.reduced;if(m===undefined||m===null)m=matchMedia('(prefers-reduced-motion: reduce)').matches;r.dataset.motion=m?'reduced':'full';r.dataset.crt=p.crt||'medium';r.dataset.cursor=p.cursor===false?'arrow':'hand'})()`;
