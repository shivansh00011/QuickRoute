import { mutate } from './storage';
import { validateShortcut, parseState, mergeImport } from './validation';
import type { State, Shortcut } from './models';
import { suggest, enter } from './omnibox';
// Registered synchronously. Fresh storage on every command survives worker suspension.
chrome.omnibox.onInputChanged.addListener((text,send)=>{void suggest(text,send).catch(()=>send([]));});
chrome.omnibox.onInputEntered.addListener((text,disposition)=>{void enter(text,disposition).catch(()=>{void chrome.action.setBadgeText({text:'!'});});});
chrome.storage.onChanged.addListener(()=>{void chrome.action.setBadgeText({text:''});});
chrome.runtime.onMessage.addListener((message:unknown,_sender,reply)=>{
 if(typeof message!=='object'||!message||!('type' in message)) return;
 const m=message as Record<string,unknown>;
 if(m.type!=='mutate') return;
 void mutate(state=>{
  switch(m.action){
   case 'upsert': {const s=validateShortcut(m.shortcut as Shortcut,state.shortcuts,state.settings.caseSensitive);return parseState({...state,shortcuts:[...state.shortcuts.filter(x=>x.id!==s.id),s]});}
   case 'delete': return {...state,shortcuts:state.shortcuts.filter(x=>x.id!==m.id)};
   case 'settings': return parseState({...state,settings:{...state.settings,...m.settings as object}});
   case 'import': if(m.mode!=='skip'&&m.mode!=='replace') throw new Error('Choose an import mode.');return mergeImport(state,parseState(m.state),m.mode);
   default: throw new Error('Unknown operation.');
  }
 }).then((state:State)=>reply({ok:true,state})).catch((e:unknown)=>reply({ok:false,error:e instanceof Error?e.message:'Storage operation failed.'}));
 return true;
});
