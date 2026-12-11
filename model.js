// Modèle k-NN local pour SoundGuard.
// Signature v = [niveau normalisé, fréquence dominante normalisée, 8 fractions d'énergie].

/**
 * Calcule la distance euclidienne entre deux vecteurs de 10 composantes.
 */
function distance(a, b) {
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    const diff = a[i] - b[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
}

/**
 * Classe une signature v parmi les exemples étiquetés (0, 1 ou 2) par vote k-NN.
 * Retourne { label, votes: [n0, n1, n2], d } avec label = -1 en cas de rejet.
 */
function classify(samples, v, k, maxDistance) {
  if (!Array.isArray(samples) || samples.length < k) {
    throw new Error(
      `Nombre d'exemples insuffisant (${samples ? samples.length : 0} disponible(s), ${k} requis).`
    );
  }

  // Copie et tri par distance croissante sans modifier le tableau initial samples
  const neighbors = samples
    .map(sample => ({
      dist: distance(sample.v, v),
      label: sample.label
    }))
    .sort((x, y) => x.dist - y.dist)
    .slice(0, k);

  // Comptage des votes des k plus proches voisins
  const votes = [0, 0, 0];
  for (let i = 0; i < neighbors.length; i++) {
    const cls = neighbors[i].label;
    if (cls === 0 || cls === 1 || cls === 2) {
      votes[cls]++;
    }
  }

  // Distance au voisin le plus proche
  const d = neighbors[0].dist;

  // Règle de majorité stricte (> k / 2)
  let label = -1;
  const threshold = k / 2;
  for (let c = 0; c < 3; c++) {
    if (votes[c] > threshold) {
      label = c;
      break;
    }
  }

  // Rejet si le voisin le plus proche dépasse le seuil maximal autorisé
  if (d > maxDistance) {
    label = -1;
  }

  return { label, votes, d };
}
