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
 for(const key of ['reuseExistingTab','pinned'] as const) if(s[key]!==undefined&&typeof s[key]!=='boolean') throw new Error('Invalid tab preference.');
 if(s.groupName!==undefined&&(typeof s.groupName!=='string'||s.groupName.trim().length>80)) throw new Error('Group names must be 80 characters or fewer.');
 if(s.pinned&&s.groupName?.trim()) throw new Error('Pinned tabs cannot belong to a tab group. Choose one.');
 let urls:string[]|undefined;
 if(s.urls!==undefined){
  if(!Array.isArray(s.urls)||!s.urls.length||s.urls.some(u=>typeof u!=='string'))throw new Error('A group shortcut needs at least one valid URL.');
  urls=[...new Set(s.urls.map(validateUrl))];
  if(!s.groupName?.trim())throw new Error('Give this tab group a name.');
  if(validateUrl(s.url)!==urls[0])throw new Error('The group destination must match its first page.');
 }
 const keyword=validateKeyword(s.keyword),name=s.name.trim();
 if(!name) throw new Error('Give your shortcut a name.');
 if(existing.some(x=>x.id!==s.id&&normalize(x.keyword,caseSensitive)===normalize(keyword,caseSensitive))) throw new Error('That keyword already exists.');
 return {...s,keyword,name,url:validateUrl(s.url),...(urls?{urls}:{}),...(s.groupName!==undefined?{groupName:s.groupName.trim()}:{})};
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
