// À compléter avec une IA générative, selon les étapes du sujet.
// v = [niveau normalisé, fréquence dominante normalisée, 8 fractions d'énergie].
function distance(a,b){
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    const diff = a[i] - b[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
}

function classify(samples,v,k,maxDistance){
  if (!Array.isArray(samples) || samples.length < k) {
    throw new Error(`Nombre d'exemples insuffisant (${samples ? samples.length : 0} disponible(s), ${k} requis).`);
  }

  // Création d'un nouveau tableau pour ne pas modifier l'original (samples)
  const neighbors = samples
    .map(sample => ({
      dist: distance(sample.v, v),
      label: sample.label
    }))
    .sort((x, y) => x.dist - y.dist)
    .slice(0, k);

  const votes = [0, 0, 0];
  for (let i = 0; i < neighbors.length; i++) {
    const cls = neighbors[i].label;
    if (cls === 0 || cls === 1 || cls === 2) {
      votes[cls]++;
    }
  }

  // La plus petite distance est celle du premier élément après tri croissant
  const d = neighbors[0].dist;

  // Vérification de la majorité stricte (> k / 2)
  let label = -1;
  const threshold = k / 2;
  for (let c = 0; c < 3; c++) {
    if (votes[c] > threshold) {
      label = c;
      break;
    }
  }

  // Rejet si le voisin le plus proche est trop éloigné
  if (d > maxDistance) {
    label = -1;
  }

  return { label, votes, d };
}
