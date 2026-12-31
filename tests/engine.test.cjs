const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../engine.js');
test('10 unique presets with required categories',()=>{
 assert.equal(M.PRESETS.length,10);
 assert.equal(new Set(M.PRESETS.map(p=>p.id)).size,10);
 for(const id of ['snow','smoke','sparks','neon','paper','type','chart','highlight']) assert.ok(M.PRESETS.some(p=>p.id===id));
});
test('sanitize clamps invalid values and aspect safely',()=>{
 const c=M.config({id:'unknown',seed:-2,speed:99,intensity:-9,color:'x',format:'bad'});
 assert.equal(c.id,M.PRESETS[0].id); assert.ok(c.seed>=0);
 assert.equal(c.speed,2.5); assert.equal(c.intensity,0); assert.equal(c.format,'9:16');
 assert.match(c.color,/^#[0-9a-f]{6}$/i); assert.equal(c.version,1);
});
test('dimensions and JSON roundtrip',()=>{
 assert.deepEqual(M.dimensions('9:16'),[540,960]);
 assert.deepEqual(M.dimensions('16:9'),[960,540]);
 const c=M.config({id:'chart',seed:83,format:'16:9',color:'#fbab42',speed:1.5,intensity:.6});
 assert.deepEqual(M.config(JSON.parse(JSON.stringify(c))), c);
});
test('seed random numbers reproducible and distinct',()=>{
 assert.equal(M.random(25,7),M.random(25,7));
 assert.notEqual(M.random(25,7),M.random(25,8));
 for(let i=0;i<100;i++) assert.ok(M.random(22,i)>=0 && M.random(22,i)<1);
});
test('clean export omits demo labels when explicitly disabled',()=>{
 assert.equal(M.config({labels:false}).labels,false);
 assert.equal(M.config({}).labels,true);
});
