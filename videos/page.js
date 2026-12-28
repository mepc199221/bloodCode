// Página estática con los videos, sus capítulos y la transcripción.
const escape = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function section(v) {
  const chapters = v.marks.filter((m, i) => i === 0 || m.chapter !== v.marks[i - 1].chapter);
  return `<section id="${v.id}"><h2>${escape(v.title)} <span>${clock(v.length)}</span></h2><p>${escape(v.summary)}</p>
<div class="player"><video controls preload="metadata" poster="${v.id}.jpg" src="${v.id}.mp4"></video>
<ol class="chapters" aria-label="Capítulos">${chapters.map((m) => `<li><button type="button" data-at="${m.at.toFixed(1)}"><b>${clock(m.at)}</b> ${escape(m.chapter)}</button></li>`).join('')}</ol></div>
<details><summary>Transcripción</summary>${v.marks.map((m) => `<p>${escape(m.text)}</p>`).join('')}</details></section>`;
}

exports.page = (videos) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,"><title>Videos tutoriales - Blood</title><style>
:root{--bg:#E9EEEC;--sheet:#fff;--text:#17262B;--muted:#4d6167;--crimson:#9E0B25;--green:#0E5E5A;--rule:#d5dedb}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:16px/1.55 "Segoe UI",sans-serif}
header,main{max-width:72rem;margin:0 auto;padding:1.5rem}
h1,h2{font-family:Constantia,serif;line-height:1.2}h1{color:var(--crimson);font-size:2.2rem;margin:.5rem 0}
a{color:var(--green)}nav{display:flex;flex-wrap:wrap;gap:1.25rem}
section{background:var(--sheet);padding:1.5rem;margin-bottom:1.5rem;border-top:4px solid var(--text)}
h2{margin:0}h2 span{font:400 1rem "Segoe UI",sans-serif;color:var(--muted)}
.player{display:grid;grid-template-columns:minmax(0,1fr) 14rem;gap:1.25rem;align-items:start}
video{width:100%;aspect-ratio:16/10;background:#000}
.chapters{list-style:none;margin:0;padding:0}
.chapters button{width:100%;text-align:left;font:inherit;background:none;border:0;border-bottom:1px solid var(--rule);padding:.45rem 0;cursor:pointer;color:inherit}
.chapters button:hover{color:var(--crimson)}.chapters b{font-variant-numeric:tabular-nums;color:var(--green);margin-right:.5rem}
summary{cursor:pointer;margin-top:1rem}
@media(max-width:52rem){.player{grid-template-columns:1fr}}
</style></head><body><header><nav aria-label="Aplicaciones"><a href="http://127.0.0.1:8081/">Rastreador</a><a href="http://127.0.0.1:8082/">Caja</a></nav>
<h1>Videos tutoriales</h1><p>Cómo usar cada módulo, la sintaxis de Blood con código del proyecto y cómo se construyó.</p>
<nav aria-label="Videos">${videos.map((v) => `<a href="#${v.id}">${escape(v.title)}</a>`).join('')}</nav></header>
<main>${videos.map(section).join('\n')}</main>
<script>
document.querySelectorAll('button[data-at]').forEach((b) => b.addEventListener('click', () => {
  const video = b.closest('section').querySelector('video');
  video.currentTime = Number(b.dataset.at);
  video.play();
}));
</script></body></html>
`;
