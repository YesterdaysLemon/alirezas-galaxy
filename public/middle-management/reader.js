(function(){
  const root = document.documentElement
  const key = 'iems-reader-theme'
  try { if(localStorage.getItem(key)==='dark') root.dataset.theme='dark' } catch {}
  const route = () => {
    const target = {'#/tr-01':'read-tr-01.html','#/es-02':'read-es-02.html','#/wp-03':'read-wp-03.html','#/art-04':'read-art-04.html','#/changelog':'read-changelog.html','#/glossary':'read-glossary.html'}[location.hash]
    if(target) location.replace(target+"?ed=2")
  }
  route()
  addEventListener('hashchange',route)
  addEventListener('DOMContentLoaded',()=>{
    const button = document.getElementById('theme')
    const render = () => {
      button.textContent = root.dataset.theme==='light' ? 'Dark' : 'Light'
      button.setAttribute('aria-label',root.dataset.theme==='light' ? 'Use dark theme' : 'Use light theme')
    }
    button.hidden=false
    button.onclick=()=>{
      root.dataset.theme=root.dataset.theme==='light'?'dark':'light'
      try {localStorage.setItem(key,root.dataset.theme)}catch{}
      render()
    }
    render()
    for(const table of document.querySelectorAll('table')){
      if(!table.closest('.table')){
        const wrapper=document.createElement('div')
        wrapper.className='table'
        table.before(wrapper)
        wrapper.append(table)
      }
    }
  })
})()
