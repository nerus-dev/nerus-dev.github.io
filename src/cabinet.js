// Without JS the shelves are stacked and the two native menus remain usable.
const phone=matchMedia('(max-width: 800px)')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const menus=[...document.querySelectorAll('.mast details')]
const catalog=document.querySelector('.catalog')
// Reserve each case's geometry, but fetch the artwork only near the shelves.
const library=document.querySelector('.library')
if(library){
  if('IntersectionObserver' in window){
    const covers=new IntersectionObserver(entries=>{
      if(!entries.some(item=>item.isIntersecting))return
      library.classList.add('printed')
      covers.disconnect()
    },{rootMargin:'240px'})
    covers.observe(library)
  }else library.classList.add('printed')
}
const pager=document.querySelector('.pager')
const counter=pager.querySelector('output')
const selected=catalog.querySelector('[aria-current]')?.parentElement
const initial=selected===catalog.lastElementChild?1:0
// Preview on the laptop while the pointer or keyboard is on a service.
// A tap always follows the page link, without a second confirmation.
const preview=document.createElement('span')
preview.className='preview'
preview.setAttribute('aria-hidden','true')
document.querySelector('.studio').append(preview)
for(const card of catalog.querySelectorAll('.object')){
  function demonstrate(event){
    if(phone.matches||event.pointerType==='touch')return
    preview.replaceChildren(card.querySelector('template').content.cloneNode(true))
  }
  card.addEventListener('pointerenter',demonstrate)
  card.addEventListener('focus',demonstrate)
  card.addEventListener('pointerleave',()=>preview.replaceChildren())
  card.addEventListener('blur',()=>preview.replaceChildren())
}
function show(index,animate){
  const page=(index+2)%2
  catalog.scrollTo({left:catalog.clientWidth*page,behavior:animate&&!reduced.matches?'smooth':'instant'})
}
function current(){
  return catalog.scrollLeft>catalog.clientWidth/2?1:0
}
function sync(){
  const value=(current()+1)+' / 2'
  if(counter.textContent!==value)counter.textContent=value
}
function layout(){
  preview.replaceChildren()
  for(const menu of menus)menu.open=!phone.matches
  pager.hidden=!phone.matches
  if(phone.matches)requestAnimationFrame(()=>show(initial,false))
  sync()
}
for(const button of pager.querySelectorAll('button')){
  button.onclick=()=>show(current()+Number(button.dataset.turn),true)
}
catalog.addEventListener('scroll',sync,{passive:true})
catalog.addEventListener('focusin',event=>{
  if(phone.matches)show(event.target.closest('.bank')===catalog.lastElementChild?1:0,false)
})
for(const menu of menus){
  menu.addEventListener('toggle',()=>{
    if(phone.matches&&menu.open)for(const other of menus)if(menu!==other)other.open=false
  })
}
document.addEventListener('click',e=>{
  if(phone.matches)for(const menu of menus)if(!menu.contains(e.target)||e.target.closest('a'))menu.open=false
})
document.addEventListener('keydown',e=>{
  if(phone.matches&&e.key==='Escape'){
    const menu=menus.find(item=>item.open)
    if(menu){menu.open=false;menu.querySelector('summary').focus()}
  }
})
document.documentElement.classList.add('enhanced')
layout()
phone.addEventListener('change',layout)
window.addEventListener('pageshow',sync)
