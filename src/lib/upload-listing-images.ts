export async function uploadListingImages(listingId: string, files: File[]) {
  const endpoint = `/api/listings/${listingId}/images`
  const postJson = (body: object) => fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })

  const prepared = await postJson({ uploadCount: files.length })
  const { uploads, error } = await prepared.json() as {
    uploads: { key: string, url: string }[] | null
    error?: string
  }
  if (!prepared.ok) throw new Error(error || "Upload failed.")

  let response
  if (uploads) {
    for (const [index, { url }] of uploads.entries()) {
      const body = new FormData()
      body.append("cacheControl", "3600")
      body.append("", files[index])
      const uploaded = await fetch(url, { method: "PUT", body })
      if (!uploaded.ok) throw new Error("Upload failed.")
    }
    response = await postJson({ pendingKeys: uploads.map(upload => upload.key) })
  } else {
    const body = new FormData()
    files.forEach(file => body.append("files", file))
    response = await fetch(endpoint, { method: "POST", body })
  }

  const result = await response.json()
  if (!response.ok) throw new Error(result.error || "Upload failed.")
  return result
}
