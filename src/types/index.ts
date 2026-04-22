export type Species = 'dog' | 'cat' | 'rabbit' | 'hamster' | 'other'

export type GenerationStatus = 'pending' | 'processing' | 'completed' | 'failed'

export interface Generation {
  id: string
  user_id: string
  pet_name: string | null
  species: Species
  breed: string | null
  original_url: string
  result_urls: string[]
  status: GenerationStatus
  cost_credits: number
  created_at: string
}

export interface UserProfile {
  id: string
  email: string
  name: string | null
  credits_balance: number
  created_at: string
}

export interface CreditPackage {
  id: string
  name: string
  credits: number
  price_krw: number
  label: string
}

export const CREDIT_PACKAGES: CreditPackage[] = [
  { id: 'starter', name: '스타터', credits: 3, price_krw: 2900, label: '2,900원' },
  { id: 'basic', name: '베이직', credits: 10, price_krw: 7900, label: '7,900원' },
  { id: 'premium', name: '프리미엄', credits: 30, price_krw: 19900, label: '19,900원' },
]

export const SPECIES_PROMPTS: Record<Species, { positive: string; age: string }> = {
  dog: { positive: 'puppy, very young dog', age: '8 weeks old, floppy ears, small paws' },
  cat: { positive: 'kitten, very young cat', age: '6 weeks old, round face, tiny' },
  rabbit: { positive: 'baby rabbit, very young', age: '4 weeks old, tiny, fluffy' },
  hamster: { positive: 'baby hamster, very young', age: 'newborn, tiny, cute' },
  other: { positive: 'baby animal, very young', age: 'juvenile, small, cute' },
}
