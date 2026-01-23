'use server'
import sharp from 'sharp';

export async function extractPrimaryColor(
	imageBuffer: Buffer,
): Promise<{ r: number; g: number; b: number; hex: string }> {
	const { data, info } = await sharp(imageBuffer)
		.resize(32, 32, { fit: 'inside' })
		.removeAlpha()
		.raw()
		.toBuffer({ resolveWithObject: true })

	let r = 0
	let g = 0
	let b = 0
	let count = 0

	for (let i = 0; i < data.length; i += info.channels) {
		const cr = data[i]
		const cg = data[i + 1]
		const cb = data[i + 2]

		if ((cr < 15 && cg < 15 && cb < 15) || (cr > 240 && cg > 240 && cb > 240)) {
			continue
		}

		r += cr
		g += cg
		b += cb
		count++
	}

	if (count === 0) {
		return { r: 0, g: 0, b: 0, hex: '#000000' }
	}

	r = Math.round(r / count)
	g = Math.round(g / count)
	b = Math.round(b / count)

	const hex =
		'#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')

	return { r, g, b, hex }
}

export async function extractColorFromImageUrl(url: string | null | undefined) {
	if (!url)
		return {
			r: 0,
			g: 0,
			b: 0,
			hex: '#00000000',
		}

	const res = await fetch(url)

	if (!res.ok) {
		throw new Error('IMAGE_FETCH_FAILED')
	}

	const buffer = Buffer.from(await res.arrayBuffer())

	return extractPrimaryColor(buffer)
}
