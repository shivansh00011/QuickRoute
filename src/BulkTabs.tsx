import { useEffect,useRef,useState } from 'react';
import type { Shortcut,State } from './models';
import { previewTabs,type BulkPreview } from './bulk';
import { validateShortcut } from './validation';
interface Props {state:State;onClose:()=>void;onSave:(shortcuts:Shortcut[])=>Promise<boolean>;onSaveGroup:(shortcut:Shortcut)=>Promise<boolean>}
export function BulkTabs({state,onClose,onSave,onSaveGroup}:Props){
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<Element|null>(null);
 const [preview,setPreview]=useState<BulkPreview>({rows:[],unsupported:0,duplicates:0}),[error,setError]=useState(''),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[groupForm,setGroupForm]=useState(false),[groupName,setGroupName]=useState(''),[groupKeyword,setGroupKeyword]=useState('@');
 const groupNameRef=useRef<HTMLInputElement>(null);
 useEffect(()=>{if(groupForm)groupNameRef.current?.focus();},[groupForm]);
 useEffect(()=>{trigger.current=document.activeElement;dialog.current?.showModal();return()=>{dialog.current?.close();(trigger.current as HTMLElement|null)?.focus();};},[]);
 async function refresh(){setLoading(true);setError('');try{setPreview(previewTabs(await chrome.tabs.query({currentWindow:true}),state,true));}catch(e){setError(e instanceof Error?e.message:'Unable to read open tabs.');}finally{setLoading(false);}}
 useEffect(()=>{void refresh();},[]);
 const chosen=preview.rows.filter(r=>r.selected),individual=chosen.filter(r=>!r.alreadySaved);
 function update(id:number,patch:Partial<BulkPreview['rows'][number]>){setPreview(p=>({...p,rows:p.rows.map(r=>r.tabId===id?{...r,...patch}:r)}));}
 async function save(){
  setError('');setBusy(true);
  try{
   if(!individual.length)throw new Error('Select at least one page without an existing shortcut.');
   const now=Date.now(),shortcuts:Shortcut[]=[];
   for(const r of individual)shortcuts.push(validateShortcut({id:crypto.randomUUID(),name:r.name,keyword:r.keyword,url:r.url,enabled:true,openInNewTab:true,reuseExistingTab:true,pinned:false,groupName:'',createdAt:now,updatedAt:now},[...state.shortcuts,...shortcuts],state.settings.caseSensitive));
   if(await onSave(shortcuts))onClose();else setError('Nothing was added. Check the error message on the main page. You can edit the rows or refresh and try again.');
  }catch(e){setError(e instanceof Error?e.message:'Unable to create shortcuts.');}finally{setBusy(false);}
 }
 async function saveGroup(e:React.FormEvent){
  e.preventDefault();setError('');setBusy(true);
  try{
   if(!chosen.length)throw new Error('Select at least one tab.');
   const urls=chosen.map(r=>r.url),now=Date.now();
   const shortcut=validateShortcut({id:crypto.randomUUID(),name:groupName,groupName,keyword:groupKeyword,url:urls[0],urls,enabled:true,openInNewTab:true,reuseExistingTab:true,pinned:false,createdAt:now,updatedAt:now},state.shortcuts,state.settings.caseSensitive);
   if(await onSaveGroup(shortcut))onClose();
  }catch(e){setError(e instanceof Error?e.message:'Unable to save group shortcut.');}finally{setBusy(false);}
 }
 return <dialog className="bulk-dialog" ref={dialog} aria-labelledby="bulk-title" onCancel={e=>{if(busy)e.preventDefault();else onClose();}}>
  <div className="dialog-heading"><h2 id="bulk-title">Add open tabs</h2><button aria-label="Close open tabs" disabled={busy} onClick={onClose}>×</button></div>
  <p id="bulk-help">Select tabs from this window. Suggested keywords are ready to save; edit any name or keyword before adding. Existing tabs stay open.</p>
  <p className="muted">Browser-selected tabs are preselected. HTTP(S) pages only; {preview.unsupported} unsupported and {preview.duplicates} duplicate pages skipped. Already-saved pages can still join a group.</p>
  {error&&<p className="message error" role="alert">{error}</p>}
  <div className="bulk-actions"><button disabled={busy||loading||!preview.rows.length} onClick={()=>setPreview(p=>({...p,rows:p.rows.map(r=>({...r,selected:true}))}))}>Select all</button><button disabled={busy||loading||!chosen.length} onClick={()=>setPreview(p=>({...p,rows:p.rows.map(r=>({...r,selected:false}))}))}>Clear selection</button><button disabled={busy||loading} onClick={()=>void refresh()}>Refresh tabs</button><button className="primary" disabled={busy||loading||!chosen.length||!chrome.tabs.group||!chrome.tabGroups} onClick={()=>{setError('');setGroupForm(true);}}>Make a group</button><span role="status">{chosen.length} selected</span></div>
  {groupForm&&<form className="group-create" aria-label="Create group shortcut" onSubmit={e=>void saveGroup(e)}>
   <h3>One keyword for {chosen.length} tabs</h3><p>Save these pages as one group shortcut. Run its keyword to open or gather the pages into this group in your current window. Tabs stay as they are until you run it.</p>
   <label>Group name<input ref={groupNameRef} required maxLength={80} value={groupName} placeholder="Work" disabled={busy} onChange={e=>setGroupName(e.target.value)}/></label>
   <label>Group keyword<input required pattern="@(?:[a-zA-Z0-9_]|-)+" value={groupKeyword} placeholder="@work" spellCheck={false} disabled={busy} onChange={e=>setGroupKeyword(e.target.value)}/></label>
   <div className="bulk-actions"><button type="button" disabled={busy} onClick={()=>setGroupForm(false)}>Back to individual shortcuts</button><button className="primary" disabled={busy||!chosen.length} type="submit">{busy?'Saving…':'Save group shortcut'}</button></div>
  </form>}
  {loading?<p role="status">Reading tabs…</p>:!preview.rows.length?<p>No new webpages to add. Open some pages or edit your existing shortcuts.</p>:<div className="bulk-list" aria-describedby="bulk-help">{preview.rows.map((r,i)=><fieldset className="bulk-row" key={r.tabId} disabled={busy}>
   <legend><label><input type="checkbox" checked={r.selected} onChange={e=>update(r.tabId,{selected:e.target.checked})}/> Tab {i+1}: {new URL(r.url).hostname}</label></legend>
   <div className="bulk-fields"><label>Name<input aria-label={`Name for tab ${i+1}`} value={r.name} onChange={e=>update(r.tabId,{name:e.target.value})}/></label><label>Keyword<input aria-label={`Keyword for tab ${i+1}`} value={r.keyword} spellCheck={false} onChange={e=>update(r.tabId,{keyword:e.target.value})}/></label></div><p className="bulk-url">{r.url}</p>{r.alreadySaved&&<p className="muted">Already saved individually · available for group shortcuts</p>}
  </fieldset>)}</div>}
  <div className="bulk-footer"><button disabled={busy} onClick={onClose}>Cancel</button>{!groupForm&&<button className="primary" disabled={busy||loading||!individual.length} onClick={()=>void save()}>{busy?'Adding…':`Add ${individual.length} shortcut${individual.length===1?'':'s'}`}</button>}</div>
 </dialog>;
}
