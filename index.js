import { createCanvas, loadImage } from 'canvas'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const outputDir = path.join(__dirname, 'generated')
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true })
}

async function generateSocialImage(imageUrl, titleText, autoCrop = true) {
  const width = 1080
  const height = 1350

  const canvas = createCanvas(width, height)
  const ctx = canvas.getContext('2d')

  const img = await loadImage(imageUrl)

  if (autoCrop) {
    const srcAspect = img.width / img.height
    const dstAspect = width / height

    let srcW, srcH, srcX, srcY

    if (srcAspect > dstAspect) {
      srcH = img.height
      srcW = img.height * dstAspect
      srcX = (img.width - srcW) / 2
      srcY = 0
    } else {
      srcW = img.width
      srcH = img.width / dstAspect
      srcY = (img.height - srcH) / 2
      srcX = 0
    }

    ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, width, height)
  } else {
    ctx.drawImage(img, 0, 0, width, height)
  }

  ctx.font = 'bold 70px Poppins, sans-serif'
  ctx.shadowColor = "rgba(0,0,0,0.7)";
  const maxWidth = width - 20
  const lines = wrapText(ctx, titleText, maxWidth)

  const lineHeight = 75
  const totalTextHeight = lines.length * lineHeight

  const paddingTop = 180

  const dividerY = height - totalTextHeight - paddingTop

  const gradient = ctx.createLinearGradient(0, height, 0, 0)
gradient.addColorStop(0, 'rgba(0,0,0,0.95)')   // strong dark at bottom
gradient.addColorStop(0.6, 'rgba(0,0,0,0.60)') // mid
gradient.addColorStop(1, 'rgba(0,0,0,0)')      // fade to nothing at top

ctx.fillStyle = gradient
ctx.fillRect(0, 0, width, height)

  ctx.font = 'bold 32px Poppins, sans-serif'
  ctx.fillStyle = 'white'
  ctx.textAlign = 'center'

  const dividerText = "AI Short News by eshalore"
  const dividerTextWidth = ctx.measureText(dividerText).width
  const gap = 15
  const lineY = dividerY - 5

  ctx.beginPath()
  ctx.moveTo(100, lineY)
  ctx.lineTo((width / 2) - (dividerTextWidth / 2) - gap, lineY)
  ctx.lineWidth = 3
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo((width / 2) + (dividerTextWidth / 2) + gap, lineY)
  ctx.lineTo(width - 100, lineY)
  ctx.lineWidth = 3
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'
  ctx.stroke()

  ctx.fillText(dividerText, width / 2, dividerY)

  ctx.font = 'bold 60px Poppins, sans-serif'
  ctx.fillStyle = 'white'
  ctx.textAlign = 'center'
  ctx.shadowBlur = 10

  let y = dividerY + 100

  lines.forEach(line => {
    ctx.fillText(line, width / 2, y)
    y += lineHeight
  })

  const outputPath = path.join(outputDir, 'final.jpg')
  const buffer = canvas.toBuffer('image/jpeg', { quality: 0.95 })
  fs.writeFileSync(outputPath, buffer)

  console.log("Image saved at:", outputPath)
  return buffer
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ')
  const lines = []
  let curr = ''

  for (let word of words) {
    const test = curr + word + ' '
    if (ctx.measureText(test).width > maxWidth) {
      lines.push(curr)
      curr = word + ' '
    } else {
      curr = test
    }
  }

  lines.push(curr)
  return lines
}

await generateSocialImage(
  'https://res.cloudinary.com/dvmbhzki1/image/upload/v1763101546/ai-news-images/h4jwdwskiouhn47nnjcc.jpg',
  'Meta AI Chief Yann LeCun Reportedly Leaves to Launch Startup Amid Reorg',
  true
)
