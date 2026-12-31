'use strict';
const fs=require('node:fs');
const path=require('node:path');
const lib=require('./core.js');
const catalog=['id,family,width_mm,height_mm,z_mm,example_wall_mm,z_assumption,public_dimensions'];
function write(name,content) {
  fs.writeFileSync(path.join(__dirname,name),content);
}
for(const d of lib.references) {
  write(d.id+'.dxf',lib.dxf(d));
  write(d.id+'.scad',lib.scad(d));
  catalog.push([d.id,d.family,d.w,d.h,d.z,d.web||'',d.family==='gate'?'nominal':'illustrative','https://bolzuno.com/'+d.source].join(','));
}
write('catalog.csv',catalog.join('\r\n')+'\r\n');
console.log('Generated', lib.references.length, 'DXF and OpenSCAD pairs with catalog.csv');
