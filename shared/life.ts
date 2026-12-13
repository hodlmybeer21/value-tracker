export const labels = {
  CPIAUCNS: "All prices",
  CUUR0000SAH1: "Shelter",
  CUUR0000SAF11: "Groceries",
  APU000074714: "Regular gasoline",
  CUUR0000SEEB: "Tuition, fees & childcare",
  CUUR0000SETA01: "New vehicles",
  AHETPI: "Hourly earnings",
};
export type Series = Record<string, number>;
export type Dataset = Record<keyof typeof labels, Series>;
export function parse(text: string, id: string) {
  const [header, ...rows] = text.trim().split(/\r?\n/);
  if (header !== "observation_date," + id) throw Error(id);
  const series: Series = {};
  for (const line of rows) {
    const [date, value] = line.split(",");
    if (
      /^\d{4}-(0[1-9]|1[012])-01$/.test(date) &&
      date >= "1970" &&
      Number.isFinite(+value) &&
      +value > 0
    )
      series[date.slice(0, 7)] = +value;
  }
  return series;
}
export function compare(
  series: Series,
  year: number,
  end: string,
  salary: number,
) {
  const a = series[year + end.slice(4)],
    b = series[end];
  if (!a || !b || !Number.isFinite(salary) || salary <= 0) return null;
  return { required: (salary * b) / a, remaining: (100 * a) / b };
}
export function latest(data: Dataset) {
  return Object.keys(data.CPIAUCNS)
    .filter((k) => Object.values(data).every((s) => s[k] > 0))
    .sort()
    .pop()!;
}
