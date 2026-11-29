/** Admin dates are shown in UTC, the same zone the reports group by. */
const day = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});
const shortDay = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const dayTime = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

export const formatDay = (date: string | number) => day.format(new Date(date));
export const formatShortDay = (date: string | number) =>
  shortDay.format(new Date(date));
export const formatDayTime = (date: string) =>
  `${dayTime.format(new Date(date))} UTC`;

export const plural = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`;
