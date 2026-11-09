import { mkdir, readFile, writeFile, unlink } from "node:fs/promises"
import path from "node:path"
import { randomUUID } from "node:crypto"
import { createClient } from "@supabase/supabase-js"

const imageDirectory = () =>
  path.resolve(
    process.env.UPLOAD_DIRECTORY || path.join(process.cwd(), ".uploads"),
  )

export const listingImageBucket = () => {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SECRET_KEY
  if (!url && !key && process.env.VERCEL !== "1") return null
  if (!url || !key) throw new Error("Image storage is not configured.")
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  }).storage.from("propertylink-images")
}

export const imageContentType = (key: string) =>
  key.endsWith(".jpg") ? "image/jpeg" : key.endsWith(".png") ? "image/png" : "image/webp"

export async function readStoredImage(key: string) {
  const bucket = listingImageBucket()
  if (!bucket) return { data: await readFile(path.join(imageDirectory(), key)) }
  const { data, error } = await bucket.createSignedUrl(key, 60)
  if (error) throw error
  return { location: data.signedUrl }
}

export async function storeImage(file: File) {
  if (file.size < 12 || file.size > 10 * 1024 * 1024)
    throw new Error("Images must be between 12 bytes and 10 MB.")
  const data = Buffer.from(await file.arrayBuffer())
  const extension = data.subarray(0, 3).equals(Buffer.from([255, 216, 255]))
    ? "jpg"
    : data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
      ? "png"
      : data.toString("ascii", 0, 4) === "RIFF" &&
          data.toString("ascii", 8, 12) === "WEBP"
        ? "webp"
        : null
  if (!extension)
    throw new Error("Only JPEG, PNG and WebP image files are supported.")
  const key = `${randomUUID()}.${extension}`
  const bucket = listingImageBucket()
  if (bucket) {
    const { error } = await bucket.upload(key, data, { contentType: imageContentType(key) })
    if (error) throw error
  } else {
    await mkdir(imageDirectory(), { recursive: true })
    await writeFile(path.join(imageDirectory(), key), data, { flag: "wx" })
  }
  return { key, url: `/api/media/${key}` }
}

export async function storePendingImage(
  bucket: NonNullable<ReturnType<typeof listingImageBucket>>,
  pendingPath: string,
) {
  const processingPath = `processing/${randomUUID()}`
  const claim = await bucket.move(pendingPath, processingPath)
  if (claim.error) throw new Error("The pending image is missing or already used.")
  try {
    const { data, error } = await bucket.download(processingPath)
    if (error) throw error
    return await storeImage(new File([data], "upload"))
  } finally {
    await bucket.remove([processingPath]).catch(() => undefined)
  }
}

export async function removeStoredImage(key: string) {
  if (!/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(key)) return
  try {
    const bucket = listingImageBucket()
    if (bucket) {
      const { error } = await bucket.remove([key])
      if (error) throw error
    } else {
      await unlink(path.join(imageDirectory(), key))
    }
  } catch {
    // Image cleanup must not hide the result of the database operation.
  }
}
