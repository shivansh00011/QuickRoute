import type {Shortcut,State} from './models';
import {parseState,validateShortcut} from './validation';
// Save the individual route and append its URL to the latest group in one queued write.
export function upsertWithGroup(state:State,candidate:Shortcut,groupId?:unknown):State{
 let shortcut=validateShortcut(candidate,state.shortcuts,state.settings.caseSensitive);
 let group:Shortcut|undefined;
 if(groupId!==undefined){
  if(typeof groupId!=='string'||shortcut.urls||shortcut.pinned)throw new Error('Choose a valid group for this unpinned page shortcut.');
  group=state.shortcuts.find(s=>s.id===groupId&&s.id!==shortcut.id&&s.urls);
  if(!group)throw new Error('That saved group is no longer available. Refresh groups and choose again.');
  shortcut={...shortcut,groupName:group.groupName};
 }
 const shortcuts=state.shortcuts.filter(s=>s.id!==shortcut.id).map(s=>s.id===group?.id?{...s,urls:[...new Set([...s.urls!,shortcut.url])],updatedAt:Date.now()}:s);
 return parseState({...state,shortcuts:[...shortcuts,shortcut]});
}
