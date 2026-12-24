import {useEffect,useState} from 'react';
import type {Shortcut,State} from './models';
import {validateUrl} from './validation';
interface Props{state:State;shortcut:Shortcut;pendingGroupId?:string;onAdd:(name:string,id?:string)=>void;onClear:()=>void}
export function GroupPicker({state,shortcut,pendingGroupId,onAdd,onClear}:Props){
 const [expanded,setExpanded]=useState(false),[selected,setSelected]=useState(''),[names,setNames]=useState<string[]>([]),[loading,setLoading]=useState(false),[error,setError]=useState('');
 const groups=state.shortcuts.filter(s=>s.urls&&s.id!==shortcut.id);
 async function refresh(){
  setLoading(true);setError('');
  try{if(!chrome.tabGroups?.query){setNames([]);return;}const w=await chrome.windows.getCurrent();const result=await chrome.tabGroups.query({windowId:w.id});setNames([...new Set(result.map(g=>g.title).filter((t):t is string=>!!t))]);}
  catch{setNames([]);setError('Browser groups could not be read. Saved QuickRoute groups are still listed.');}
  finally{setLoading(false);}
 }
 useEffect(()=>{if(expanded)void refresh();},[expanded]);
 const options=[...groups.map(g=>({value:'saved:'+g.id,name:g.name,id:g.id,title:g.groupName!})),...names.map(name=>({value:'browser:'+name,name,id:undefined,title:name}))];
 const target=options.find(o=>o.value===selected);
 let included:Shortcut[]=[];try{const url=validateUrl(shortcut.url);included=groups.filter(g=>g.urls!.includes(url));}catch{}
 return <section className="group-picker" aria-label="Group membership">
  <button type="button" aria-expanded={expanded} disabled={!!shortcut.pinned} onClick={()=>setExpanded(v=>!v)}>Add to a group</button>
  {shortcut.pinned&&<p className="muted">Turn off pinning to choose a tab group.</p>}
  {included.length>0&&<p className="muted">Already included in: {included.map(g=>`${g.name} (${g.keyword})`).join(', ')}.</p>}
  {expanded&&!shortcut.pinned&&<>
   <label>Existing group<select aria-label="Existing group" value={selected} disabled={loading} onChange={e=>setSelected(e.target.value)}><option value="">Select a group…</option>
    <optgroup label="Saved QuickRoute groups">{groups.map(g=><option key={g.id} value={'saved:'+g.id}>{g.name} ({g.keyword})</option>)}</optgroup>
    <optgroup label="Named browser groups in this window">{names.map(name=><option key={name} value={'browser:'+name}>{name}</option>)}</optgroup>
   </select></label>
   <div className="bulk-actions"><button type="button" disabled={loading||!target} onClick={()=>{if(target)onAdd(target.title,target.id);}}>Add</button><button type="button" disabled={loading} onClick={()=>void refresh()}>Refresh groups</button></div>
   {loading&&<p role="status">Fetching groups…</p>}{error&&<p role="status">{error}</p>}
   {!loading&&!options.length&&<p>No groups yet. Create one with Add open tabs → Make a group.</p>}
   <p className="muted">Saved QuickRoute groups add this page to their shared keyword. Browser groups set where this shortcut opens. Your individual shortcut is kept. Changes apply when you click Save shortcut.</p>
  </>}
  {(pendingGroupId||shortcut.groupName)&&<p role="status">{pendingGroupId?'Will also add this page to':'Opens in'} <strong>{shortcut.groupName}</strong> after saving. <button type="button" onClick={onClear}>Undo group choice</button></p>}
 </section>;
}
