// Split an array into fixed-size chunks (used to respect Firestore's
// `in` operator limit when fetching documents by id).
export function chunkArray(items = [], size = 30) {
  const safeSize = Math.max(1, Math.floor(size));

  const chunks = [];

  for (let index = 0; index < items.length; index += safeSize) {
    chunks.push(items.slice(index, index + safeSize));
  }

  return chunks;
}
