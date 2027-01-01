// Marca en el menú y en el índice la sección visible
for (const menu of document.querySelectorAll('.barra nav, .indice')) {
  // data-bloque: el enlace abre otra página, pero también representa un bloque de esta
  const enlaces = [...menu.querySelectorAll('a[href^="#"], a[data-bloque]')];
  const bloque = a => a.dataset.bloque ?? a.hash.slice(1);
  if (!enlaces.length) continue;
  const marcar = actual => enlaces.forEach(a => a === actual ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  if (menu.matches('.indice') && CSS.supports('scroll-target-group: auto')) {
    const leerActual = () => marcar(menu.querySelector('a:target-current'));
    leerActual();
    document.addEventListener('scrollend', () => requestAnimationFrame(() => requestAnimationFrame(leerActual)));
  } else {
    const vigia = new IntersectionObserver(vistas => vistas.filter(v => v.isIntersecting).forEach(({ target }) => {
      const actual = enlaces.find(a => bloque(a) === target.id);
      enlaces.forEach(a => a.classList.toggle('actual', a === actual));
      marcar(actual);
    }), { rootMargin: '-50% 0px' });
    enlaces.forEach(a => vigia.observe(document.getElementById(bloque(a))));
  }
}

// La versión, la fecha y las etiquetas se leen de GitHub. Si no responde, quedan las escritas arriba.
const leer = async ruta => {
  const r = await fetch(`https://api.github.com/repos/semilla-in/${ruta}`);
  if (!r.ok) throw new Error(`GitHub respondió ${r.status}`);
  return r.json();
};
const fecha = (dia, idioma, forma) => new Intl.DateTimeFormat(idioma, { timeZone: 'America/Bogota', ...forma }).format(dia);

for (const programa of document.querySelectorAll('[data-repo]')) {
  const { repo } = programa.dataset;
  // Solo tienen versión los que la muestran
  if (programa.querySelector('.version')) leer(`${repo}/releases/latest`).then(({ tag_name, published_at }) => {
    const dia = new Date(published_at), tiempo = programa.querySelector('time'), version = programa.querySelector('.version'), numero = tag_name.replace(/^v/, '');
    version.textContent = `v${numero}`;
    version.ariaLabel = `Versión ${numero} de ${repo}`;
    tiempo.dateTime = fecha(dia, 'en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' });
    tiempo.textContent = fecha(dia, 'es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
  }).catch(() => {});
  leer(repo).then(({ topics }) => {
    const lista = programa.querySelector('.etiquetas');
    lista.hidden = !topics.length;
    lista.replaceChildren(...topics.map(nombre => {
      const li = document.createElement('li'), a = document.createElement('a');
      a.href = `https://github.com/topics/${encodeURIComponent(nombre)}`;
      a.textContent = nombre;
      li.append(a);
      return li;
    }));
  }).catch(() => {});
}
