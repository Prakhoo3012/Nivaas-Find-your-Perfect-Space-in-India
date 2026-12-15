export const MS_PER_DAY = 1000 * 60 * 60 * 24;
export const DAYS_PER_MONTH = 30;

// Today's date in India as YYYY-MM-DD. Bookings store plain dates at midnight UTC.
export const todayInIndia = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
export const toDay = (date) => date.toISOString().slice(0, 10);

// 31 Jan + 1 month is the last day of February, not 3 March
export const addMonths = (date, months) => {
    const result = new Date(date);
    result.setUTCDate(1);
    result.setUTCMonth(result.getUTCMonth() + months);
    const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate();
    result.setUTCDate(Math.min(date.getUTCDate(), lastDay));
    return result;
};
