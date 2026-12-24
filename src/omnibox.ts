import { load } from './storage';
import { escapeXml, resolve } from './resolver';
import { navigate } from './navigation';
export async function suggest(text:string,send:(suggestions:chrome.omnibox.SuggestResult[])=>void):Promise<void> {
 const state=await load(),query=text.trim().replace(/^@/,'').toLowerCase();
 const matches=state.settings.enabled?state.shortcuts.filter(s=>s.enabled&&[s.keyword,s.name,...(s.urls??[s.url])].some(v=>v.toLowerCase().includes(query))).slice(0,8):[];
 await chrome.omnibox.setDefaultSuggestion({description:resolve(text,state,true)?'Open <match>'+escapeXml(text)+'</match>':'Enter a saved keyword • unknown commands open QuickRoute settings'});
 send(matches.map(s=>({content:s.keyword,description:'<match>'+escapeXml(s.keyword)+'</match> — '+escapeXml(s.name)+' <dim>'+escapeXml(s.urls?`${s.urls.length} tabs · ${s.groupName}`:s.url)+'</dim>'})));
}
export async function enter(text:string,disposition:'currentTab'|'newForegroundTab'|'newBackgroundTab'):Promise<void> {
 // Capture originating tab before async storage work so simultaneous commands stay independent.
 const tab=(await chrome.tabs.query({active:true,currentWindow:true}))[0];
 const s=resolve(text,await load(),true);
 if(s) {if(disposition==='currentTab'&&!s.openInNewTab&&tab?.id===undefined) throw new Error('No originating tab is available.');await navigate(s,disposition,tab?.id);} else await chrome.runtime.openOptionsPage();
}
