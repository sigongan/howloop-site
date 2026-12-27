// Break-even maths for the owners' pages. Used in the browser, in the build and in tests.
// All money is per week unless a name says otherwise. `spend` includes GST; everything else is ex GST.

const up = x => Math.ceil(x - 1e-9);

export function calc(i) {
  const ex = i.spend / 1.1; // GST comes off sales first
  const per = ex * (1 - i.food / 100 - i.vari / 100); // what one guest leaves to pay wages, rent and the rest
  const fix = i.wage + i.rent + i.oth;
  if (!(per > 1e-6) || !(i.days > 0)) return {ok: false, ex, per: 0, fix};
  const raw = fix / per;
  const week = up(raw);
  const guests = i.exp * i.days;
  return {
    ok: true, ex, per, fix, raw, week,
    day: up(week / i.days),
    sales: week * ex,
    guests,
    profit: guests * per - fix,
    room: guests ? 1 - raw / guests : 0,
    maxRent: guests * per - i.wage - i.oth, // rent at which the week lands on zero
  };
}

// One change at a time, everything else held still. Prices go up with the same food on the plate.
export const changes = {
  price: i => ({...i, spend: i.spend * 1.05, food: i.food / 1.05}),
  guests: i => ({...i, exp: i.exp * 1.05}),
  food: i => ({...i, food: i.food - 2}),
  wages: i => ({...i, wage: i.wage * 0.95}),
  rent: i => ({...i, rent: i.rent * 0.9}),
};

export const changeLabels = {
  price: 'Menu prices up 5%, same guests',
  guests: '5% more guests',
  food: 'Food cost down 2 points',
  wages: 'Wages down 5%',
  rent: 'Rent down 10%',
};

export function levers(i) {
  const now = calc(i).profit;
  return Object.keys(changes)
    .map(id => {
      const after = calc(changes[id](i));
      return {id, label: changeLabels[id], gain: after.profit - now, profit: after.profit, day: after.day};
    })
    .sort((a, b) => b.gain - a.gain);
}

export const money = n => (n < 0 ? '−$' : '$') + Math.round(Math.abs(n)).toLocaleString('en-AU');
