import { supabase } from "@/integrations/supabase/client";

export interface Problem {
  id: string;
  title: string;
  slug: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  description: string;
  examples: string;
  constraints_text: string | null;
  starter_code: string;
  solution: string;
  hints: string[];
  acceptance_rate: number;
  companies: string[];
}

export async function fetchProblems(): Promise<Problem[]> {
  const { data, error } = await supabase
    .from('problems')
    .select('*')
    .order('difficulty', { ascending: true });
  
  if (error) {
    console.error('Error fetching problems:', error);
    return [];
  }
  
  return data as Problem[];
}

export async function fetchProblemBySlug(slug: string): Promise<Problem | null> {
  const { data, error } = await supabase
    .from('problems')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();
  
  if (error) {
    console.error('Error fetching problem:', error);
    return null;
  }
  
  return data as Problem | null;
}

export function getDifficultyColor(difficulty: string) {
  switch (difficulty) {
    case 'easy':
      return 'text-green-400 bg-green-400/10 border-green-400/30';
    case 'medium':
      return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30';
    case 'hard':
      return 'text-red-400 bg-red-400/10 border-red-400/30';
    default:
      return 'text-muted-foreground bg-muted';
  }
}

export function getCategoryIcon(category: string) {
  const icons: Record<string, string> = {
    'arrays': '📊',
    'strings': '📝',
    'linked-lists': '🔗',
    'trees': '🌳',
    'graphs': '🕸️',
    'dynamic-programming': '🧮',
    'sorting': '📈',
    'searching': '🔍',
    'stack-queue': '📚',
    'recursion': '🔄',
    'math': '➗',
    'bit-manipulation': '💾',
    'hash-table': '#️⃣',
    'two-pointers': '👆👆',
    'sliding-window': '🪟',
  };
  return icons[category] || '💡';
}

export const testCases: Record<string, { input: any[]; expected: any }[]> = {
  'two-sum': [
    { input: [[2, 7, 11, 15], 9], expected: [0, 1] },
    { input: [[3, 2, 4], 6], expected: [1, 2] },
    { input: [[3, 3], 6], expected: [0, 1] },
  ],
  'valid-parentheses': [
    { input: ['()'], expected: true },
    { input: ['()[]{}'], expected: true },
    { input: ['(]'], expected: false },
    { input: ['([)]'], expected: false },
  ],
  'reverse-string': [
    { input: [['h', 'e', 'l', 'l', 'o']], expected: ['o', 'l', 'l', 'e', 'h'] },
    { input: [['H', 'a', 'n', 'n', 'a', 'h']], expected: ['h', 'a', 'n', 'n', 'a', 'H'] },
  ],
  'maximum-subarray': [
    { input: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
    { input: [[1]], expected: 1 },
    { input: [[5, 4, -1, 7, 8]], expected: 23 },
  ],
  'binary-search': [
    { input: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
    { input: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
  ],
  'climbing-stairs': [
    { input: [2], expected: 2 },
    { input: [3], expected: 3 },
    { input: [4], expected: 5 },
  ],
  'contains-duplicate': [
    { input: [[1, 2, 3, 1]], expected: true },
    { input: [[1, 2, 3, 4]], expected: false },
  ],
  'palindrome-number': [
    { input: [121], expected: true },
    { input: [-121], expected: false },
    { input: [10], expected: false },
  ],
};
