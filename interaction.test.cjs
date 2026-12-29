/* Execute the production script against a lightweight DOM interface mock.
 * This tests event wiring and state changes, not layout or browser accessibility.
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

class Element {
  constructor({dataset = {}, attrs = {}, value='', hidden=false, disabled=false} = {}) {
    Object.assign(this,{dataset,attrs,value,hidden,disabled,textContent:'',events:{},focused:false,selected:false});
  }
  addEventListener(type,fn){(this.events[type]??=[]).push(fn);}
  getAttribute(name){return this.attrs[name];}
  setAttribute(name,value){this.attrs[name]=value;}
  focus(){this.focused=true;}
  select(){this.selected=true;}
  trigger(type,extra = {}) {
    const event = {prevented:false,preventDefault(){this.prevented=true;},...extra};
    for (const fn of this.events[type]??[]) fn(event);
    return event;
  }
}
function environment(mobile=true){
  const root=new Element({dataset:{theme:'dark'}});
  const store=new Map();
  const form=new Element();
  const draft=new Element();
  const service=new Element();
  const fields=new Element({disabled:true});
  const panel=new Element({hidden:true});
  const status=new Element();
  const theme=new Element();
  const menu=new Element({attrs:{'aria-expanded':'false'}});
  const nav=new Element();
  const filterStatus=new Element();
  const filterKinds=['all','web','brand','content'];
  const filters=filterKinds.map(filter=>new Element({dataset:{filter}}));
  const cards=filterKinds.slice(1).map(category=>new Element({dataset:{category}}));
  const navLink=new Element();
  const serviceLink=new Element({dataset:{service:'Brand refresh'}});
  const selectors={'#theme':theme,'.menu-toggle':menu,'#main-nav':nav,'#filter-status':filterStatus,'#inquiry-form':form,'#service':service,'#form-status':status,'#draft-panel':panel,'#draft':draft,'#copy-draft':new Element(),'#inquiry-fields':fields};
  const sets={'#main-nav a':[navLink],'.filter':filters,'.project-card':cards,'[data-service]':[serviceLink]};
  const doc=new Element();
  doc.documentElement=root;
  doc.querySelector=selector=>selectors[selector];
  doc.querySelectorAll=selector=>sets[selector]??[];
  const media=new Element(); media.matches=mobile;
  const context={document:doc,localStorage:{setItem:(key,value)=>store.set(key,value)},matchMedia:()=>media,navigator:{},FormData:class {
    constructor(){return Object.entries({name:'Alex',email:'alex@example.com',service:service.value,message:'Practice inquiry.'});}
  }};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'app.js'),'utf8'),context,{filename:'app.js'});
  return {root,form,draft,service,fields,panel,status,theme,menu,nav,filters,cards,filterStatus,doc,media,store,serviceLink,navLink};
}
test('production mobile event wiring works, including keyboard escape',()=>{
  const e=environment();
  assert.equal(e.nav.hidden,true);
  assert.equal(e.menu.hidden,false);
  e.menu.trigger('click');
  assert.equal(e.nav.hidden,false);
  assert.equal(e.menu.getAttribute('aria-expanded'),'true');
  e.doc.trigger('keydown',{key:'Escape'});
  assert.equal(e.nav.hidden,true);
  assert.equal(e.menu.getAttribute('aria-expanded'),'false');
  assert.equal(e.menu.focused,true);
  e.media.matches=false;e.media.trigger('change');
  assert.equal(e.nav.hidden,false);
  assert.equal(e.menu.hidden,true);
});
test('production theme listener persists preference and filter updates visibility',()=>{
  const e=environment(false);
  assert.equal(e.theme.value,'dark');
  e.theme.value='light';e.theme.trigger('change');
  assert.equal(e.root.dataset.theme,'light');
  assert.equal(e.store.get('fieldwork.theme'),'light');
  e.filters[2].trigger('click');
  assert.deepEqual(e.cards.map(c=>c.hidden),[true,false,true]);
  assert.equal(e.filters[2].getAttribute('aria-pressed'),'true');
  assert.equal(e.filterStatus.textContent,'1 concept shown.');
});
test('production inquiry enables only after wiring handler and drafts privately',()=>{
  const e=environment(false);
  assert.equal(e.fields.disabled,false);
  e.serviceLink.trigger('click');
  assert.equal(e.service.value,'Brand refresh');
  const event=e.form.trigger('submit');
  assert.equal(event.prevented,true);
  assert.equal(e.panel.hidden,false);
  assert.match(e.draft.value,/Service: Brand refresh/);
  assert.equal(e.status.textContent,'Draft ready. Nothing has been sent.');
  e.form.trigger('input');
  assert.equal(e.panel.hidden,true);
});
