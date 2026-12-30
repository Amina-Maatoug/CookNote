/*
  React Native exige des require() statiques : un chemin construit à partir
  d'une chaîne du JSON ne fonctionnerait pas. Ajoutez ici chaque nouvelle image.
*/
const images: Record<string, number> = {
  'pates-thon.jpg': require('../../assets/images/pates-thon.jpg'),
  'omelette-legumes.jpg': require('../../assets/images/omelette-legumes.jpg'),
  'riz-poulet.jpg': require('../../assets/images/riz-poulet.jpg'),
  'soupe-lentilles.jpg': require('../../assets/images/soupe-lentilles.jpg'),
  'gratin-pates.jpg': require('../../assets/images/gratin-pates.jpg'),
  'pois-chiches.jpg': require('../../assets/images/pois-chiches.jpg'),
  'salade-tomates.jpg': require('../../assets/images/salade-tomates.jpg'),
  'soupe-miso.jpg': require('../../assets/images/soupe-miso.jpg'),
  'carottes-rapees.jpg': require('../../assets/images/carottes-rapees.jpg'),
  'bruschetta.jpg': require('../../assets/images/bruschetta.jpg'),
  'yaourt-miel.jpg': require('../../assets/images/yaourt-miel.jpg'),
  'banane-poelee.jpg': require('../../assets/images/banane-poelee.jpg'),
  'riz-au-lait.jpg': require('../../assets/images/riz-au-lait.jpg'),
  'pomme-four.jpg': require('../../assets/images/pomme-four.jpg'),
  'tartine-avocat.jpg': require('../../assets/images/tartine-avocat.jpg'),
  'houmous.jpg': require('../../assets/images/houmous.jpg'),
  'energy-balls.jpg': require('../../assets/images/energy-balls.jpg'),
  'pop-corn.jpg': require('../../assets/images/pop-corn.jpg'),
  'porridge.jpg': require('../../assets/images/porridge.jpg'),
  'oeufs-brouilles.jpg': require('../../assets/images/oeufs-brouilles.jpg'),
  'overnight-oats.jpg': require('../../assets/images/overnight-oats.jpg'),
  'crepes.jpg': require('../../assets/images/crepes.jpg'),
};

export function catalogImage(name: string): number | undefined {
  return images[name];
}
