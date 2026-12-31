'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const lib = require('./core.js');
const read = f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/\r\n/g,'\n');
test('nominal profiles and gate conversion',()=>{
  assert.deepEqual(lib.references.map(d=>[d.w,d.h]),[[150,150],[200,200],[250,250],[309,248],[200.66,200.66]]);
  assert.equal(lib.inches(lib.references[4].w),7.9);
});
for(const d of lib.references) test(d.id+' has the expected extents and matching exports',()=>{
  const polygon=lib.profile(d);
  assert.equal(Math.min(...polygon.flat()),0);
  assert.equal(Math.max(...polygon.map(p=>p[0])),d.w);
  assert.equal(Math.max(...polygon.map(p=>p[1])),d.h);
  assert.equal(read(d.id+'.dxf'),lib.dxf(d).replace(/\r\n/g,'\n'));
  assert.equal(read(d.id+'.scad'),lib.scad(d));
  const step=read(d.id+'.step');
  assert.match(step,/ISO-10303-21;/);
  assert.match(step,/MANIFOLD_SOLID_BREP/);
  assert.equal((lib.dxf(d,false).match(/\bLINE\b/g)||[]).length,polygon.length);
  assert(!lib.dxf(d,false).includes('\r\nTEXT\r\n'));
});
test('invalid sections and unknown profiles fail',()=>{
  const d=lib.references[1];
  for(const changes of [{w:0},{h:2},{z:Infinity},{web:200},{family:'tube'},{w:1.0001},{z:'3'}]) {
    assert.throws(()=>lib.dxf({...d,...changes}),RangeError);
    assert.throws(()=>lib.scad({...d,...changes}),RangeError);
  }
});
test('custom dimensions update both outputs',()=>{
  const d={...lib.references[0],h:180,w:240.5,z:24,web:5};
  assert.ok(lib.dxf(d).includes('240.5 mm'));
  assert.ok(lib.scad(d).includes('z = 24;'));
  assert.deepEqual(lib.profile(d)[2],[5,175]);
});
