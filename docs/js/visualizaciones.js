// Gráficos, interacción y relato de seguridad ferroviaria.
const $=id=>document.getElementById(id)
const {redes,victimas}=ERA, keys=Object.keys(redes).sort((a,b)=>redes[a][0].localeCompare(redes[b][0],'es'))
const fmt=(n,d=0)=>n.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:'always'})
const pct=(x,y)=> (x>y?'+':'')+fmt(100*(x/y-1),2)+' %'
const sum=(rows,i)=>rows.reduce((n,x)=>n+x[i],0)
const table=(cols,rows)=>'<details><summary>Ver tabla de datos</summary><div class="scroll" tabindex="0"><table><thead><tr>'+cols.map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>i?'<td>'+v+'</td>':'<th scope="row">'+v+'</th>').join('')+'</tr>').join('')+'</tbody></table></div></details>'
function tabs(id,names,draw){
 const root=$(id)
 root.innerHTML=names.map(n=>'<button>'+n+'</button>').join('')
 const set=i=>{Array.from(root.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i));draw(i)}
 Array.from(root.children).forEach((b,j)=>b.onclick=()=>set(j));set(0)
}
const teal='#176b87',red='#a13d1c'
const duration=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?0:450
function chart(w,h,desc){
 return d3.create('svg').attr('viewBox',[0,0,w,h].join(' ')).attr('role','img').attr('aria-label',desc).attr('class','grafico')
}
const options=keys.map(k=>'<option value="'+k+'">'+redes[k][0]+'</option>').join('')
$('pais').innerHTML=options;$('pais').value='ES'
let severity=0
function tree(){
 const name=$('grupo').value, j=severity
 const values=ERA.desglose[name][j]
 const names=['Colisiones','Descarrilamientos','Pasos a nivel','Material en movimiento','Incendios','Otros accidentes']
 const root=d3.hierarchy({name,children:names.map((name,i)=>({name,value:values[i]}))}).sum(d=>d.value||0)
 const w=innerWidth<620?400:600,h=232
 d3.cluster().size([h,w-228])(root)
 const svg=chart(w,h,'Desglose de '+name+' por tipo de accidente')
 const g=svg.append('g').attr('transform','translate(51,0)')
 g.selectAll('path').data(root.links()).join('path').attr('d',d3.linkHorizontal().x(d=>d.y).y(d=>d.x)).attr('fill','none').attr('stroke','#5978a7').attr('stroke-width',1.8)
 g.selectAll('circle').data(root.descendants()).join('circle').attr('cx',d=>d.y).attr('cy',d=>d.x).attr('fill',teal).attr('r',4)
 g.append('text').attr('x',-9).attr('y',root.x+4).attr('text-anchor','end').text(fmt(root.value))
 g.selectAll('text.leaf').data(root.leaves()).join('text').attr('x',d=>d.y+9).attr('y',d=>d.x+4).text(d=>d.data.name)
 g.selectAll('text.amount').data(root.leaves()).join('text').attr('x',w-52).attr('text-anchor','end').attr('y',d=>d.x+4).attr('font-weight',700).text(d=>fmt(d.value))
 $('arbol').replaceChildren(svg.node())
 $('arbol').insertAdjacentHTML('beforeend','<p class="note">'+fmt(root.value)+' '+(j?'heridos graves':'fallecidos')+' · La cuarta rama agrupa accidentes a personas por material rodante en movimiento. Las ramas muestran categorías, no distancias estadísticas.</p>'+table(['Tipo','Personas'],names.map((n,i)=>[n,fmt(values[i])])))
}
$('grupo').innerHTML=Object.keys(victimas).map(n=>'<option>'+n+'</option>').join('')
$('grupo').value='Viajeros';$('grupo').onchange=tree
tabs('gravedad',['Fallecidos','Heridos graves'],j=>{
 severity=j;tree()
})
const links=[...document.querySelectorAll('#nav a')]
function progress(){
 $('avance').style.width=100*scrollY/(document.documentElement.scrollHeight-innerHeight)+'%'
 const current=links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<innerHeight*.45).pop()
 links.forEach(a=>a.classList.toggle('active',a===current))
}
addEventListener('scroll',progress,{passive:true});progress()


