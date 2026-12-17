const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const stage=document.querySelector('.stage')
const hero=document.querySelector('.hero')
hero.addEventListener('pointermove',e=>{
  if(reduce.matches||e.pointerType!=='mouse')return
  const r=hero.getBoundingClientRect()
  stage.style.setProperty('--tilt',((e.clientX/r.width-.5)*24)+'deg')
  stage.style.setProperty('--pitch',((.5-(e.clientY-r.top)/r.height)*19)+'deg')
})
hero.addEventListener('pointerleave',()=>stage.removeAttribute('style'))
const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    entry.target.classList.add('visible')
    reveal.unobserve(entry.target)
  }
})
document.querySelectorAll('article,details').forEach(el=>reveal.observe(el))
const links=[...document.querySelectorAll('nav a')]
function update(){
  const current=links.filter(link=>document.querySelector(link.hash).getBoundingClientRect().top<=145).pop()
  links.forEach(link=>link.classList.toggle('active',link===(innerHeight+scrollY>=document.documentElement.scrollHeight-4?links.at(-1):current)))
}
addEventListener('scroll',update,{passive:true})
update()
function showAnswer(){
  const target=document.getElementById(location.hash.slice(1))
  if(target instanceof HTMLDetailsElement){
    target.open=true
    target.scrollIntoView({block:'start'})
  }
}
addEventListener('hashchange',showAnswer)
showAnswer()
