/* Layout geometry. Coordinates in millimeters. No holes or fabrication data. */
'use strict';
const Library = (() => {
  const references = [
    ...[150,200,250].map(n=>({
      id:'shelf-'+n, family:'shelf', title:'Shelf bracket', short:'Equal arms',
      w:n,h:n,z:30,web:4, source:'decorative-shelf-brackets.html',
      known:'Equal outside arm lengths of '+n+' mm.',
      assumed:'A plain L replaces the decorative brace. The 4 mm wall and 30 mm breadth are examples.'
    })),
    {
      id:'closet-309', family:'closet', title:'Closet support', short:'Side envelope',
      w:309,h:248,z:30,web:0,source:'closet-shelf-rod-bracket.html',
      known:'The reference setting measures 309 mm deep and 248 mm high.',
      assumed:'The bounding box uses an example breadth of 30 mm. Rod seat, travel and mounting details are omitted.'
    },
    {
      id:'gate-7_9', family:'gate', title:'Gate corner',short:'Corner envelope',
      w:200.66,h:200.66,z:3,web:0,source:'wood-gate-hardware-kit.html',
      known:'Two nominal 7.9 in legs and a listed thickness of 3 mm.',
      assumed:'This triangle omits holes, bends and edge details. 200.66 mm is a unit conversion, with no added precision.'
    }
  ];
  function validate(d) {
    if (!references.some(r=>r.family===d.family)) throw new RangeError('Unknown layout family.');
    for (const k of ['w','h','z',...(d.family==='shelf'?['web']:[])]) {
      const x=d[k];
      if (typeof x!=='number'||!Number.isFinite(x)||x<0.1||x>10000||
          Math.abs(x-Math.round(x*1000)/1000)>1e-9)
        throw new RangeError('Use 0.1 to 10,000 mm with up to three decimal places.');
    }
    if (d.family==='shelf' && d.web>=Math.min(d.w,d.h))
      throw new RangeError('The L wall must be thinner than both arms.');
    return d;
  }
  function profile(d) {
    const {w,h,web:t}=validate(d);
    if (d.family==='shelf') return [[0,0],[t,0],[t,h-t],[w,h-t],[w,h],[0,h]];
    if (d.family==='gate') return [[0,0],[w,0],[0,h]];
    return [[0,0],[w,0],[w,h],[0,h]];
  }
  const inches = n => Number((n/25.4).toFixed(4));
  const format = n => Number(n.toFixed(6));
  function dxf(d,annotations=true) {
    const outline=profile(d);
    const {w,h}=d;
    const lines=[];
    const add=(...args)=>lines.push(...args);
    const line=(layer,[x,y],[a,b])=>add(0,'LINE',8,layer,10,format(x),20,format(y),30,0,11,format(a),21,format(b),31,0);
    const text=(x,y,size,value,angle=0)=>add(0,'TEXT',8,'NOTES',10,format(x),20,format(y),30,0,40,format(size),1,value,50,angle);
    const size=Math.max(w,h)/28, gap=size*2.65;
    const layers=[['0',7],['REFERENCE',7],['DIMENSIONS',4],['NOTES',2]];
    add(999,'Bolzuno layout only. One unit = one millimeter. No cut or drill data.',
      0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1009',9,'$LUNITS',70,2,9,'$LUPREC',70,3,
      9,'$EXTMIN',10,annotations?-gap-size*2:0,20,annotations?-size*5:0,30,0,
      9,'$EXTMAX',10,annotations?Math.max(w,size*37):w,20,annotations?h+gap+size*2:h,30,0,
      0,'ENDSEC',0,'SECTION',2,'TABLES',0,'TABLE',2,'LTYPE',70,1,
      0,'LTYPE',2,'CONTINUOUS',70,0,3,'Solid line',72,65,73,0,40,0,0,'ENDTAB',
      0,'TABLE',2,'LAYER',70,layers.length);
    layers.forEach(([id,color])=>add(0,'LAYER',2,id,70,0,62,color,6,'CONTINUOUS'));
    add(0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'BLOCKS',0,'ENDSEC',0,'SECTION',2,'ENTITIES');
    outline.forEach((p,i)=>line('REFERENCE',p,outline[(i+1)%outline.length]));
    if(annotations) {
      const mark=(a,b)=>line('DIMENSIONS',a,b);
      const tick=(x,y)=>mark([x-size*.32,y-size*.32],[x+size*.32,y+size*.32]);
      mark([0,h+gap],[w,h+gap]); mark([-gap,0],[-gap,h]);
      for(const x of [0,w]) { mark([x,h+size*.3],[x,h+gap+size*.52]); tick(x,h+gap); }
      for(const y of [0,h]) { mark([-size*.3,y],[-gap-size*.52,y]); tick(-gap,y); }
      text(Math.max(0,w/2-size*2.7),h+gap+size*.45,size,w+' mm');
      text(-gap-size*.42,Math.max(0,h/2-size*2.7),size,h+' mm',90);
      text(0,-size*2.2,size*.78,'LAYOUT ONLY  /  1 UNIT = 1 mm  /  XY');
      text(0,-size*3.8,size*.78,'NO DRILLING, CUTTING OR LOAD DATA');
    }
    add(0,'ENDSEC',0,'EOF');
    return lines.join('\r\n')+'\r\n';
  }
  function scad(d) {
    validate(d);
    const poly={
      shelf:'[[0,0],[t,0],[t,h-t],[w,h-t],[w,h],[0,h]]',
      gate:'[[0,0],[w,0],[0,h]]',
      closet:'[[0,0],[w,0],[w,h],[0,h]]'
    }[d.family];
    const note = d.family==='shelf'?'// t and z are example dimensions. No brace or hole pattern.':
      d.family==='closet'?'// z is an example breadth. Bounding volume only.':'// Triangular approximation only. No holes or bends.';
    return [
      '// Bolzuno '+d.family+' layout in mm. For visualization only.',
      '// Do not use for fabrication, installation or load calculations.',note,
      'w = '+d.w+';', 'h = '+d.h+';', 'z = '+d.z+';',
      ...(d.family==='shelf'?['t = '+d.web+';', 'assert(t > 0 && t < min(w,h));']:[]),
      'assert(w > 0 && h > 0 && z > 0);','linear_extrude(height = z)',
      '    polygon(points = '+poly+');',''
    ].join('\n');
  }
  return {references,validate,profile,inches,dxf,scad};
})();
if (typeof module!=='undefined') module.exports=Library;