// Las dos tasas comparten exposición. Restarlas entre periodos admite ceros iniciales.
const ink='#102536', muted='#637783'
const networks=keys.map(k=>{
  const rows=redes[k][1]
  function period(r){
    const km=sum(r,1), n=sum(r,0), c=sum(r,2)
    return {km,n,c,a:100*n/km,b:100*c/km}
  }
  const first=period(rows.slice(0,3)), last=period(rows.slice(-3))
  return {k,name:redes[k][0],first,last,x:last.a-first.a,y:last.b-first.b}
})
const signed=n=>(n>0?'+':'')+fmt(n,2)
function profile(){
  const d=networks.find(d=>d.k===$('pais').value)
  $('ficha').innerHTML='<div class="scroll"><table><thead><tr><th>'+d.name+'</th><th>2015–17</th><th>2023–25</th></tr></thead><tbody>'+
    [['Accidentes','n'],['Colisiones','c'],['Millones de trenes-km','km',2],['Tasa de accidentes','a',2],['Tasa de colisiones','b',2]].map(([label,key,dec])=>
    '<tr><th scope="row">'+label+'</th><td>'+fmt(d.first[key],dec)+'</td><td>'+fmt(d.last[key],dec)+'</td></tr>').join('')+'</tbody></table></div><p class="nota">Tasas por 100 millones de trenes-km.</p>'
}
$('tablaRed').innerHTML=table(['País','Δ accidentes','Δ colisiones'],networks.map(d=>[d.name,signed(d.x),signed(d.y)]))
profile()
function scatter(root,step){
  const i=step===0?1:2
  const w=root.clientWidth, h=Math.min(410,Math.max(180,innerHeight*(innerWidth<=900?.255:.43)))
  const x=d3.scaleLinear([-90,30],[34,w-12]), y=d3.scaleLinear([-6,15],[h-31,22])
  const svg=chart(w,h,'Cambios de tasas por país. Nueve redes combinan menos accidentes con más colisiones. Tabla tras el gráfico.')
  root.append(svg.node())
  const active=d=>[true,d.x<0&&d.y>0,d.x>0&&d.y>0,d.k==='ES'][i]
  if(i)svg.append('rect').attr('x',i===1?x(-90):x(0)).attr('width',i===1?x(0)-x(-90):x(30)-x(0))
    .attr('y',y(15)).attr('height',y(0)-y(15)).attr('fill',i===1?'#deecef':'#f6e5dc')
  const ax=svg.append('g').attr('transform','translate(0,'+y(-6)+')').call(d3.axisBottom(x).tickValues([-80,-60,-40,-20,0,20]).tickSize(y(15)-y(-6)))
  const ay=svg.append('g').attr('transform','translate(34,0)').call(d3.axisLeft(y).tickValues([-5,0,5,10,15]).tickSize(46-w))
  for(const a of [ax,ay]){
    a.select('.domain').remove()
    a.selectAll('line').attr('stroke',n=>n?'#ccd4d5':ink).attr('stroke-dasharray',n=>'0')
  }
  svg.append('text').attr('x',34).attr('y',12).text('↑ Más colisiones')
  svg.append('text').attr('x',w-10).attr('text-anchor','end').attr('y',h-1).text('Más accidentes →')
  const dots=svg.append('g').selectAll('circle').data(networks).join('circle')
    .attr('cx',d=>x(d.x)).attr('cy',d=>y(d.y)).attr('r',w<450?4:5)
    .attr('fill',d=>active(d)?(i>=2?red:teal):'#9faeb3').attr('fill-opacity',d=>active(d)?.91:.55)
    .attr('stroke','white').attr('stroke-width',1).style('cursor','pointer')
  const label=svg.append('text').attr('paint-order','stroke').attr('stroke','#f8f7f4').attr('stroke-width',3).attr('font-weight',700).style('pointer-events','none')
  const field=d3.select(root).append('div').attr('class','selector')
  field.append('label').attr('for','elegida').text('País ')
  const select=field.append('select').attr('id','elegida').html(options)
  const output=field.append('output')
  function choose(k){
    const d=networks.find(v=>v.k===k)
    select.property('value',k)
    dots.attr('stroke',v=>v===d?ink:'white').attr('stroke-width',v=>v===d?2:1)
      .attr('r',v=>v===d?6:w<450?4:5).filter(v=>v===d).raise()
    const left=x(d.x)>w*.6
    label.attr('x',x(d.x)+(left?-10:10)).attr('y',y(d.y)+4).attr('text-anchor',left?'end':'start').text(d.name)
    output.text('Accidentes '+signed(d.x)+' · Colisiones '+signed(d.y))
    $('pais').value=k
    profile()
  }
  select.on('change',e=>choose(e.target.value))
  dots.on('pointerenter click',(_,d)=>choose(d.k))
  $('pais').onchange=e=>choose(e.target.value)
  choose(i===1?'FR':'ES')
}

