import type { Shortcut } from './models';
import { validateUrl } from './validation';
export type Disposition='currentTab'|'newForegroundTab'|'newBackgroundTab';
type ContextTab=chrome.tabs.Tab & {cookieStoreId?:string};
export function planNavigation(s:Shortcut,disposition:Disposition):'current'|'foreground'|'background' {
 if(disposition==='newBackgroundTab') return 'background';
 if(disposition==='newForegroundTab'||s.openInNewTab) return 'foreground';return 'current';
}
// Serialize look-up + creation, so simultaneous commands cannot create duplicates.
let navigationQueue:Promise<unknown>=Promise.resolve();
export function navigate(s:Shortcut,disposition:Disposition,tabId?:number):Promise<void> {
 const next=navigationQueue.then(()=>performNavigation(s,disposition,tabId));
 navigationQueue=next.catch(()=>undefined);return next;
}
function matchesUrl(candidate:string|undefined,url:string):boolean {
 if(!candidate)return false;try{return validateUrl(candidate)===url;}catch{return false;}
}
async function performNavigation(s:Shortcut,disposition:Disposition,tabId?:number):Promise<void> {
 if(s.urls){await openGroupShortcut(s,disposition,tabId);return;}
 const url=validateUrl(s.url),plan=planNavigation(s,disposition),groupName=s.groupName?.trim();
 if(s.pinned&&groupName)throw new Error('Pinned tabs cannot belong to a tab group.');
 if(groupName&&(!chrome.tabs.group||!chrome.tabGroups?.query))throw new Error('Tab groups are unavailable in this browser. Edit this shortcut to remove its group.');
 const all=await chrome.tabs.query({}) as ContextTab[];
 const origin=tabId===undefined?(await chrome.tabs.query({active:true,currentWindow:true}))[0] as ContextTab|undefined:all.find(t=>t.id===tabId);
 // Stay inside the originating private/container context.
 const current=origin??(tabId===undefined?undefined:await chrome.tabs.get(tabId) as ContextTab);
 const existing=s.reuseExistingTab!==false?all.filter(t=>t.id!==undefined&&t.incognito===current?.incognito&&t.cookieStoreId===current?.cookieStoreId&&matchesUrl(t.pendingUrl??t.url,url))
  .sort((a,b)=>Number(b.windowId===current?.windowId)-Number(a.windowId===current?.windowId)||Number(b.active)-Number(a.active)||((b.lastAccessed??0)-(a.lastAccessed??0)))[0]:undefined;
 if(existing){
  if(s.pinned)await chrome.tabs.update(existing.id!,{pinned:true});
  if(groupName)await assignGroup(existing.id!,existing.windowId,groupName,existing.pinned,plan!=='background');
  if(plan!=='background'){
   if(!groupName&&existing.groupId!==undefined&&existing.groupId>=0&&chrome.tabGroups?.update)await chrome.tabGroups.update(existing.groupId,{collapsed:false});
   await chrome.tabs.update(existing.id!,{active:true});
   await chrome.windows.update(existing.windowId,{focused:true});
  }
  return;
 }
 // Pin/group opens a separate tab instead of reorganizing an unrelated active page.
 if(plan!=='current'||s.pinned||groupName){
  const props:chrome.tabs.CreateProperties={url,active:plan!=='background',...(current?{windowId:current.windowId}:{})};
  if(s.pinned)props.pinned=true;
  const tab=await chrome.tabs.create(props);
  if(groupName){if(tab.id===undefined)throw new Error('The new tab could not be grouped.');await assignGroup(tab.id,tab.windowId,groupName,false,plan!=='background');}
 }else{
  const id=tabId??current?.id;if(id===undefined)throw new Error('No active tab is available.');
  await chrome.tabs.update(id,{url});
 }
}
async function assignGroup(tabId:number,windowId:number,title:string,pinned=false,expand=true):Promise<void>{
 if(pinned)await chrome.tabs.update(tabId,{pinned:false});
 const groups=await chrome.tabGroups.query({windowId});
 const group=groups.find(g=>g.title===title);
 const id=await chrome.tabs.group(group?{tabIds:[tabId],groupId:group.id}:{tabIds:[tabId],createProperties:{windowId}});
 await chrome.tabGroups.update(id,{title,...(expand?{collapsed:false}:{})});
}

// A group shortcut opens a collection together in the originating window.
// Only reuse local matches so the saved collection never gets split across windows.
async function openGroupShortcut(s:Shortcut,disposition:Disposition,tabId?:number):Promise<void>{
 const urls=[...new Set(s.urls!.map(validateUrl))],title=s.groupName?.trim();
 if(!urls.length||!title||s.pinned)throw new Error('Invalid group shortcut.');
 if(!chrome.tabs.group||!chrome.tabGroups?.query)throw new Error('Tab groups are unavailable in this browser.');
 const all=await chrome.tabs.query({}) as ContextTab[];
 const origin=tabId===undefined?(await chrome.tabs.query({active:true,currentWindow:true}))[0] as ContextTab|undefined:all.find(t=>t.id===tabId)??await chrome.tabs.get(tabId) as ContextTab;
 if(!origin)throw new Error('No active tab is available.');
 const groups=await chrome.tabGroups.query({windowId:origin.windowId}),group=groups.find(g=>g.title===title),ids:number[]=[];
 for(const url of urls){
  const match=s.reuseExistingTab!==false?all.filter(t=>t.id!==undefined&&t.windowId===origin.windowId&&t.incognito===origin.incognito&&t.cookieStoreId===origin.cookieStoreId&&matchesUrl(t.pendingUrl??t.url,url)).sort((a,b)=>Number(b.groupId===group?.id)-Number(a.groupId===group?.id)||Number(b.active)-Number(a.active)||((b.lastAccessed??0)-(a.lastAccessed??0)))[0]:undefined;
  if(match){if(match.pinned)await chrome.tabs.update(match.id!,{pinned:false});ids.push(match.id!);}
  else{const tab=await chrome.tabs.create({url,active:false,windowId:origin.windowId});if(tab.id===undefined)throw new Error('A group page could not be opened.');ids.push(tab.id);}
 }
 const tabIds=ids as [number,...number[]];
 const id=await chrome.tabs.group(group?{tabIds,groupId:group.id}:{tabIds,createProperties:{windowId:origin.windowId}});
 await chrome.tabGroups.update(id,{title,...(disposition!=='newBackgroundTab'?{collapsed:false}:{})});
 if(disposition!=='newBackgroundTab'){await chrome.tabs.update(ids[0],{active:true});await chrome.windows.update(origin.windowId,{focused:true});}
}
