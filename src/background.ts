import { load,mutate } from './storage';
import { parseState, mergeImport } from './validation';
import type { State, Shortcut } from './models';
import { suggest, enter } from './omnibox';
import { addBatch } from './bulk';
import { navigate } from './navigation';
import { upsertWithGroup } from './group-membership';
// Registered synchronously. Fresh storage on every command survives worker suspension.
chrome.omnibox.onInputChanged.addListener((text,send)=>{void suggest(text,send).catch(()=>send([]));});
chrome.omnibox.onInputEntered.addListener((text,disposition)=>{void enter(text,disposition).catch(()=>{void chrome.action.setBadgeText({text:'!'});});});
chrome.storage.onChanged.addListener(()=>{void chrome.action.setBadgeText({text:''});});
chrome.runtime.onMessage.addListener((message:unknown,_sender,reply)=>{
 if(typeof message!=='object'||!message||!('type' in message)) return;
 const m=message as Record<string,unknown>;
 if(m.type==='navigate'){
  // Popup clicks and omnibox commands share the same background navigation queue.
  void (async()=>{
   const tab=(await chrome.tabs.query({active:true,currentWindow:true}))[0];
   const state=await load(),shortcut=state.shortcuts.find(s=>s.id===m.id);
   if(!state.settings.enabled||!shortcut?.enabled)throw new Error('This shortcut is disabled or no longer exists.');
   await navigate(shortcut,'currentTab',tab?.id);
  })().then(()=>reply({ok:true})).catch((e:unknown)=>reply({ok:false,error:e instanceof Error?e.message:'Navigation failed.'}));
  return true;
 }
 if(m.type!=='mutate') return;
 void mutate(state=>{
  switch(m.action){
   case 'bulk': return parseState(addBatch(state,m.shortcuts as Shortcut[]));
   case 'upsert': return upsertWithGroup(state,m.shortcut as Shortcut,m.groupId);
   case 'delete': return {...state,shortcuts:state.shortcuts.filter(x=>x.id!==m.id)};
   case 'settings': return parseState({...state,settings:{...state.settings,...m.settings as object}});
   case 'import': if(m.mode!=='skip'&&m.mode!=='replace') throw new Error('Choose an import mode.');return mergeImport(state,parseState(m.state),m.mode);
   default: throw new Error('Unknown operation.');
  }
 }).then((state:State)=>reply({ok:true,state})).catch((e:unknown)=>reply({ok:false,error:e instanceof Error?e.message:'Storage operation failed.'}));
 return true;
});