const groups=['Personas no autorizadas','Usuarios de pasos a nivel','Personal ferroviario','Otras personas','Viajeros']
const colors=[teal,'#c28236','#586078','#9eaaa9',red]
const counts=groups.map(g=>[ERA.desglose[g][0][0],...victimas[g]])
$('tablaPersonas').innerHTML=table(['Colectivo','Fallecidos en colisiones','Fallecidos en total','Heridos graves en total'],groups.map((g,j)=>[g,...counts[j].map(v=>fmt(v))]))
function people(root,step){
  const i=1-step
  const values=counts.map(row=>row[i]),total=d3.sum(values)
  const panel=d3.select(root).append('div').attr('class','reparto')
  const svg=panel.append('svg').attr('viewBox','0 0 200 200').attr('role','img')
    .attr('aria-label','Reparto de '+fmt(total)+' personas por colectivo')
  // Redondear el acumulado mantiene exactamente cien unidades.
  const ends=d3.cumsum(values).map(v=>Math.round(v*100/total))
  svg.selectAll('rect').data(d3.range(100)).join('rect').attr('x',d=>20*(d%10)).attr('y',d=>20*Math.floor(d/10))
    .attr('width',17).attr('height',17).attr('rx',2).attr('fill',d=>colors[ends.findIndex(n=>d<n)])
  const legend=panel.append('div')
  legend.append('b').text(fmt(total)+' '+['fallecidos en colisiones','fallecidos clasificados','heridos graves'][i])
  groups.forEach((g,j)=>{
    const row=legend.append('div')
    row.append('i').style('background',colors[j])
    row.append('span').text(g)
    row.append('strong').text(fmt(100*values[j]/total,2)+' %')
  })
}

// En pantallas bajas los controles siguen disponibles con el gráfico en el flujo de lectura.
function scrolly(id,draw){
  const section=$(id), stage=section.querySelector('.lienzo'), root=stage.querySelector('.vista')
  const steps=Array.from(section.querySelectorAll('.escena'))
  const buttons=d3.select(section).select('.botonera').selectAll('button').data(steps).join('button').text(s=>s.dataset.tab)
  let current=-1, width=0
  function show(i,force=false){
    if(current===i&&!force)return
    current=i
    buttons.attr('aria-pressed',(_,j)=>i===j)
    root.replaceChildren()
    draw(root,i)
    section.style.setProperty('--alto',stage.offsetHeight+'px')
    if(duration() && root.animate)root.animate([{opacity:.55},{opacity:1}],{duration:280})
  }
  function follow(){
    if(innerHeight<=620)return
    const threshold=innerWidth<=900?stage.getBoundingClientRect().bottom+innerHeight*.19:innerHeight*.47
    show(Math.max(0,steps.filter(s=>s.getBoundingClientRect().top<=threshold).length-1))
  }
  buttons.on('click',(_,s)=>{
    show(steps.indexOf(s))
    if(innerHeight>620)s.scrollIntoView({block:'start',behavior:'instant'})
  })
  const resize=new ResizeObserver(()=>{
    if(width!==root.clientWidth){width=root.clientWidth;show(current,true)}
    section.style.setProperty('--alto',stage.offsetHeight+'px')
  })
  resize.observe(stage)
  show(0)
  follow()
  addEventListener('scroll',follow,{passive:true})
  addEventListener('resize',()=>{show(current,true);follow()})
}
scrolly('redes',scatter)
scrolly('personas',people)


