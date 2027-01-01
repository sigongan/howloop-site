// Writes site/static/assets/ingredients.json from the values below.
// Source: Australian Food Composition Database, Release 3 (FSANZ). Per 100 g, energy with dietary fibre.
// Columns: AFCD key | our name | kJ | protein | fat | saturated | carbohydrate | sugars | sodium mg | allergens | pack text needed (y = always, 5 = over 5%) | default pack text
import {writeFile} from 'node:fs/promises';
import path from 'node:path';
const rows = `
F004007|plain wheat flour|1479|10.0|1.3|0.2|73.2|1.9|3|wheat||
F004009|self-raising wheat flour|1479|10.0|1.3|0.18|73.2|1.9|740|wheat|y|
F004014|wholemeal wheat flour|1371|11.6|1.6|0.22|61.6|2.0|2|wheat||
F004006|white bread wheat flour|1464|11.7|1.7|0.23|69.6|1.8|3|wheat|5|
F003990|gluten free flour|1480|3.4|1.1|0.14|80.5|0.3|21||y|
F003988|maize cornflour|1458|0.4|0.6|0.11|84.1|0|16|||
F003998|rice flour|1437|7.3|2.0|0.36|71.6|0.6|1|||
F006143|rolled oats|1564|12.2|9.5|1.7|54.5|1.0|2|oats||
F008976|sugar|1600|0|0|0|100|100|0|||
F008969|brown sugar|1552|0.2|0|0|96.8|96.8|21|||
F008973|raw sugar|1597|0|0|0|99.8|99.8|1|||
F008981|icing sugar mixture|1598|0|0|0|99.6|95.6|0||y|
F004380|honey|1162|0.3|0|0|72.3|72.3|8|||
F009049|golden syrup|1203|0.2|0|0|74.9|74.9|130|||
F009052|maple syrup|1082|0|0.1|0.01|67.0|60.4|12|||
F001973|salted butter|3069|1.1|82.2|56.9|0.6|0.6|776|milk|5|cream (milk), salt
F001971|unsalted butter|3069|1.1|82.2|56.9|0.6|0.6|10|milk|5|cream (milk)
F006159|canola oil|3700|0|100|7.3|0|0|0|||
F006177|olive oil|3695|0|99.9|15.5|0|0|0|||
F006163|coconut oil|3689|0|99.7|87.3|0|0|0|||
F003729|whole egg|533|12.6|8.5|2.3|0.3|0.3|150|egg||
F003706|egg white|196|11.2|0|0|0.4|0.4|175|egg||
F003737|egg yolk|1311|15.6|28.2|8.6|0.2|0.2|58|egg||
F005634|milk|270|3.3|3.4|2.3|5.4|5.4|35|milk||
F003270|thickened cream|1422|2.0|36.5|23.5|2.4|2.4|27|milk|y|
F005582|sweetened condensed milk|1362|8.3|9.2|6.0|55.0|55.0|106|milk|5|
F005652|skim milk powder|1519|34.9|0.8|0.51|56.0|56.0|420|milk||
F002444|cream cheese|1420|8.5|34.2|22.1|0.2|0.2|320|milk|y|
F002414|cheddar cheese|1686|24.6|33.4|22.6|0.3|0.3|686|milk|5|
F002980|cocoa powder|1335|22.1|15.2|9.2|10.5|1.5|81|||
F002921|dark chocolate|2210|3.9|30.3|18.4|62.6|52.0|55|soy|y|
F002929|milk chocolate|2179|7.6|30.6|18.8|56.0|54.6|68|milk,soy|y|
F002946|white chocolate|2273|7.1|34.5|21.4|54.6|54.6|78|milk,soy|y|
F002987|desiccated coconut|2777|6.9|65.4|57.7|7.3|6.6|15||5|
F006077|almond meal|2386|19.7|50.5|3.8|5.4|5.2|0|almond||
F006081|whole almond|2386|19.7|50.5|3.8|5.4|5.2|0|almond||
F006088|cashew|2540|17.0|49.2|8.4|22.9|5.5|11|cashew||
F006098|hazelnut|2689|14.8|61.4|2.7|5.1|4.4|3|hazelnut||
F006099|macadamia|3086|6.5|76.7|11.8|4.6|4.6|1|macadamia||
F006111|pecan|2973|9.8|71.9|4.5|4.9|4.3|3|pecan||
F006116|walnut|2904|14.4|69.2|4.4|3.0|2.7|3|walnut||
F006577|peanut butter|2495|22.2|49.6|8.8|14.3|8.6|477|peanut|5|
F008214|sesame seeds|2620|22.2|55.6|6.8|6.2|0.6|24|sesame||
F008983|sultanas|1308|2.6|0.3|0|75.8|74.0|6||5|
F003496|dried dates|1212|2.0|0.2|0|67.2|65.9|14||5|
F008952|strawberries|132|0.7|0.2|0|5.6|5.5|0|||
F007619|raspberries|201|1.1|0.3|0|7.0|6.7|1|||
F001290|blueberries|203|0.5|0|0|10.4|10.0|2|||
F000262|banana|399|1.4|0.2|0|19.9|13.4|0|||
F007878|salt|0|0|0|0|0|0|38168|||
F000247|baking powder|364|0.8|0.3|0.05|19.8|0|6868||y|
F000248|raising agent (500)|0|0|0|0|0|0|27360|||
F009606|dried yeast|1126|36.4|5.0|0.8|6.3|0|170||y|
F002963|ground cinnamon|1004|4.0|1.2|0.6|27.5|2.2|10|||
F004210|ground ginger|1397|9.0|4.2|2.2|57.5|3.4|27|||
F009350|vanilla extract|1203|0.1|0.1|0.02|12.6|12.6|9||y|
`.trim().split('\n').map(l => {
  const [key, name, e, p, f, s, c, u, n, al, pack, text] = l.split('|');
  return {key, name, per: [e, p, f, s, c, u, n].map(Number), allergens: al ? al.split(',') : [], pack, text: text || ''};
});
const out = {
  source: 'Australian Food Composition Database, Release 3 (December 2025)',
  attribution: '© Food Standards Australia New Zealand. Based on Australian data. NerdBites selected these foods, shortened their names, rounded some values, and added the allergen and pack fields. FSANZ does not endorse NerdBites.',
  licence: 'https://creativecommons.org/licenses/by/4.0/',
  limitation: 'There are limitations associated with food composition databases. Values may be an average of the nutrient content of a particular sample of foods and ingredients, determined at a particular time. The nutrient composition of foods and ingredients can vary substantially between batches and brands because of a number of factors, including changes in season, processing practices and ingredient source, and methods of calculation.',
  columns: ['energy kJ', 'protein g', 'fat g', 'saturated fat g', 'carbohydrate g', 'sugars g', 'sodium mg'],
  foods: rows,
};
await writeFile(path.resolve(import.meta.dirname, '../site/static/assets/ingredients.json'), JSON.stringify(out).replaceAll('{"key"', '\n{"key"') + '\n');
// Rough energy check, 17/37/17 kJ per gram, to catch copying mistakes.
for (const r of rows) { const [e, p, f, , c] = r.per; const est = 17 * p + 37 * f + 17 * c; if (Math.abs(est - e) > Math.max(60, e * 0.12)) console.log('check', r.name, e, Math.round(est)); if (r.per[3] > r.per[2] || r.per[5] > r.per[4]) console.log('bad part', r.name); }
console.log(rows.length, 'foods');
