import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';

const money = (cents) => `${cents < 0 ? '-' : ''}${(Math.abs(cents) / 100).toFixed(2)}`;

// La diferencia la calcula el módulo escrito en Blood.
async function loadPricing() {
  const bytes = await (await fetch('/pricing.wasm')).arrayBuffer();
  const { instance } = await WebAssembly.instantiate(bytes, {});
  instance.exports.__wasm_call_ctors();
  return (before, now) => Number(instance.exports.price_delta(BigInt(before), BigInt(now)));
}

function App() {
  const [state, setState] = useState({ loading: true });
  useEffect(() => {
    Promise.all([fetch('/api/changes').then((r) => (r.ok ? r.json() : Promise.reject(new Error('API')))), loadPricing()])
      .then(([changes, delta]) => setState({ changes, delta }))
      .catch(() => setState({ failed: true }));
  }, []);
  if (state.loading) return <p>Cargando…</p>;
  if (state.failed) return <p role="alert">No se pudo cargar el historial.</p>;
  return (
    <main>
      <h1>Historial de precios</h1>
      <p>La misma función del rastreador con Go/chi y Preact. La diferencia la calcula Blood en WebAssembly.</p>
      {state.changes.length === 0 ? (
        <p>Todavía no hay cambios de precio.</p>
      ) : (
        <table>
          <thead><tr><th>Producto</th><th>Antes</th><th>Ahora</th><th>Diferencia</th></tr></thead>
          <tbody>
            {state.changes.map((c) => {
              const d = state.delta(c.before_cents, c.now_cents);
              return (
                <tr key={c.url + c.title}>
                  <td>{c.title}</td><td>{money(c.before_cents)}</td><td>{money(c.now_cents)}</td>
                  <td class={d > 0 ? 'up' : 'down'}>{d > 0 ? '+' : ''}{money(d)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </main>
  );
}

render(<App />, document.getElementById('app'));
