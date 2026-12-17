import { isValidDate } from "./add_day.js";

export function validateDeleteDate(value) {
  return typeof value === "string" && isValidDate(value)
    ? null
    : "Поле record_date должно содержать корректную дату в формате YYYY-MM-DD";
}

export async function deleteDay(pool, recordDate) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    await connection.execute("DELETE FROM water_supply WHERE record_date = ?", [recordDate]);
    await connection.execute("DELETE FROM wastewater WHERE record_date = ?", [recordDate]);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
