export const recipes = [
  { id: 'tea', title: 'Lemon & Ginger Tea', time: '10 min', description: 'Warm up and enjoy a soothing break with a cosy cup of lemon and ginger tea', ingredients: ['2 cups water', '1 inch fresh ginger, sliced', '1 lemon, sliced', 'Honey to taste'], steps: ['Bring water and ginger to a gentle boil', 'Add lemon and simmer for 3 minutes', 'Pour, sweeten to taste, and enjoy warm'], emoji: '🍋', color: '#F6D649' },
  { id: 'pasta', title: 'Lemon Butter Pasta', time: '20 min', description: 'Recharge your energy with a comforting bowl of bright, buttery lemon pasta', ingredients: ['200 g pasta', '2 lemons', '40 g butter', 'Parmesan and pepper'], steps: ['Cook pasta until al dente', 'Melt butter and add lemon zest and juice', 'Toss with pasta and pasta water', 'Finish with parmesan and pepper'], emoji: '🍝', color: '#BFD0A3' },
  { id: 'cups', title: 'No-Bake Lemon Yogurt Cups', time: '15 min', description: 'Enjoy a protein-rich treat with creamy Greek yogurt, honey, and a little lemon zest', ingredients: ['400 g Greek yogurt', '1 lemon', '2 tbsp honey', 'Crushed biscuits'], steps: ['Mix yogurt, honey, and lemon zest', 'Layer biscuits and yogurt into cups', 'Top with lemon zest and chill'], emoji: '🥣', color: '#EAB6A1' },
] as const

export type Recipe = (typeof recipes)[number]
