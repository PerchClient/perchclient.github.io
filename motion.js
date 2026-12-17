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

// Keep native details semantics and let a second tap reverse the current slide.
if (Element.prototype.animate) {
  document.querySelectorAll('.faq details').forEach(item => {
    const summary = item.querySelector('summary')
    const answer = document.createElement('div')
    answer.className = 'answer'
    while (summary.nextSibling) answer.append(summary.nextSibling)
    item.append(answer)
    let slide

    function settle(open) {
      item.open = open
      item.classList.remove('closing')
      slide?.cancel()
      slide = null
    }

    summary.addEventListener('click', event => {
      event.preventDefault()
      const opening = !item.open || item.classList.contains('closing')
      if (reduce.matches) return settle(opening)
      item.classList.toggle('closing', !opening)
      if (slide) {
        slide.reverse()
        return
      }
      item.open = true
      slide = answer.animate([
        { height: '0px', opacity: 0 },
        { height: answer.scrollHeight + 'px', opacity: 1 }
      ], { duration: 330, easing: 'cubic-bezier(.35,0,.2,1)', fill: 'both' })
      if (!opening) {
        slide.currentTime = 330
        slide.reverse()
      }
      slide.onfinish = () => settle(!item.classList.contains('closing'))
    })
    addEventListener('hashchange', () => {
      if (item.id && location.hash === '#' + item.id) settle(true)
    })
  })
}
