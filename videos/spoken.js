// Cómo se le escribe a la voz en español las palabras que pronuncia mal.
// El subtítulo conserva el texto original.
const words = {
  Blood: 'Blad', Stripe: 'Straip', QR: 'cu erre', JSON: 'yéison', Claude: 'Clod',
  Try: 'Trai', Pub: 'Pab', All: 'Ol', Fails: 'Feils', fail: 'feil',
};

exports.spoken = (text) => Object.entries(words).reduce((t, [word, sound]) => t.replace(new RegExp(`\\b${word}\\b`, 'g'), sound), text);
