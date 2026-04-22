import Replicate from 'replicate'
import type { Species } from '@/types'
import { SPECIES_PROMPTS } from '@/types'

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN!,
})

export async function detectBreed(imageUrl: string): Promise<{ species: Species; breed: string }> {
  if (!process.env.GOOGLE_CLOUD_VISION_API_KEY) {
    return { species: 'dog', breed: 'Unknown' }
  }

  const response = await fetch(
    `https://vision.googleapis.com/v1/images:annotate?key=${process.env.GOOGLE_CLOUD_VISION_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requests: [
          {
            image: { source: { imageUri: imageUrl } },
            features: [{ type: 'LABEL_DETECTION', maxResults: 10 }],
          },
        ],
      }),
    }
  )

  const data = await response.json()
  const labels: string[] = (data.responses?.[0]?.labelAnnotations ?? []).map(
    (l: { description: string }) => l.description.toLowerCase()
  )

  let species: Species = 'other'
  if (labels.some((l) => l.includes('dog') || l.includes('puppy'))) species = 'dog'
  else if (labels.some((l) => l.includes('cat') || l.includes('kitten'))) species = 'cat'
  else if (labels.some((l) => l.includes('rabbit'))) species = 'rabbit'
  else if (labels.some((l) => l.includes('hamster'))) species = 'hamster'

  const breedLabel =
    labels.find(
      (l) =>
        l.includes('retriever') ||
        l.includes('poodle') ||
        l.includes('persian') ||
        l.includes('siamese') ||
        l.includes('maltese') ||
        l.includes('shiba') ||
        l.includes('corgi')
    ) ?? 'Mixed'

  return { species, breed: breedLabel }
}

export async function generateBabyImages(
  imageUrl: string,
  species: Species,
  breed: string
): Promise<string[]> {
  const prompts = SPECIES_PROMPTS[species]
  const breedText = breed !== 'Unknown' && breed !== 'Mixed' ? `${breed} ` : ''

  const positivePrompt = `photorealistic ${breedText}${prompts.positive}, ${prompts.age}, soft fur, cute, high quality, natural lighting, Canon EOS photo`
  const negativePrompt = 'adult, old, mature, cartoon, illustration, deformed, ugly, blurry, watermark'

  const outputs = await Promise.all(
    Array.from({ length: 3 }, () =>
      replicate.run('stability-ai/sdxl:7762fd07cf82c948538e41f63f77d685e02b063e0a496b67c1ebee9894b1e8d9', {
        input: {
          image: imageUrl,
          prompt: positivePrompt,
          negative_prompt: negativePrompt,
          prompt_strength: 0.65,
          num_inference_steps: 30,
          guidance_scale: 7.5,
          width: 1024,
          height: 1024,
        },
      })
    )
  )

  return outputs.map((output) => {
    if (Array.isArray(output)) return output[0] as string
    return output as unknown as string
  })
}
