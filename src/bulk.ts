import type { Shortcut,State } from './models';
import { normalize,validateShortcut,validateUrl } from './validation';
export interface TabCandidate {tabId:number;name:string;url:string;selected:boolean;keyword:string;alreadySaved?:boolean}
export interface BulkPreview {rows:TabCandidate[];unsupported:number;duplicates:number}
export function previewTabs(tabs:chrome.tabs.Tab[],state:State,includeSaved=false):BulkPreview{
 const saved=new Set(state.shortcuts.filter(s=>!s.urls).map(s=>validateUrl(s.url))),seen=new Set(includeSaved?[]:saved),keywords=new Set(state.shortcuts.map(s=>normalize(s.keyword,state.settings.caseSensitive)));
 const rows:TabCandidate[]=[];let unsupported=0,duplicates=0;
 for(const tab of tabs){
  let url:string;try{if(tab.id===undefined||tab.id<0)throw new Error();url=validateUrl(tab.pendingUrl??tab.url??'');}catch{unsupported++;continue;}
  if(seen.has(url)){duplicates++;if(tab.highlighted){const row=rows.find(r=>r.url===url);if(row)row.selected=true;}continue;}seen.add(url);
  const name=tab.title?.trim()||new URL(url).hostname;
  const base=name.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||new URL(url).hostname.replace(/[^a-z0-9]/gi,'-');
  let keyword='@'+base,i=2;while(keywords.has(normalize(keyword,state.settings.caseSensitive)))keyword='@'+base+'-'+i++;
  keywords.add(normalize(keyword,state.settings.caseSensitive));
  rows.push({tabId:tab.id!,name,url,keyword,selected:!!tab.highlighted,...(includeSaved?{alreadySaved:saved.has(url)}:{})});
 }
 return {rows,unsupported,duplicates};
}
// Validate the whole batch inside the background mutation queue before any save.
export function addBatch(state:State,shortcuts:Shortcut[]):State{
 if(!Array.isArray(shortcuts)||!shortcuts.length)throw new Error('Select at least one tab.');
 const next=[...state.shortcuts],urls=new Set(next.filter(s=>!s.urls).map(s=>validateUrl(s.url)));
 for(const candidate of shortcuts){
  if(next.some(s=>s.id===candidate.id))throw new Error('Duplicate shortcut ID.');
  const s=validateShortcut(candidate,next,state.settings.caseSensitive);
  if(urls.has(s.url))throw new Error('A selected URL already has a shortcut. Refresh the tab list and try again.');
  next.push(s);urls.add(s.url);
 }
 return {...state,shortcuts:next};
}
