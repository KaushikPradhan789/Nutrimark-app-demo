
import { Product } from './types';

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Open Secret Cookies',
    brand: 'Open Secret',
    score: 72,
    grade: 'B',
    nova: 3,
    sugar: 'Medium',
    salt: 'Low',
    fat: 'High',
    ingredients: ['Whole Wheat', 'Butter', 'Unrefined Sugar', 'Cocoa'],
    additives: ['None'],
    description: 'A better alternative to traditional refined cookies, though high in fats.',
    labVerified: true,
    energy: '480 kcal',
    protein: '8g'
  },
  {
    id: 'p2',
    name: 'Classic Potato Chips',
    brand: 'BigBrand Snax',
    score: 28,
    grade: 'E',
    nova: 4,
    sugar: 'Low',
    salt: 'High',
    fat: 'Very High',
    ingredients: ['Potatoes', 'Palm Oil', 'Maltodextrin', 'Monosodium Glutamate'],
    additives: ['E621', 'E319'],
    description: 'Ultra-processed snack with high sodium and industrial flavorings.',
    labVerified: false,
    energy: '540 kcal',
    protein: '2g'
  },
  {
    id: 'p3',
    name: 'Organic Greek Yogurt',
    brand: 'PureDairy',
    score: 91,
    grade: 'A',
    nova: 1,
    sugar: 'Low',
    salt: 'Low',
    fat: 'Medium',
    ingredients: ['Milk', 'Live Cultures'],
    additives: ['None'],
    description: 'Minimal processing, high protein, and zero hidden sweeteners.',
    labVerified: true,
    energy: '120 kcal',
    protein: '18g'
  }
];

export const GRADE_COLORS: Record<string, string> = {
  'A': 'bg-green-500',
  'B': 'bg-emerald-400',
  'C': 'bg-yellow-400',
  'D': 'bg-orange-500',
  'E': 'bg-red-500'
};
