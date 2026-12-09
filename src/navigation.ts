import type { Shortcut } from './models';
import { validateUrl } from './validation';
export function planNavigation(s:Shortcut,disposition:'currentTab'|'newForegroundTab'|'newBackgroundTab'):'current'|'foreground'|'background' {
 if(disposition==='newBackgroundTab') return 'background';
 if(disposition==='newForegroundTab'||s.openInNewTab) return 'foreground';return 'current';
}
export async function navigate(s:Shortcut,disposition:'currentTab'|'newForegroundTab'|'newBackgroundTab',tabId?:number):Promise<void> {
 const url=validateUrl(s.url), plan=planNavigation(s,disposition);
 if(plan!=='current') {await chrome.tabs.create({url,active:plan==='foreground'});return;}
 const id=tabId??(await chrome.tabs.query({active:true,currentWindow:true}))[0]?.id;
 if(id===undefined) throw new Error('No active tab is available.');
 await chrome.tabs.update(id,{url});
}
