import { createHash } from "node:crypto"
import { readFile, readdir } from "node:fs/promises"
import path from "node:path"
import { createClient } from "@supabase/supabase-js"

const url = process.env.SUPABASE_URL
const key = process.env.SUPABASE_SECRET_KEY
if (!url || !key) throw new Error("Set SUPABASE_URL and SUPABASE_SECRET_KEY first.")

const source = path.resolve(process.env.UPLOAD_DIRECTORY || ".uploads")
const files = (await readdir(source, { withFileTypes: true }))
  .filter(entry => entry.isFile() && /^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(entry.name))
  .map(entry => entry.name)
if (!files.length) throw new Error("No listing images found in the upload directory.")

const contentTypes = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" }
const name = "propertylink-images"
const storage = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
}).storage
const listing = await storage.listBuckets()
if (listing.error) throw new Error("Could not access Supabase Storage.")
const existing = listing.data.find(bucket => bucket.id === name)
if (existing?.public) throw new Error("The existing image bucket must be private.")
if (!existing) {
  const { error } = await storage.createBucket(name, {
    public: false,
    fileSizeLimit: 10 * 1024 * 1024,
    allowedMimeTypes: Object.values(contentTypes),
  })
  if (error) throw new Error("Could not create the private image bucket.")
}

const bucket = storage.from(name)
const checksum = bytes => createHash("sha256").update(bytes).digest("hex")
for (const file of files) {
  const local = await readFile(path.join(source, file))
  // Create only. A repeated run can verify an existing copy without replacing it.
  const uploaded = await bucket.upload(file, local, {
    contentType: contentTypes[path.extname(file).slice(1)],
    upsert: false,
  })
  const remote = await bucket.download(file)
  if (remote.error)
    throw new Error(uploaded.error ? "Could not copy an image." : "Could not verify a copied image.")
  if (checksum(local) !== checksum(Buffer.from(await remote.data.arrayBuffer())))
    throw new Error("An image with the same key has different contents.")
}

console.log(`Verified ${files.length} listing images in private Supabase Storage.`)
