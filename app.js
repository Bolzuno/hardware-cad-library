'use strict';
(() => {
  let selected, current;
  const keys=['w','h','z','web'];
  const names={shelf:'Shelf bracket',gate:'Gate corner',closet:'Closet support'};
  const pts=arr=>arr.map(p=>p.join(',')).join(' ');
  const thumb=d=>{
    const outline=Library.profile(d.family==='shelf'?{...d,web:d.w*.13}:d);
    return `<svg aria-hidden="true" viewBox="0 0 48 48"><polygon points="${pts(outline.map(([x,y])=>[7+x/d.w*34,41-y/d.h*34]))}" fill="#365970"/><path d="M7 6h34" fill="none" stroke="#f76d21" stroke-width="2"/></svg>`;
  };
  function render(d) {
    const poly=Library.profile(d);
    const mobile=matchMedia('(max-width:550px)').matches;
    const s=Math.min(258/d.w,180/d.h);
    const right=229+d.w*s/2, left=229-d.w*s/2, top=156-d.h*s/2, bottom=156+d.h*s/2;
    const isoScale=Math.min(247/((d.w+d.z)*.86),204/(d.h+(d.w+d.z)*.39));
    const project=([x,y],z=0)=>[599+(x-d.w/2-z+d.z/2)*isoScale*.86,147+((x-d.w/2+z-d.z/2)*.39-y+d.h/2)*isoScale];
    const visible=poly.map(([x,y],i)=>{
      const [a,b]=poly[(i+1)%poly.length];
      const face=[project([x,y],0),project([a,b],0),project([a,b],d.z),project([x,y],d.z)];
      // A counterclockwise ring is viewed from the positive x, y and z sides.
      return b-y-(a-x)>0 ? `<polygon points="${pts(face)}" fill="${b===y?'#ffad6f':'#e87b35'}"/>`:'';
    }).join('');
    byId('drawing').innerHTML=`<svg viewBox="0 0 800 310" role="img" aria-label="Layout drawing. X ${d.w} mm, Y ${d.h} mm, extrusion ${d.z} mm.">
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#31516b" stroke-width=".8"/></pattern>
        <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 0L9 9" fill="none" stroke="#8dbee0" stroke-width="1"/></pattern>
      </defs>
      <rect x="16" y="12" width="768" height="252" fill="url(#grid)"/>
      <path d="M404 20V260" fill="none" stroke="#40617b" stroke-dasharray="3 5"/>
      <rect x="${left}" y="${top}" width="${d.w*s}" height="${d.h*s}" fill="none" stroke="#7490a6" stroke-dasharray="5 5"/>
      <polygon points="${pts(poly.map(([x,y])=>[left+x*s,bottom-y*s]))}" fill="url(#hatch)" stroke="#d2ebff" stroke-width="2"/>
      <g stroke="#ff9c59" stroke-width="1.5">
        <path d="M${left} ${top-18}H${right}M${left} ${top-26}v23 M${right} ${top-26}v23"/>
        <path d="M${left-16} ${top}V${bottom}M${left-23} ${top}h20M${left-23} ${bottom}h20"/>
      </g>
      <g fill="#fdd8b8" text-anchor="middle" font-weight="bold" font-size="${mobile?23:16}">
        <text x="229" y="${top-28}">${d.w}</text>
        <text transform="translate(${left-27} 156) rotate(-90)">${d.h}</text>
      </g>
      <g stroke="#ffe5c5" stroke-linejoin="round" stroke-width="1.1">
        ${visible}
        <polygon points="${pts(poly.map(p=>project(p,d.z)))}" fill="#94bdd2" stroke="#e8f5fe"/>
      </g>
      <g text-anchor="middle" font-size="${mobile?20:14}" fill="#e2f3ff">
        <text x="213" y="286">PROFILE · 2D</text><text x="599" y="286">LAYOUT · Z ${d.z} mm</text>
      </g>
    </svg>`;
  }
  function update() {
    const next={...selected};
    for(const k of keys) next[k]=Number(byId(k).value);
    try {
      current=Library.validate(next);
      byId('error').textContent='';
    } catch(e) {
      current=null;
      byId('error').textContent=e.message;
    }
    const changed=keys.some(k=>next[k]!==selected[k]);
    for (const k of keys) byId(k).setAttribute('aria-invalid',String(
      !(k==='web'&&byId('webLabel').hidden) &&
      (!byId(k).validity.valid || (k==='web' && next.web>=Math.min(next.w,next.h)))));
    byId('step').hidden=changed||!current;
    byId('custom').hidden=!current||!changed;
    byId('viewport').hidden=!current;
    for (const k of ['dxf','scad','print']) byId(k).disabled=!current;
    byId('equiv').textContent=current?`X × Y   ${Library.inches(next.w)} × ${Library.inches(next.h)} in`:'';
    if(!current) return;
    byId('drawingId').textContent=changed?'Custom layout':selected.id;
    byId('part').textContent=names[next.family]+(changed?' · custom':'');
    byId('assumed').textContent=changed?'Custom dimensions replace the example values in the simplified model. Published dimensions above refer only to the original reference.':selected.assumed;
    render(next);
  }
  function choose(d) {
    selected=d;
    for(const k of keys) byId(k).value=d[k];
    byId('webLabel').hidden=d.family!=='shelf';
    byId('web').disabled=d.family!=='shelf';
    byId('source').href=`https://bolzuno.com/${d.source}?utm_source=github&utm_medium=referral&utm_campaign=hardware_tools&utm_content=${d.id}`;
    byId('known').textContent=d.known;
    byId('step').href=d.id+'.step';
    for (const el of byId('profiles').children) el.setAttribute('aria-pressed',el.dataset.id===d.id);
    update();
  }
  for (const d of Library.references) {
    const button=document.createElement('button');
    button.dataset.id=d.id;
    button.innerHTML=thumb(d)+`<span>${d.title}<small>${d.family==='gate'?'7.9 × 7.9 in':d.w+' × '+d.h+' mm'}</small></span>`;
    button.onclick=()=>choose(d);
    byId('profiles').append(button);
  }
  for(const k of keys) byId(k).addEventListener('input',update);
  byId('reset').onclick=()=>choose(selected);
  byId('print').onclick=()=>window.print();
  function filename() {
    return keys.some(k=>current[k]!==selected[k]) ? 'custom-'+selected.family : selected.id;
  }
  byId('dxf').onclick=()=>saveFile(filename()+'.dxf',Library.dxf(current,byId('notes').checked),'application/dxf');
  byId('scad').onclick=()=>saveFile(filename()+'.scad',Library.scad(current));
  matchMedia('(max-width:550px)').addEventListener('change',()=>{ if (current) render(current); });
  choose(Library.references[1]);
})();
