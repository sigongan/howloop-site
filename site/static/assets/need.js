// Which label rules apply. Returns plain sentences. Sources are listed on /do-i-need-a-label/.
export function need({sell, small, claim}) {
  if (!sell || !small || !claim) return null;
  if (sell === 'away') {
    const lines = ['Name of the food, ingredients, the “Contains” line, date, batch, business name and street address, storage, net weight or volume and where it was made.'];
    if (claim === 'yes') lines.push('A nutrition panel, because you make a claim. The claim has its own rules too, so check it with your council.');
    else if (small === 'yes') lines.push('No nutrition panel, because the pack is under 100 cm². Some foods can also leave out the ingredient list on a pack this small, but never the “Contains” line.');
    else lines.push('A nutrition panel, unless your food is on the exempt list below.');
    return {title: 'Yes, you need a full label.', lines};
  }
  const lines = ['You must still be able to give the allergens, on a sign next to the food or when a customer asks.'];
  if (claim === 'yes') lines.push('You also need to show nutrition information, because you make a claim.');
  if (sell === 'same') lines.push('This covers sales at that address only. The same food needs a full label once you sell it somewhere else.');
  if (sell === 'fund') lines.push('This stops when the money goes to you or your business.');
  if (sell !== 'front') lines.push('A label is still a good idea, because it answers the allergen question for you.');
  return {title: 'No, you don’t need a full label.', lines};
}
