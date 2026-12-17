import { validateDay } from "./add_day.js";

const maxImportDays = 5000;

export function validateImportDays(days) {
  if (!Array.isArray(days) || days.length === 0) {
    return "Ожидается непустой массив дней для импорта";
  }
  if (days.length > maxImportDays) {
    return `За один раз можно импортировать не более ${maxImportDays} дней`;
  }

  for (let index = 0; index < days.length; index += 1) {
    const error = validateDay(days[index]);
    if (error) {
      return `Строка ${index + 1}: ${error}`;
    }
  }

  return null;
}

export async function importDays(pool, days) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    for (const day of days) {
      await connection.execute(
        `INSERT INTO water_supply
          (record_date, supplied_m3, accounted_m3, electricity_kwh)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           supplied_m3 = VALUES(supplied_m3),
           accounted_m3 = VALUES(accounted_m3),
           electricity_kwh = VALUES(electricity_kwh)`,
        [day.record_date, day.supplied_m3, day.accounted_m3, day.electricity_kwh]
      );
      await connection.execute(
        `INSERT INTO wastewater
          (record_date, incoming_m3, treated_m3)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE
           incoming_m3 = VALUES(incoming_m3),
           treated_m3 = VALUES(treated_m3)`,
        [day.record_date, day.incoming_m3, day.treated_m3]
      );
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  return days.length;
}
