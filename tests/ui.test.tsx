// @vitest-environment jsdom
import React from 'react';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,within,waitFor} from '@testing-library/react';
import {App} from '../src/main';
import {emptyState,type State} from '../src/models';
import {addBatch} from '../src/bulk';
import {upsertWithGroup} from '../src/group-membership';
import {parseState} from '../src/validation';
describe('accessible shortcut and bulk controls',()=>{
 let data:State;
 beforeEach(()=>{
  data=emptyState();
  vi.stubGlobal('matchMedia',()=>({matches:false,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
  HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','');};
  HTMLDialogElement.prototype.close=function(){this.removeAttribute('open');};
  vi.stubGlobal('chrome',{
   storage:{local:{get:vi.fn(async()=>({quickroute:data}))},onChanged:{addListener:vi.fn(),removeListener:vi.fn()}},
   tabs:{group:vi.fn(),query:vi.fn(async()=>[
    {id:1,windowId:1,url:'https://one.example/',title:'First page',highlighted:true},
    {id:2,windowId:1,url:'https://two.example/',title:'Second page',highlighted:false},
    {id:3,windowId:1,url:'about:config',title:'Restricted',highlighted:false}
   ])},tabGroups:{query:vi.fn(async()=>[{id:1,title:'Work',windowId:1}])},windows:{getCurrent:vi.fn(async()=>({id:1}))},
   runtime:{sendMessage:vi.fn(async(m)=>{data=m.action==='bulk'?parseState(addBatch(data,m.shortcuts)):upsertWithGroup(data,m.shortcut,m.groupId);return {ok:true,state:data};}),openOptionsPage:vi.fn()}
  });
 });
 afterEach(()=>{cleanup();vi.unstubAllGlobals();});
 it('opens the editor, makes pin and group mutually exclusive, and saves reuse preferences',async()=>{
  render(<App/>);await screen.findByRole('button',{name:'+ Add'});fireEvent.click(screen.getByRole('button',{name:'+ Add'}));
  const dialog=screen.getByRole('dialog',{name:'New shortcut'}),ui=within(dialog);
  fireEvent.change(ui.getByLabelText('Name'),{target:{value:'Dashboard'}});
  fireEvent.change(ui.getByLabelText('Keyword'),{target:{value:'@work'}});
  fireEvent.change(ui.getByLabelText('Destination URL'),{target:{value:'https://example.com/'}});
  fireEvent.change(ui.getByLabelText('New group name (optional)'),{target:{value:'Work'}});
  fireEvent.click(ui.getByLabelText('Open as a pinned tab'));
  expect((ui.getByLabelText('New group name (optional)') as HTMLInputElement).value).toBe('');
  expect((ui.getByLabelText('New group name (optional)') as HTMLInputElement).disabled).toBe(true);
  expect((ui.getByLabelText('Switch to an already-open destination') as HTMLInputElement).checked).toBe(true);
  fireEvent.click(ui.getByLabelText('Switch to an already-open destination'));
  fireEvent.click(ui.getByRole('button',{name:'Save shortcut'}));
  await screen.findByRole('status');
  expect(data.shortcuts[0]).toMatchObject({pinned:true,groupName:'',reuseExistingTab:false});
  expect(screen.queryByRole('dialog',{name:'New shortcut'})).toBeNull();
 });
 it('preselects browser-selected tabs and creates all reviewed rows with one save',async()=>{
  render(<App/>);fireEvent.click(await screen.findByRole('button',{name:'Add open tabs'}));
  const dialog=screen.getByRole('dialog',{name:'Add open tabs'}),ui=within(dialog);
  await ui.findByLabelText('Keyword for tab 1');
  expect(ui.getByRole('button',{name:'Add 1 shortcut'})).toBeDefined();
  expect(ui.getByText(/1 unsupported/)).toBeDefined();
  fireEvent.click(ui.getByRole('button',{name:'Select all'}));
  fireEvent.change(ui.getByLabelText('Keyword for tab 2'),{target:{value:'@second'}});
  fireEvent.click(ui.getByRole('button',{name:'Add 2 shortcuts'}));
  await waitFor(()=>expect(data.shortcuts).toHaveLength(2));
  expect(chrome.runtime.sendMessage).toHaveBeenCalledTimes(1);
  expect(data.shortcuts[1]).toMatchObject({keyword:'@second',openInNewTab:true,reuseExistingTab:true});
  await waitFor(()=>expect(screen.queryByRole('dialog',{name:'Add open tabs'})).toBeNull());
 });
 it('keeps the review open and writes nothing on a duplicate keyword',async()=>{
  render(<App/>);fireEvent.click(await screen.findByRole('button',{name:'Add open tabs'}));
  const ui=within(screen.getByRole('dialog',{name:'Add open tabs'}));
  await ui.findByLabelText('Keyword for tab 2');
  fireEvent.click(ui.getByRole('button',{name:'Select all'}));
  fireEvent.change(ui.getByLabelText('Keyword for tab 2'),{target:{value:'@first-page'}});
  fireEvent.click(ui.getByRole('button',{name:'Add 2 shortcuts'}));
  expect(await ui.findByRole('alert')).toHaveProperty('textContent','That keyword already exists.');
  expect(chrome.runtime.sendMessage).not.toHaveBeenCalled();expect(data.shortcuts).toEqual([]);
 });
 it('enables Make a group for selected tabs and saves one multi-page keyword',async()=>{
  render(<App/>);fireEvent.click(await screen.findByRole('button',{name:'Add open tabs'}));
  const ui=within(screen.getByRole('dialog',{name:'Add open tabs'}));await ui.findByLabelText('Keyword for tab 1');
  fireEvent.click(ui.getByRole('button',{name:'Clear selection'}));expect((ui.getByRole('button',{name:'Make a group'}) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(ui.getByRole('button',{name:'Select all'}));fireEvent.click(ui.getByRole('button',{name:'Make a group'}));
  fireEvent.change(ui.getByLabelText('Group name'),{target:{value:'Work'}});fireEvent.change(ui.getByLabelText('Group keyword'),{target:{value:'@work'}});
  fireEvent.click(ui.getByRole('button',{name:'Save group shortcut'}));await waitFor(()=>expect(data.shortcuts).toHaveLength(1));
  expect(data.shortcuts[0]).toMatchObject({keyword:'@work',groupName:'Work',urls:['https://one.example/','https://two.example/']});
  expect(chrome.runtime.sendMessage).toHaveBeenCalledTimes(1);
 });
 it('lets a saved group be renamed and its page list edited',async()=>{
  data.shortcuts=[{id:'g',name:'Work',groupName:'Work',keyword:'@work',url:'https://one.example/',urls:['https://one.example/','https://two.example/'],enabled:true,openInNewTab:true,createdAt:1,updatedAt:1}];
  render(<App/>);fireEvent.click(await screen.findByRole('button',{name:'Edit'}));
  const ui=within(screen.getByRole('dialog',{name:'Edit shortcut'}));
  expect((ui.getByLabelText('Group pages (one URL per line)') as HTMLTextAreaElement).value).toBe('https://one.example/\nhttps://two.example/');
  fireEvent.change(ui.getByLabelText('Name'),{target:{value:'Study'}});
  fireEvent.change(ui.getByLabelText('Group pages (one URL per line)'),{target:{value:'https://three.example/\nhttps://four.example/'}});
  fireEvent.click(ui.getByRole('button',{name:'Save shortcut'}));
  await waitFor(()=>expect(data.shortcuts[0].groupName).toBe('Study'));
  expect(data.shortcuts[0]).toMatchObject({url:'https://three.example/',urls:['https://three.example/','https://four.example/']});
 });
 it('adds an existing individual shortcut to a saved group only after Add and Save',async()=>{
  data.shortcuts=[{id:'page',name:'Page',keyword:'@page',url:'https://page.example/',enabled:true,openInNewTab:false,createdAt:1,updatedAt:1},{id:'g',name:'Work',groupName:'Work',keyword:'@work',url:'https://one.example/',urls:['https://one.example/'],enabled:true,openInNewTab:true,createdAt:1,updatedAt:1}];
  render(<App/>);await screen.findByRole('button',{name:'Page'});fireEvent.click(screen.getAllByRole('button',{name:'Edit'})[0]);
  const ui=within(screen.getByRole('dialog',{name:'Edit shortcut'}));fireEvent.click(ui.getByRole('button',{name:'Add to a group'}));
  await ui.findByRole('option',{name:'Work (@work)'});
  await waitFor(()=>expect((ui.getByRole('combobox',{name:'Existing group'}) as HTMLSelectElement).disabled).toBe(false));
  fireEvent.change(ui.getByRole('combobox',{name:'Existing group'}),{target:{value:'saved:g'}});
  expect(data.shortcuts.find(s=>s.id==='g')?.urls).toEqual(['https://one.example/']);
  fireEvent.click(ui.getByRole('button',{name:'Add'}));expect(chrome.runtime.sendMessage).not.toHaveBeenCalled();
  fireEvent.click(ui.getByRole('button',{name:'Save shortcut'}));
  await waitFor(()=>expect(data.shortcuts.find(s=>s.id==='g')?.urls).toEqual(['https://one.example/','https://page.example/']));
  expect(data.shortcuts.find(s=>s.id==='page')).toMatchObject({keyword:'@page',groupName:'Work'});
 });
 it('fetches browser groups and stages a dropdown choice without saving on Add',async()=>{
  render(<App/>);fireEvent.click(await screen.findByRole('button',{name:'+ Add'}));
  const ui=within(screen.getByRole('dialog',{name:'New shortcut'}));fireEvent.click(ui.getByRole('button',{name:'Add to a group'}));
  await ui.findByRole('option',{name:'Work'});
  await waitFor(()=>expect((ui.getByRole('combobox',{name:'Existing group'}) as HTMLSelectElement).disabled).toBe(false));
  fireEvent.change(ui.getByRole('combobox',{name:'Existing group'}),{target:{value:'browser:Work'}});fireEvent.click(ui.getByRole('button',{name:'Add'}));
  expect((ui.getByLabelText('New group name (optional)') as HTMLInputElement).value).toBe('Work');expect(chrome.runtime.sendMessage).not.toHaveBeenCalled();
  fireEvent.click(ui.getByRole('button',{name:'Undo group choice'}));expect((ui.getByLabelText('New group name (optional)') as HTMLInputElement).value).toBe('');
 });
 it('uses Unicode-v-compatible keyword patterns in both editors',async()=>{
  render(<App/>);fireEvent.click(await screen.findByRole('button',{name:'+ Add'}));
  const pattern=(screen.getByLabelText('Keyword') as HTMLInputElement).pattern;
  const regexp=new RegExp('^(?:'+pattern+')$','v');
  expect(regexp.test('@my-work_2')).toBe(true);expect(regexp.test('@bad space')).toBe(false);
  fireEvent.click(screen.getByRole('button',{name:'Close form'}));fireEvent.click(screen.getByRole('button',{name:'Add open tabs'}));
  await screen.findByLabelText('Keyword for tab 1');fireEvent.click(screen.getByRole('button',{name:'Make a group'}));
  expect((screen.getByLabelText('Group keyword') as HTMLInputElement).pattern).toBe(pattern);
 });
 it('cancels bulk review without changing saved data',async()=>{
  render(<App/>);fireEvent.click(await screen.findByRole('button',{name:'Add open tabs'}));
  const ui=within(screen.getByRole('dialog',{name:'Add open tabs'}));await ui.findByLabelText('Keyword for tab 1');
  fireEvent.click(ui.getByRole('button',{name:'Cancel'}));expect(chrome.runtime.sendMessage).not.toHaveBeenCalled();expect(data.shortcuts).toEqual([]);
 });
});