// Las dos cascadas usan el mismo orden y una escala común con origen en cero.
function waterfall(id, countries){
  const section=$(id), root=section.querySelector('.salto')
  const labels=['2015–17','Personas¹','Pasos a nivel','Descarrilamientos','Incendios','Otros','Colisiones','2023–25']
  function period(start){
    const rows=countries.flatMap(k=>redes[k][1].slice(start,start+3))
    return [0,5,4,3,6,7,2].map(j=>100*sum(rows,j)/sum(rows,1))
  }
  const a=period(0), b=period(8)
  let running=a[0]
  const steps=[{from:0,to:running,total:true}]
  for(let j=1;j<a.length;j++){
    const from=running
    running+=b[j]-a[j]
    steps.push({from,to:running})
  }
  if(Math.abs(running-b[0])>1e-8)throw Error('La suma de tasas no coincide')
  steps.push({from:0,to:b[0],total:true})
  const details=section.querySelector('.cifras')
  details.innerHTML='<div class="nota">¹ Accidentes a personas por material rodante en movimiento.</div>'+
    table(['Tasas','2015–17','2023–25','Cambio'],a.map((v,i)=>[i?labels[i]:'Total',fmt(v,2),fmt(b[i],2),signed(b[i]-v)]))
  const button=section.querySelector('.repite')
  button.hidden=!duration()
  function draw(animate){
    const w=root.clientWidth, compact=w<490
    const row=compact?28:Math.max(32,Math.min(innerHeight*.049,50))
    const left=compact?105:145, right=w-(compact?45:61)
    const x=d3.scaleLinear([0,50],[left,right])
    const svg=chart(w,row*8+23,'Cascada de tasas de '+fmt(a[0],2)+' a '+fmt(b[0],2)+'. Cada escalón corresponde al cambio de una categoría. Datos en la tabla.')
    root.replaceChildren(svg.node())
    const axis=svg.append('g').attr('transform','translate(0,'+row*8+')')
      .call(d3.axisBottom(x).tickValues(compact?[0,25,50]:d3.range(0,51,10)).tickSize(-row*8).tickPadding(6))
    axis.select('.domain').remove()
    axis.selectAll('line').attr('stroke','#d7dedf')
    steps.forEach(({from,to,total},i)=>{
      const group=svg.append('g').attr('transform','translate(0,'+row*(i+.5)+')')
      const color=total?ink:to>from?red:teal
      if(i)group.append('line').attr('x1',x(i===7?to:from)).attr('x2',x(i===7?to:from))
        .attr('y1',-row*.72).attr('y2',-row*.28).attr('stroke',muted).attr('stroke-dasharray','3 2')
      group.append('rect').attr('x',x(Math.min(from,to))).attr('width',Math.abs(x(to)-x(from)))
        .attr('y',-row*.28).attr('height',row*.56).attr('fill',color)
      group.append('line').attr('x1',x(to)).attr('x2',x(to)).attr('y1',-row*.28).attr('y2',row*.28).attr('stroke',color)
      group.append('text').attr('y',4).attr('font-weight',total||i===6?700:400).text(labels[i])
      group.append('text').attr('x',w-1).attr('y',4).attr('fill',color).attr('text-anchor','end')
        .attr('font-weight',700).text(total?fmt(to,2):signed(to-from))
      if(animate&&duration())group.attr('opacity',0).transition().delay(i*185).duration(260).attr('opacity',1)
    })
  }
  button.onclick=()=>draw(true)
  new ResizeObserver(()=>draw(false)).observe(section.querySelector('h3'))
  const reveal=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)){draw(true);reveal.disconnect()}
  },{threshold:.35})
  draw(false)
  reveal.observe(root)
}
waterfall('balance',keys)
waterfall('espana',['ES']);

