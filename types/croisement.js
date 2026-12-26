/* Le croisement d'un quadrillage le plus proche du doigt : pas un type, mais un outil pour les types où l'on pose un point.
   svg : le dessin. evenement : un clic ou un pointer. xs, ys : la place des traits, dans les unités du viewBox.
   → [rang dans xs, rang dans ys]. La matrice du dessin tient compte de sa taille, du zoom de #play-fit et du défilement. */
window.croisement = (svg, { clientX, clientY }, xs, ys) => {
  const { x, y } = new DOMPoint(clientX, clientY).matrixTransform(svg.getScreenCTM().inverse());
  const proche = (v, traits) => traits.reduce((m, t, k) => Math.abs(t - v) < Math.abs(traits[m] - v) ? k : m, 0);
  return [proche(x, xs), proche(y, ys)];
};
