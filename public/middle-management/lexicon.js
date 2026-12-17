/* The full glossary and every term link work without this reading aid. */
(() => {
  'use strict'
  const fields = {
    optics: 'Optics & control',
    mind: 'Mind & cognition',
    models: 'Learning & architecture'
  }
  const entries = {
    'optical-cavity': ['Optical cavity', 'optics',
      'Light bounces between mirrors. In the analogy, each reply sends something back into the conversation that made it.',
      'A joke that gets funnier with every retelling and a quarrel that keeps escalating both fit the picture. Resonance alone says little about which one you are in.',
      ['TR-01 · Two mirrors', 'tr-01#cavity'], ['WP-03 · Acoustic cavities', 'wp-03#topology']],
    'fringe-locking': ['Fringe locking', 'optics',
      'An instrument corrects drift to hold a pattern steady. Here two participants keep adjusting to stay in step.',
      'Two singers can keep perfect time by following the same drummer. Can one singer change the tempo and bring the other along?',
      ['TR-01 · The conversation', 'tr-01#cavity'], ['WP-03 · The sound', 'wp-03#topology']],
    'adjective-sink': ['Adjective sink', 'models',
      'The praise gets stronger with each reply while the details that might justify it disappear.',
      '“A remarkable proof” becomes “an absolutely extraordinary proof.” Ask which line would fail if you removed a hypothesis.',
      ['TR-01 · The taste film', 'tr-01#taste-film']],
    'orthogonal-opt-out': ['Orthogonal opt-out', 'models',
      'A proposed way to decline a direction in conversation while leaving another path open.',
      '“I’m done with the dare. Want to hear a story?” Both parties still need the option to stop altogether. A change of subject can hide a boundary.',
      ['TR-01 · Changing direction', 'tr-01#opt-out']],
    'taste-film': ['Taste film', 'models',
      'A proposed filter that nudges the choice of the next word toward a particular style or standard.',
      'Penalizing repeated praise might simply produce more original flattery. Would an independent reader learn anything new about the work?',
      ['TR-01 · Sampling', 'tr-01#taste-film']],
    'self-keeping-pattern': ['Self-keeping pattern', 'mind',
      'An arrangement that does some of the work needed to keep itself going as its parts change.',
      'When a workshop trains its next shift, it helps sustain the workshop. Who is doing that work when the workshop exists only in a transcript?',
      ['ES-02 · Persistence', 'es-02#physics']],
    'data-rate-theorem': ['Data-rate theorem', 'optics',
      'In certain control systems, correcting instability requires a minimum rate of information about what the system is doing.',
      'Imagine steering a cart from occasional position reports. If small errors grow rapidly, you need finer or more frequent reports. The precise bound depends on the model.',
      ['ES-02 · Feedback', 'es-02#physics']],
    'markov-blanket': ['Markov blanket', 'mind',
      'A set of variables that, once known, leaves the outside variables with no extra information about the inside.',
      'In a simple chain A → B → C, knowing B screens C off from A. A new direct link from A to C could spoil that property.',
      ['ES-02 · Statistical boundaries', 'es-02#physics']],
    'global-workspace-ignition': ['Global workspace ignition', 'mind',
      'A signal that started in one part of a system suddenly becomes available to many other parts.',
      'The inspector catches a fault and every desk gets the alert. That tells us who can use the information. Whether anyone experiences the alarm remains open.',
      ['ES-02 · Broadcast', 'es-02#hack'], ['ES-02 · Experience', 'es-02#trap']],
    'causal-say': ['Causal say', 'models',
      'The proposed measure asks how much one participant can change what another does next.',
      'An early click may predict a later click because both follow a third sound. Prediction alone cannot settle who influenced whom.',
      ['WP-03 · Measuring influence', 'wp-03#causal-say'], ['Essay 05 · First contact', 'essay#alignment']]
  }

  function init() {
    if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal ||
        location.pathname.endsWith('/read-glossary.html')) return
    const links = document.querySelectorAll('main a[href^="read-glossary.html"][href*="#"], a[href^="read-glossary.html"][data-drawer]')
    if (!links.length) return
    const drawer = document.createElement('dialog')
    drawer.id = 'iems-lexicon'
    drawer.setAttribute('aria-labelledby', 'iems-term-title')
    drawer.innerHTML = `<div class="lx-bar"><button type="button" class="lx-back">All terms</button>
      <button type="button" class="lx-close" autofocus>Close ×</button></div>
      <div class="lx-body"></div>`
    const body = drawer.querySelector('.lx-body')
    const back = drawer.querySelector('.lx-back')
    const tip = document.createElement('div')
    tip.className = 'lx-tip'
    tip.hidden = true
    tip.setAttribute('aria-hidden', 'true')
    document.body.append(drawer, tip)
    let current, hideTimer, query = ''
    const hide = () => {
      clearTimeout(hideTimer)
      tip.hidden = true
      current = null
    }
    const later = () => { hideTimer = setTimeout(hide, 140) }
    tip.onpointerenter = () => clearTimeout(hideTimer)
    tip.onpointerleave = later
    document.addEventListener('keydown', e => { if (e.key === 'Escape') hide() })
    window.addEventListener('resize', hide)
    window.addEventListener('scroll', hide, {passive:true})

    function hover(a, entry) {
      if (drawer.open) return
      clearTimeout(hideTimer)
      current = a
      tip.textContent = entry[2]
      tip.dataset.field = entry[1]
      tip.hidden = false
      const r = a.getBoundingClientRect()
      const w = tip.offsetWidth, h = tip.offsetHeight
      tip.style.left = Math.max(10, Math.min(r.left, document.documentElement.clientWidth - w - 10)) + 'px'
      tip.style.top = Math.max(6, r.bottom + 6 + h > innerHeight ? r.top - 6 - h : r.bottom + 6) + 'px'
    }

    function term(id) {
      const [name, field, meaning, example, ...related] = entries[id]
      back.hidden = false
      body.dataset.field = field
      body.innerHTML = `<div class="lx-tag">${fields[field]}</div>
        <h2 tabindex="-1" id="iems-term-title">${name}</h2>
        <p>${meaning}</p><p>${example}</p>
        <div class="lx-tag">In the papers</div>
        ${related.map(([label,path]) => `<a href="read-${path.replace('#','.html?ed=2#')}">${label}</a>`).join('')}
        <a href="read-glossary.html?ed=2#${id}">Full definition →</a>`
      drawer.scrollTop = 0
      if (drawer.open) body.querySelector('h2').focus({preventScroll:true})
    }

    function list(focus = false) {
      back.hidden = true
      delete body.dataset.field
      body.innerHTML = `<h2 id="iems-term-title">Glossary</h2>
        <input type="search" aria-label="Find a term" placeholder="Find a term" autocomplete="off">
        <div role="status" class="lx-status"></div><div class="lx-results"></div>
        <a href="read-glossary.html?ed=2">Full glossary →</a>`
      const input = body.querySelector('input')
      const results = body.querySelector('.lx-results')
      input.value = query
      const items = Object.entries(entries).sort((a,b) => a[1][0].localeCompare(b[1][0]))
      input.oninput = () => {
        query = input.value
        const matched = items.filter(([,e]) => [e[0], fields[e[1]], e[2]].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
        body.querySelector('.lx-status').textContent = matched.length === 0 ? 'No matching terms.' :
          matched.length + (matched.length === 1 ? ' term' : ' terms')
        results.innerHTML = matched.map(([key, e]) =>
          `<button type="button" data-field="${e[1]}" data-key="${key}">${e[0]}</button>`).join('')
      }
      results.onclick = e => { if (e.target.dataset.key) term(e.target.dataset.key) }
      input.oninput()
      drawer.scrollTop = 0
      if (focus) input.focus({preventScroll:true})
    }

    back.onclick = () => list(true)
    drawer.querySelector('.lx-close').onclick = () => drawer.close()
    drawer.addEventListener('click', e => {
      if (e.target.closest('a')) drawer.close()
      if (e.target !== drawer) return
      const r = drawer.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) drawer.close()
    })
    links.forEach((a,i) => {
      const id = a.hash.slice(1)
      if (id && !Object.prototype.hasOwnProperty.call(entries,id)) return
      a.setAttribute('aria-haspopup','dialog')
      a.setAttribute('aria-controls',drawer.id)
      if (id) {
        const entry = entries[id]
        a.classList.add('lx-term')
        a.dataset.field = entry[1]
        const desc = document.createElement('span')
        desc.hidden = true
        desc.id = 'iems-gloss-' + i
        desc.textContent = entry[2]
        document.body.append(desc)
        a.setAttribute('aria-describedby',desc.id)
        a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover(a,entry) })
        a.addEventListener('pointerleave', () => { if (current === a) later() })
        a.addEventListener('focus', () => { if (a.matches(':focus-visible')) hover(a,entry) })
        a.addEventListener('blur', hide)
      }
      a.addEventListener('click', e => {
        if (e.defaultPrevented || e.ctrlKey || e.shiftKey || e.altKey || e.metaKey || e.button !== 0) return
        e.preventDefault()
        hide()
        query = ''
        if (id) term(id)
        else list()
        drawer.showModal()
        if (id) body.querySelector('h2').focus({preventScroll:true})
        else if (matchMedia('(pointer:fine)').matches) body.querySelector('input').focus({preventScroll:true})
      })
    })
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init)
  else init()
})()
