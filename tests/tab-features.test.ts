import {beforeEach,describe,expect,it,vi} from 'vitest';
import {emptyState,type Shortcut} from '../src/models';
import {navigate} from '../src/navigation';
import {previewTabs,addBatch} from '../src/bulk';
import {parseState,validateShortcut} from '../src/validation';
const route=(patch:Partial<Shortcut>={}):Shortcut=>({id:'r',keyword:'@work',name:'Work',url:'https://example.com/dashboard',enabled:true,openInNewTab:false,createdAt:1,updatedAt:1,...patch});
const tab=(id:number,url:string,patch:Partial<chrome.tabs.Tab>&{cookieStoreId?:string}={}):chrome.tabs.Tab=>({id,url,windowId:1,index:id,active:id===1,highlighted:id===1,pinned:false,incognito:false,groupId:-1,lastAccessed:0,frozen:false,discarded:false,autoDiscardable:true,selected:id===1,...patch});
describe('existing tabs, pinning and groups',()=>{
 let tabs:chrome.tabs.Tab[];
 beforeEach(()=>{
  tabs=[tab(1,'https://origin.example/')];
  vi.stubGlobal('chrome',{
   tabs:{query:vi.fn(async(q)=>q.active?tabs.filter(t=>t.active&&t.windowId===1):tabs),get:vi.fn(async(id)=>{const t=tabs.find(t=>t.id===id);if(!t)throw new Error('Tab closed');return t;}),update:vi.fn(async(id,props)=>({...tabs.find(t=>t.id===id),...props})),create:vi.fn(async(props)=>{const t=tab(100,props.url,props);tabs.push(t);return t;}),group:vi.fn(async()=>5)},
   windows:{update:vi.fn(async()=>({}))},tabGroups:{query:vi.fn(async()=>[]),update:vi.fn(async()=>({}))}
  });
 });
 it('switches without navigating or creating',async()=>{tabs.push(tab(2,route().url));await navigate(route(),'currentTab',1);expect(chrome.tabs.update).toHaveBeenCalledExactlyOnceWith(2,{active:true});expect(chrome.windows.update).toHaveBeenCalledWith(1,{focused:true});expect(chrome.tabs.create).not.toHaveBeenCalled();});
 it('focuses another window when the only match is there',async()=>{tabs.push(tab(2,route().url,{windowId:9}));await navigate(route(),'currentTab',1);expect(chrome.windows.update).toHaveBeenCalledWith(9,{focused:true});});
 it('prefers the originating window before recency',async()=>{tabs.push(tab(2,route().url,{windowId:9,lastAccessed:100}),tab(3,route().url,{lastAccessed:1}));await navigate(route(),'currentTab',1);expect(chrome.tabs.update).toHaveBeenCalledWith(3,{active:true});});
 it('normalizes URLs and reuses a pending destination',async()=>{tabs.push(tab(2,'https://loading.example',{pendingUrl:route().url}));await navigate(route(),'currentTab',1);expect(chrome.tabs.update).toHaveBeenCalledWith(2,{active:true});});
 it.each(['https://example.com/dashboard?q=1','https://example.com/dashboard#other','https://example.com/dashboard/'])('does not conflate %s',async(url)=>{tabs.push(tab(2,url));await navigate(route(),'currentTab',1);expect(chrome.tabs.update).toHaveBeenCalledExactlyOnceWith(1,{url:route().url});});
 it('allows turning reuse off',async()=>{tabs.push(tab(2,route().url));await navigate(route({reuseExistingTab:false,openInNewTab:true}),'currentTab',1);expect(chrome.tabs.create).toHaveBeenCalledWith({url:route().url,active:true,windowId:1});});
 it('does not cross private windows',async()=>{tabs.push(tab(2,route().url,{incognito:true}));await navigate(route(),'currentTab',1);expect(chrome.tabs.update).toHaveBeenCalledWith(1,{url:route().url});});
 it('does not switch between different Firefox cookie stores',async()=>{tabs=[tab(1,'https://origin.example',{cookieStoreId:'firefox-container-1'}),tab(2,route().url,{cookieStoreId:'firefox-container-2'})];await navigate(route(),'currentTab',1);expect(chrome.tabs.update).toHaveBeenCalledWith(1,{url:route().url});});
 it('opens a new pinned tab without touching the origin',async()=>{await navigate(route({pinned:true}),'currentTab',1);expect(chrome.tabs.create).toHaveBeenCalledWith({url:route().url,active:true,windowId:1,pinned:true});expect(chrome.tabs.update).not.toHaveBeenCalled();});
 it('pins and activates a reused tab',async()=>{tabs.push(tab(2,route().url));await navigate(route({pinned:true}),'currentTab',1);expect(chrome.tabs.update).toHaveBeenCalledWith(2,{pinned:true});expect(chrome.tabs.update).toHaveBeenCalledWith(2,{active:true});});
 it('does not unpin an existing tab when pinning is off',async()=>{tabs.push(tab(2,route().url,{pinned:true}));await navigate(route(),'currentTab',1);expect(chrome.tabs.update).toHaveBeenCalledExactlyOnceWith(2,{active:true});});
 it('reuses an existing named group and expands it',async()=>{(chrome.tabGroups.query as unknown as ReturnType<typeof vi.fn>).mockResolvedValue([{id:9,windowId:1,title:'Work',collapsed:true,color:'blue'}]);await navigate(route({groupName:'Work'}),'currentTab',1);expect(chrome.tabs.group).toHaveBeenCalledWith({tabIds:[100],groupId:9});expect(chrome.tabGroups.update).toHaveBeenCalledWith(5,{title:'Work',collapsed:false});});
 it('creates a named group when missing',async()=>{await navigate(route({groupName:'Work'}),'currentTab',1);expect(chrome.tabs.group).toHaveBeenCalledWith({tabIds:[100],createProperties:{windowId:1}});expect(chrome.tabGroups.update).toHaveBeenCalledWith(5,{title:'Work',collapsed:false});});
 it('groups a reused tab in its own window and unpins it',async()=>{tabs.push(tab(2,route().url,{windowId:9,pinned:true}));await navigate(route({groupName:'Work'}),'currentTab',1);expect(chrome.tabGroups.query).toHaveBeenCalledWith({windowId:9});expect(chrome.tabs.update).toHaveBeenCalledWith(2,{pinned:false});expect(chrome.tabs.create).not.toHaveBeenCalled();});
 it('expands a collapsed group when reusing an already grouped tab',async()=>{tabs.push(tab(2,route().url,{groupId:7}));await navigate(route(),'currentTab',1);expect(chrome.tabGroups.update).toHaveBeenCalledWith(7,{collapsed:false});});
 it('keeps focus for an explicit background command',async()=>{tabs.push(tab(2,route().url,{windowId:9,groupId:7}));await navigate(route(),'newBackgroundTab',1);expect(chrome.tabs.create).not.toHaveBeenCalled();expect(chrome.tabs.update).not.toHaveBeenCalled();expect(chrome.windows.update).not.toHaveBeenCalled();expect(chrome.tabGroups.update).not.toHaveBeenCalled();});
 it('does not expand a named group for a background command',async()=>{await navigate(route({groupName:'Work'}),'newBackgroundTab',1);expect(chrome.tabs.create).toHaveBeenCalledWith({url:route().url,active:false,windowId:1});expect(chrome.tabGroups.update).toHaveBeenCalledWith(5,{title:'Work'});});
 it('rejects mutually exclusive pin and group before opening anything',async()=>{await expect(navigate(route({pinned:true,groupName:'Work'}),'currentTab',1)).rejects.toThrow('cannot');expect(chrome.tabs.create).not.toHaveBeenCalled();});
 it('reports unsupported groups before opening anything',async()=>{vi.stubGlobal('chrome',{...chrome,tabGroups:undefined});await expect(navigate(route({groupName:'Work'}),'currentTab',1)).rejects.toThrow('unavailable');expect(chrome.tabs.create).not.toHaveBeenCalled();});
 it('serializes simultaneous commands to avoid duplicates',async()=>{await Promise.all([navigate(route({openInNewTab:true}),'currentTab',1),navigate(route({openInNewTab:true}),'currentTab',1)]);expect(chrome.tabs.create).toHaveBeenCalledTimes(1);expect(chrome.tabs.update).toHaveBeenCalledWith(100,{active:true});});
 it('recovers after a failed browser operation',async()=>{vi.mocked(chrome.tabs.create).mockRejectedValueOnce(new Error('Browser error'));await expect(navigate(route({pinned:true}),'currentTab',1)).rejects.toThrow();await navigate(route(),'currentTab',1);expect(chrome.tabs.update).toHaveBeenCalledWith(1,{url:route().url});});
});
describe('bulk shortcuts and compatibility',()=>{
 it('generates unique keywords, skips restricted and duplicate URLs, preserves selection',()=>{const state={...emptyState(),shortcuts:[route({keyword:'@docs'})]};const p=previewTabs([tab(1,'https://a.example',{title:'Docs'}),tab(2,'https://b.example',{title:'Docs'}),tab(3,'about:config'),tab(4,'https://a.example'),tab(5,route().url)],state);expect(p.rows.map(r=>r.keyword)).toEqual(['@docs-2','@docs-3']);expect(p.rows[0].selected).toBe(true);expect(p.duplicates).toBe(2);expect(p.unsupported).toBe(1);});
 it('generates a usable keyword for non-Latin or empty titles',()=>{const p=previewTabs([tab(1,'https://a.example',{title:'日本語'}),tab(2,'https://b.example',{title:''})],emptyState());p.rows.forEach(r=>expect(r.keyword).toMatch(/^@[a-zA-Z0-9_-]+$/));});
 it('adds all selected shortcuts together',()=>expect(addBatch(emptyState(),[route(),route({id:'2',keyword:'@two',url:'https://two.example'})]).shortcuts).toHaveLength(2));
 it('rejects invalid keywords without changing existing state',()=>{const s=emptyState();expect(()=>addBatch(s,[route(),route({id:'2',keyword:'invalid'})])).toThrow();expect(s.shortcuts).toEqual([]);});
 it('rejects keyword collisions in the batch',()=>expect(()=>addBatch(emptyState(),[route(),route({id:'2',url:'https://two.example'})])).toThrow('already exists'));
 it('revalidates URLs saved by another window since preview',()=>{const s={...emptyState(),shortcuts:[route()]};expect(()=>addBatch(s,[route({id:'2',keyword:'@two'})])).toThrow('already has');expect(s.shortcuts).toHaveLength(1);});
 it('rejects an empty batch and repeated IDs',()=>{expect(()=>addBatch(emptyState(),[])).toThrow('Select');expect(()=>addBatch(emptyState(),[route(),route({keyword:'@two',url:'https://two.example'})])).toThrow('ID');});
 it('supports old backups without new fields',()=>{const s=parseState({settings:{schemaVersion:1},shortcuts:[route()]});expect(s.shortcuts[0].reuseExistingTab).toBeUndefined();expect(s.shortcuts[0].pinned).toBeUndefined();});
 it('roundtrips all tab options through backup validation',()=>{const s={...emptyState(),shortcuts:[route({reuseExistingTab:false,groupName:'Work'}),route({id:'2',keyword:'@two',url:'https://two.example/',pinned:true})]};expect(parseState(JSON.parse(JSON.stringify(s)))).toEqual(s);});
 it.each([{reuseExistingTab:'yes'},{pinned:1},{groupName:9},{groupName:'a'.repeat(81)},{pinned:true,groupName:'Work'}])('rejects malformed tab settings %#',patch=>expect(()=>parseState({...emptyState(),shortcuts:[{...route(),...patch}]})).toThrow());
 it('trims group names',()=>expect(validateShortcut(route({groupName:' Work '}),[]).groupName).toBe('Work'));
});
