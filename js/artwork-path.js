Atlas.artworkPath = (id, index) => {
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error(`Invalid monster ID: ${id}`);
  if (index !== 'cover' && index !== 'card' && (!Number.isInteger(index) || index < 0)) {
    throw new Error(`Invalid artwork index for ${id}: ${index}`);
  }
  const name = typeof index === 'string' ? index : String(index + 1).padStart(2, '0');
  return `images/${id}/${name}.jpg`;
};
