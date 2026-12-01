import ZAI from 'z-ai-web-dev-sdk'
import fs from 'fs'
import path from 'path'

const OUT_DIR = path.join(process.cwd(), 'public', 'uploads')

// 12 produtos de ACESSÓRIOS DE CELULAR (a logo NÃO é regenerada — mantém a enviada pelo cliente)
const JOBS: { file: string; prompt: string }[] = [
  {
    file: 'prod-capinha-silicone.png',
    prompt:
      'Professional product photography of a premium silicone phone case for iPhone 15, soft matte navy blue finish, standing upright, studio lighting, light blue gradient background, centered, e-commerce style, high quality',
  },
  {
    file: 'prod-capinha-transparente.png',
    prompt:
      'Professional product photography of a clear transparent anti-impact phone case for a smartphone, crystal clear glossy, standing upright, studio lighting, light blue gradient background, centered, e-commerce style, high quality',
  },
  {
    file: 'prod-capinha-carteira.png',
    prompt:
      'Professional product photography of a magnetic wallet phone case for iPhone, leather-like dark texture, open showing card slots, studio lighting, light blue gradient background, centered, e-commerce style, high quality',
  },
  {
    file: 'prod-pelicula-vidro.png',
    prompt:
      'Professional product photography of a 9H tempered glass screen protector for smartphone, clear glass sheet with cleaning cloth kit, studio lighting, light blue gradient background, centered, e-commerce style, high quality',
  },
  {
    file: 'prod-pelicula-privacidade.png',
    prompt:
      'Professional product photography of a privacy screen protector film for smartphone, dark tinted glass sheet at an angle, studio lighting, light blue gradient background, centered, e-commerce style, high quality',
  },
  {
    file: 'prod-carregador-turbo.png',
    prompt:
      'Professional product photography of a 25W USB-C fast wall charger adapter, white brick with USB-C port, studio lighting, light blue gradient background, centered, e-commerce style, high quality',
  },
  {
    file: 'prod-carregador-magsafe.png',
    prompt:
      'Professional product photography of a 15W MagSafe wireless charging pad, round flat white disc, studio lighting, light blue gradient background, centered, e-commerce style, high quality',
  },
  {
    file: 'prod-cabo-usbc.png',
    prompt:
      'Professional product photography of a braided nylon USB-C cable 1 meter, blue and gray braid, neatly coiled, studio lighting, light blue gradient background, centered, e-commerce style, high quality',
  },
  {
    file: 'prod-cabo-lightning.png',
    prompt:
      'Professional product photography of a nylon braided Lightning cable for iPhone, 1.5m, dark blue braid, neatly coiled, studio lighting, light blue gradient background, centered, e-commerce style, high quality',
  },
  {
    file: 'prod-fone-tws.png',
    prompt:
      'Professional product photography of wireless TWS bluetooth earbuds with charging case, modern white earbuds and case open, studio lighting, light blue gradient background, centered, e-commerce style, high quality',
  },
  {
    file: 'prod-powerbank.png',
    prompt:
      'Professional product photography of a 10000mAh portable power bank, slim white and blue design, digital display, studio lighting, light blue gradient background, centered, e-commerce style, high quality',
  },
  {
    file: 'prod-suporte-veicular.png',
    prompt:
      'Professional product photography of a magnetic car phone holder mount with air vent clip, sleek dark gray metal, studio lighting, light blue gradient background, centered, e-commerce style, high quality',
  },
]

async function main() {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true })
  const zai = await ZAI.create()

  for (const job of JOBS) {
    const outPath = path.join(OUT_DIR, job.file)
    if (fs.existsSync(outPath)) {
      console.log(`skip (exists): ${job.file}`)
      continue
    }
    try {
      console.log(`generating: ${job.file} ...`)
      const res = await zai.images.generations.create({
        prompt: job.prompt,
        size: '1024x1024',
      })
      const b64 = res.data[0].base64
      fs.writeFileSync(outPath, Buffer.from(b64, 'base64'))
      console.log(`  ok -> /uploads/${job.file}`)
    } catch (e: any) {
      console.error(`  FAIL ${job.file}: ${e?.message ?? e}`)
    }
  }
  console.log('done')
}

main()
