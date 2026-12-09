import { emptyState, type State } from './models';
import { parseState } from './validation';
export async function load():Promise<State> {
 const result=await chrome.storage.local.get('quickroute');
 return result.quickroute===undefined?emptyState():parseState(result.quickroute);
}
export async function save(state:State):Promise<void> { await chrome.storage.local.set({quickroute:parseState(state)}); }
// All mutations go through the service worker queue, avoiding lost updates between popup/options.
let queue:Promise<unknown>=Promise.resolve();
export function mutate(operation:(state:State)=>State|Promise<State>):Promise<State> {
 const next=queue.then(async()=>{const state=await operation(await load());await save(state);return state;});
 queue=next.catch(()=>undefined); return next;
}
export function watch(listener:()=>void):()=>void {
 const handler=(changes:{[key:string]:chrome.storage.StorageChange},area:string)=>{if(area==='local'&&changes.quickroute)listener();};
 chrome.storage.onChanged.addListener(handler);return ()=>chrome.storage.onChanged.removeListener(handler);
}
