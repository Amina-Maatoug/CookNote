import { isRecipe } from '@/utils/guards';
import { parseRecipeQr, recipeQrValue } from '@/utils/qr';
import { formatQuantity, scaleQuantity } from '@/utils/scaleQuantity';
import {
  validateEmail,
  validatePassword,
  validatePasswordConfirm,
} from '@/utils/validators';

describe('scaleQuantity', () => {
  it('scales quantities to the selected servings', () => {
    expect(scaleQuantity(200, 2, 4)).toBe(400);
    expect(scaleQuantity(1, 2, 1)).toBe(0.5);
  });

  it('formats integers without decimals', () => {
    expect(formatQuantity(2)).toBe('2');
    expect(formatQuantity(1.5)).toBe('1.5');
  });
});

describe('validators', () => {
  it('rejects a short password and a mismatched confirmation', () => {
    expect(validatePassword('court')).not.toBeNull();
    expect(validatePassword('longmotdepasse')).toBeNull();
    expect(validatePasswordConfirm('abcdefgh', 'abcdefg')).not.toBeNull();
  });

  it('checks the email shape', () => {
    expect(validateEmail('amina@iit.fr')).toBeNull();
    expect(validateEmail('pas-un-email')).not.toBeNull();
  });
});

describe('recipe guards and QR', () => {
  it('accepts a catalogue recipe and reads its QR identifier', () => {
    const recipe = {
      id: 'r-001',
      title: 'Pâtes au thon',
      category: 'plat',
      difficulty: 'facile',
      durationMin: 20,
      servings: 2,
      image: 'pates-thon.jpg',
      ingredients: [{ name: 'Pâtes', quantity: 200, unit: 'g' }],
      steps: ['Cuire les pâtes.'],
    };
    expect(isRecipe(recipe)).toBe(true);
    expect(parseRecipeQr(recipeQrValue('r-001'))).toBe('r-001');
    expect(parseRecipeQr('https://example.com')).toBeNull();
  });
});
