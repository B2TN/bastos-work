export const PREFS_KEY = 'bastos:prefs:v1';
/** Posé pour la durée de l'onglet : une page rechargée ne redemande pas d'allumer. */
export const POWER_KEY = 'bastos:allume';

/**
 * Exécuté dans <head> avant le premier affichage pour éviter un flash de thème ou de flèche.
 * L'écran n'est éteint (`data-power="off"`) que sur le menu, jamais sur l'adresse d'une chaîne ou d'une page,
 * et seulement si JavaScript tourne : sans lui, le menu s'affiche directement.
 */
export const bootScript = `(function(){var r=document.documentElement,p={};try{p=JSON.parse(localStorage.getItem('${PREFS_KEY}'))||{}}catch(e){}var t=p.theme||'light';r.dataset.theme=t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';var m=p.reduced;if(m===undefined||m===null)m=matchMedia('(prefers-reduced-motion: reduce)').matches;r.dataset.motion=m?'reduced':'full';r.dataset.crt=p.crt||'low';r.dataset.cursor=p.cursor===false?'arrow':'hand';var o=0;try{o=sessionStorage.getItem('${POWER_KEY}')}catch(e){}if(!o&&p.power!==false&&/^\\/(en\\/?)?$/.test(location.pathname))r.dataset.power='off'})()`;
