import type { State, Shortcut } from './models';
import { normalize } from './validation';
export function resolve(input:string,state:State,omnibox=false):Shortcut|undefined {
 if(!state.settings.enabled) return;
 let key=input.trim(); if(omnibox&&!key.startsWith('@')) key='@'+key;
 return state.shortcuts.find(s=>s.enabled&&normalize(s.keyword,state.settings.caseSensitive)===normalize(key,state.settings.caseSensitive));
}
// Feasibility research helper only: never connected to browser navigation events.
export function googleQuery(url:string):string|undefined {
 try { const u=new URL(url); if(u.protocol!=='https:'||u.hostname!=='www.google.com'||u.pathname!=='/search') return; return u.searchParams.get('q')??undefined; } catch { return; }
}
export const escapeXml=(s:string)=>s.replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]!));
