/**
 * Advance a calendar date by a number of weekdays (Monday–Friday).
 * Returns a new Date in the same local timezone without mutating fromDate.
 * Weekends are skipped; holidays and carrier schedules are not considered.
 *
 * @param {Date} fromDate Starting local date.
 * @param {number} businessDays Nonnegative integer number of days to advance.
 * @returns {Date} Estimated local delivery date.
 */
export function computeEstimatedDeliveryDate(fromDate, businessDays) {
  if (!(fromDate instanceof Date) || Number.isNaN(fromDate.getTime())) {
    throw new TypeError('fromDate must be a valid Date');
  }
  if (!Number.isSafeInteger(businessDays) || businessDays < 0) {
    throw new RangeError('businessDays must be a nonnegative safe integer');
  }

  const date = new Date(fromDate.getTime());
  let remaining = businessDays;
  while (remaining > 0) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() !== 0 && date.getDay() !== 6) remaining -= 1;
  }
  return date;
}
