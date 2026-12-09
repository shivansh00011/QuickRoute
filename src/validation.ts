import { defaults, type State, type Shortcut } from './models';
export const normalize=(keyword:string,caseSensitive=false)=>caseSensitive?keyword.trim():keyword.trim().toLowerCase();
export function validateKeyword(keyword:string):string {
 const k=keyword.trim(); if(!/^@[a-zA-Z0-9_-]+$/.test(k)) throw new Error('Use @ followed by letters, numbers, underscores or hyphens.'); return k;
}
export function validateUrl(value:string):string {
 let u:URL; try { u=new URL(value.trim()); } catch { throw new Error('Enter a full HTTP or HTTPS URL.'); }
 if(!['http:','https:'].includes(u.protocol)||!u.hostname||u.username||u.password) throw new Error('Only HTTP and HTTPS URLs without embedded credentials are allowed.');
 return u.href;
}
export function validateShortcut(s:Shortcut,existing:Shortcut[],caseSensitive=false):Shortcut {
 const keyword=validateKeyword(s.keyword),name=s.name.trim();
 if(!name) throw new Error('Give your shortcut a name.');
 if(existing.some(x=>x.id!==s.id&&normalize(x.keyword,caseSensitive)===normalize(keyword,caseSensitive))) throw new Error('That keyword already exists.');
 return {...s,keyword,name,url:validateUrl(s.url)};
}
const object=(v:unknown):v is Record<string,unknown>=>typeof v==='object'&&v!==null&&!Array.isArray(v);
export function parseState(value:unknown):State {
 if(!object(value)||!Array.isArray(value.shortcuts)||!object(value.settings)) throw new Error('Invalid QuickRoute file.');
 const cfg=value.settings;
 if(cfg.schemaVersion!==undefined&&cfg.schemaVersion!==1) throw new Error('Unsupported schema version.');
 for(const k of ['enabled','caseSensitive','directNavigationEnabled']) if(cfg[k]!==undefined&&typeof cfg[k]!=='boolean') throw new Error('Invalid settings.');
 if(cfg.theme!==undefined&&!['light','dark','system'].includes(String(cfg.theme))) throw new Error('Invalid theme.');
 const settings:State['settings']={enabled:cfg.enabled as boolean??defaults.enabled,caseSensitive:cfg.caseSensitive as boolean??defaults.caseSensitive,theme:cfg.theme as State['settings']['theme']??defaults.theme,directNavigationEnabled:false,schemaVersion:1};
 const shortcuts:Shortcut[]=[];
 for(const v of value.shortcuts) {
  if(!object(v)||typeof v.id!=='string'||!v.id||typeof v.keyword!=='string'||typeof v.name!=='string'||typeof v.url!=='string'||typeof v.enabled!=='boolean'||typeof v.openInNewTab!=='boolean'||typeof v.createdAt!=='number'||!Number.isFinite(v.createdAt)||typeof v.updatedAt!=='number'||!Number.isFinite(v.updatedAt)) throw new Error('Invalid shortcut in file.');
  if(shortcuts.some(x=>x.id===v.id)) throw new Error('Duplicate shortcut ID.');
  shortcuts.push(validateShortcut(v as unknown as Shortcut,shortcuts,settings.caseSensitive));
 }
 return {shortcuts,settings};
}
export function mergeImport(current:State,incoming:State,mode:'skip'|'replace'):State {
 const shortcuts=[...current.shortcuts];
 for(const s of incoming.shortcuts) {
  const i=shortcuts.findIndex(x=>normalize(x.keyword,incoming.settings.caseSensitive)===normalize(s.keyword,incoming.settings.caseSensitive));
  if(i>=0) { if(mode==='replace') shortcuts[i]={...s,id:shortcuts[i].id}; }
  else shortcuts.push({...s,id:crypto.randomUUID()});
 }
 return parseState({shortcuts,settings:incoming.settings});
}
