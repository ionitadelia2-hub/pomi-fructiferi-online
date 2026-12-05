const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
test('root packaging adds 2 lei per tree, keeps ages and separates cart lines',()=>{
 let packed=false, age='2', base=19;
 const handlers={}; const storage={};
 const document={
  addEventListener:(name,fn)=>handlers[name]=fn,
  querySelectorAll:()=>[],getElementById:()=>null,
  querySelector:(selector)=>{
   if(selector==='[data-product-quantity]')return {value:3};
   if(selector==='[data-product-variant]')return {options:[{value:age,dataset:{price:base}}],selectedIndex:0};
   if(selector==='[data-root-options]')return {dataset:{basePrice:19}};
   if(selector.includes('root-type'))return {value:packed?'ambalata':'nuda'};
   return null;
  }
 };
 const c=vm.createContext({document,window:{},setTimeout:()=>{},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v}});
 vm.runInContext(fs.readFileSync('src/js/cart.js','utf8'),c);
 const button={dataset:{productSlug:'mar'},textContent:'Adaugă'};
 const click=()=>handlers.click({target:{closest:s=>s==='.add-to-cart'?button:null}});
 click(); packed=true; click(); age='3';base=27;click();
 const cart=JSON.parse(storage['pomi-fructiferi-cart']);
 assert.deepEqual(cart.map(x=>[x.variant,x.unit_price,x.quantity]),[['2',19,3],['2-ambalata',21,3],['3-ambalata',29,3]]);
 assert.equal(cart.reduce((sum,x)=>sum+x.quantity*x.unit_price,0),207);
 c.window.PRODUCTS=[{slug:'mar',family:'pomi-fructiferi',price:19}];
 vm.runInContext(fs.readFileSync('src/js/checkout.js','utf8'),c);
 assert.equal(vm.runInContext('getCheckoutSubtotalCents(getCheckoutItems())',c),20700);
 assert.match(vm.runInContext('formatTreeVariant({family:"pomi-fructiferi"}, "3-ambalata")',c),/3 ani · Rădăcină ambalată/);
});
test('Worker independently prices packaged trees and leaves other products unchanged',()=>{
 const products={tree:{image:'https://pomifructiferionline.ro/images/pomi-fructiferi/mar/a.png',variants:{2:19,3:27,4:35}},
  column:{image:'/images/pomi-columnari/mar/a.png',variants:{2:24}},
  mosmon:{image:'/images/pomi-fructiferi/mosmon/a.png',price:29},
  vine:{image:'/images/vita-de-vie/a.png',variants:{2:15}},
  glob:{image:'/images/craciun/a.jpg',price:25}};
 const c=vm.createContext({PRODUCTS:products,URL});
 const patch=fs.readFileSync('worker-patches/root-packaging.js','utf8');
 vm.runInContext(patch,c);vm.runInContext(patch,c);
 assert.equal(products.tree.variants['2-ambalata'],21);
 assert.equal(products.tree.variants['4-ambalata'],37);
 assert.equal(products.column.variants['2-ambalata'],26);
 assert.equal(products.mosmon.variants['ambalata'],31);
 assert.equal(products.mosmon.variants[''],29);
 assert.equal(products.vine.variants['2-ambalata'],undefined);
 assert.equal(products.glob.variants,undefined);
 assert.equal(products.tree.variants['2-ambalata-ambalata'],undefined);
 assert.equal(vm.runInContext('formatOrderVariant("2-ambalata")',c),'2 ani · Rădăcină ambalată');
});