// Secuencia de evolución temporal.
// Las columnas de cada red son accidentes, millones de trenes-km y seis tipos desde colisiones.
(() => {
  const chapters = [...document.querySelectorAll('.pasaje')]
  const stage = document.querySelector('.escenario')
  const compact = () => innerWidth <= 900
  const chartRoot = d3.select('#serie')
  const series = [
    {name:'Accidentes', color:'#42536b', mark:d3.symbolCircle},
    {name:'Circulación', color:'#176b87', mark:d3.symbolSquare},
    {name:'Tasa', color:'#a13d1c', mark:d3.symbolTriangle}
  ]
  function annual(countries) {
    return d3.range(11).map(i => {
      const rows = countries.map(k => redes[k][1][i])
      const accidents = sum(rows,0), traffic = sum(rows,1)
      return {year:2015+i, values:[accidents,traffic,accidents/traffic], collisions:sum(rows,2)}
    })
  }
  const data = annual(keys)
  const indexed = data.map(d => d.values.map((value,j) => 100*value/data[0].values[j]))
  function rate(rows, collisions=false) {
    return 100*d3.sum(rows,d => collisions ? d.collisions : d.values[0])/d3.sum(rows,d => d.values[1])
  }
  const periods = rows => [rows.slice(0,3),rows.slice(-3)]
  const [first,last] = periods(data)
  $('comparativa').innerHTML = [false,true].map(c => {
    const a=rate(first,c), b=rate(last,c)
    return '<div><b>'+(c?'Colisiones':'Accidentes totales')+'</b><strong style="color:'+
      (c?'#a13d1c':'#176b87')+'">'+pct(b,a)+'</strong><span>De '+fmt(a,2)+' a '+fmt(b,2)+'</span></div>'
  }).join('')
  // Contraste metodológico separado de la muestra de los gráficos.
  const [before,after] = periods(annual(keys.filter(k=>k!=='CZ')))
  $('efecto').textContent = 'Al repetir la comparación entre 2015–2017 y 2023–2025 sin Chequia, se mantienen ambas tendencias. La tasa de accidentes baja un '+
    fmt(100*(1-rate(after)/rate(before)),2)+' % y la de colisiones sube un '+
    fmt(100*(rate(after,true)/rate(before,true)-1),2)+' %.'
  $('tablaAnual').innerHTML=table(['Año','Accidentes','Millones de trenes-km','Tasa por millón','Colisiones'],
    data.map(d=>[d.year,fmt(d.values[0]),fmt(d.values[1],3),fmt(d.values[2],3),fmt(d.collisions)]))

  let step=0, selected=5
  const buttons=d3.select('#medidas').selectAll('button')
    .data(['Accidentes y circulación','Tasa y trienios']).join('button').text(d=>d)
  const svg=chartRoot.append('svg').attr('role','img')
  const output=chartRoot.append('output')
  const slider=chartRoot.append('input').attr('type','range').attr('min',2015).attr('max',2025)
    .attr('aria-label','Año de consulta del índice').on('input',e=>show(+e.target.value-2015))
  let x, y, guide
  function show(i) {
    selected=i
    const label=(2015+i)+' · '+series.slice(0,step+2).map((s,j)=>s.name+' '+fmt(indexed[i][j],1)).join(' · ')
    output.text(label)
    slider.property('value',2015+i).attr('aria-valuetext',label)
    guide.attr('x1',x(i)).attr('x2',x(i))
  }
  function draw(animate=false) {
    const w=chartRoot.node().clientWidth
    if(!w) return
    const h=Math.round(Math.max(150,Math.min(w*.56,innerHeight*(compact()?.24:.4),410)))
    const right=w-(w<460?80:116), bottom=h-28
    x=d3.scaleLinear([0,10],[32,right]).clamp(true)
    y=d3.scaleLinear([70,120],[bottom,23])
    buttons.attr('aria-pressed',(_,i)=>i===step)
    svg.attr('viewBox','0 0 '+w+' '+h).attr('aria-label','Índice 2015 igual a 100. En 2025: '+
      series.slice(0,step+2).map((s,j)=>s.name+' '+fmt(indexed[10][j],1)).join(', ')+'. Tabla al final del capítulo.')
    svg.selectAll('*').remove()
    if(step===1) for(const start of [0,8]) {
      svg.append('rect').attr('x',x(start)-4).attr('width',x(2)-x(0)+8).attr('y',19)
        .attr('height',bottom-19).attr('fill','#dce9e9')
      svg.append('text').attr('x',x(start+1)).attr('y',13).attr('text-anchor','middle')
        .attr('fill','#145772').text(start?'2023–25':'2015–17')
    }
    const axis=svg.append('g').attr('transform','translate(32,0)').call(
      d3.axisLeft(y).tickValues(h<200?[70,85,100,115]:d3.range(70,121,10)).tickSize(32-right).tickPadding(6))
    axis.selectAll('line').attr('stroke',d=>d===100?'#728795':'#c6cfd1').attr('stroke-dasharray',d=>d===100?'4 3':'0')
    svg.append('g').attr('transform','translate(0,'+bottom+')').call(d3.axisBottom(x)
      .tickValues(w<540?[0,5,10]:[0,2,4,6,8,10]).tickFormat(i=>2015+i).tickSize(0).tickPadding(8))
    svg.selectAll('.domain').remove()
    guide=svg.append('line').attr('y1',20).attr('y2',bottom).attr('stroke','#87969c').attr('stroke-dasharray','2 3')
    series.slice(0,step+2).forEach((s,j)=>{
      const group=svg.append('g').attr('fill',s.color)
      const curve=d3.line().x((_,i)=>x(i)).y(d=>y(d[j]))
      group.append('path').attr('d',curve(indexed)).attr('stroke',s.color).attr('stroke-width',2.4).attr('fill','none')
      group.selectAll('path.point').data(indexed).join('path').attr('d',d3.symbol(s.mark,32))
        .attr('transform',(d,i)=>'translate('+x(i)+','+y(d[j])+')')
      const label=group.append('text').attr('x',right+9).attr('y',y(indexed[10][j])-2).attr('font-weight',600)
      label.text(s.name).append('tspan').attr('x',right+9).attr('dy',13).text(pct(data[10].values[j],data[0].values[j]))
      if(animate && step+1===j) group.attr('opacity',0).transition().duration(duration()).attr('opacity',1)
    })
    svg.on('pointermove click',e=>show(Math.round(x.invert(d3.pointer(e,svg.node())[0]))))
    show(selected)
  }
  function setStep(i) {
    if(step===i) return
    step=i
    draw(true)
  }
  function track() {
    if(innerHeight<=620) return
    const threshold=compact()?stage.getBoundingClientRect().bottom+innerHeight*.28:innerHeight*.49
    setStep(Math.max(0,chapters.filter(c=>c.getBoundingClientRect().top<=threshold).length-1))
  }
  buttons.each(function(_,i){
    this.onclick=()=>{
      if(innerHeight>620) chapters[i].scrollIntoView({block:'start',behavior:'instant'})
      setStep(i)
    }
  })
  const observer=new ResizeObserver(()=>{
    document.documentElement.style.setProperty('--nav-height',document.querySelector('header').offsetHeight+'px')
    document.documentElement.style.setProperty('--altura',stage.offsetHeight+'px')
    draw()
    track()
  })
  observer.observe(stage)
  observer.observe(document.querySelector('header'))
  addEventListener('scroll',track,{passive:true})
  addEventListener('resize',()=>{draw();track()})
  draw()
  track()
})()
