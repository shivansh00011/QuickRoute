import {beforeEach,describe,expect,it,vi} from 'vitest';
import {emptyState,type Shortcut,type State} from '../src/models';
const route=(patch:Partial<Shortcut>={}):Shortcut=>({id:'demo',name:'Demo',keyword:'@demo',url:'https://example.com/',enabled:true,openInNewTab:false,createdAt:1,updatedAt:1,...patch});
describe('background message wiring',()=>{
 let data:State;
 let listener:(message:unknown,sender:object,reply:(value:unknown)=>void)=>unknown;
 beforeEach(async()=>{
  vi.resetModules();data=emptyState();
  vi.stubGlobal('chrome',{
   omnibox:{onInputChanged:{addListener:vi.fn()},onInputEntered:{addListener:vi.fn()}},
   storage:{local:{get:vi.fn(async()=>({quickroute:data})),set:vi.fn(async(v)=>{data=v.quickroute;})},onChanged:{addListener:vi.fn()}},
   runtime:{onMessage:{addListener:vi.fn(fn=>{listener=fn;})}},
   tabs:{query:vi.fn(async()=>[{id:1,url:'https://origin.example/',windowId:1,active:true}]),update:vi.fn(async()=>({}))},
   action:{setBadgeText:vi.fn()}
  });
  await import('../src/background');
 });
 const send=(message:unknown)=>new Promise<any>(reply=>{expect(listener(message,{},reply)).toBe(true);});
 it('saves a bulk message through the real mutation pipeline',async()=>{const reply=await send({type:'mutate',action:'bulk',shortcuts:[route(),route({id:'two',keyword:'@two',url:'https://example.org/'})]});expect(reply.ok).toBe(true);expect(data.shortcuts).toHaveLength(2);expect(chrome.storage.local.set).toHaveBeenCalledTimes(1);});
 it('does not persist any rows when a batch is invalid',async()=>{const reply=await send({type:'mutate',action:'bulk',shortcuts:[route(),route({id:'two',keyword:'bad'})]});expect(reply.ok).toBe(false);expect(chrome.storage.local.set).not.toHaveBeenCalled();expect(data.shortcuts).toEqual([]);});
 it('uses stored route preferences for a popup navigation message',async()=>{data.shortcuts=[route()];const reply=await send({type:'navigate',id:'demo'});expect(reply).toEqual({ok:true});expect(chrome.tabs.update).toHaveBeenCalledWith(1,{url:'https://example.com/'});});
 it('rejects a stale or disabled popup route',async()=>{data.shortcuts=[route({enabled:false})];const reply=await send({type:'navigate',id:'demo'});expect(reply.ok).toBe(false);expect(chrome.tabs.update).not.toHaveBeenCalled();});
 it('atomically keeps an individual route and appends it to the latest saved group',async()=>{
  data.shortcuts=[route(),route({id:'g',name:'Work',keyword:'@work',url:'https://one.example/',urls:['https://one.example/'],groupName:'Work'})];
  const reply=await send({type:'mutate',action:'upsert',shortcut:route({name:'Edited'}),groupId:'g'});expect(reply.ok).toBe(true);expect(data.shortcuts).toHaveLength(2);expect(data.shortcuts.find(s=>s.id==='g')?.urls).toEqual(['https://one.example/','https://example.com/']);expect(data.shortcuts.find(s=>s.id==='demo')?.name).toBe('Edited');expect(chrome.storage.local.set).toHaveBeenCalledTimes(1);
 });
 it('does not save the route if its selected group was removed',async()=>{
  data.shortcuts=[route()];const reply=await send({type:'mutate',action:'upsert',shortcut:route({name:'Changed'}),groupId:'missing'});expect(reply.ok).toBe(false);expect(data.shortcuts[0].name).toBe('Demo');expect(chrome.storage.local.set).not.toHaveBeenCalled();
 });
 it('does not duplicate a page already in the group',async()=>{
  data.shortcuts=[route(),route({id:'g',keyword:'@work',groupName:'Work',urls:['https://example.com/']})];await send({type:'mutate',action:'upsert',shortcut:route(),groupId:'g'});expect(data.shortcuts.find(s=>s.id==='g')?.urls).toEqual(['https://example.com/']);
 });

});
