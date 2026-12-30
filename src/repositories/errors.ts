export class RecipeNotFoundError extends Error {
  readonly recipeId: string;

  constructor(recipeId: string) {
    super(`Aucune recette ne correspond à l'identifiant ${recipeId}.`);
    this.name = 'RecipeNotFoundError';
    this.recipeId = recipeId;
  }
}

export class SimulatedDataError extends Error {
  constructor() {
    super('Erreur simulée. Appuyez sur Réessayer.');
    this.name = 'SimulatedDataError';
  }
}
