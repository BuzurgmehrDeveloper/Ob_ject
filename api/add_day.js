const fields = [
  "supplied_m3",
  "accounted_m3",
  "electricity_kwh",
  "incoming_m3",
  "treated_m3"
];

export function validateDay(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return "Ожидается JSON-объект с данными за день";
  }

  if (typeof data.record_date !== "string" || !isValidDate(data.record_date)) {
    return "Поле record_date должно содержать корректную дату в формате YYYY-MM-DD";
  }

  for (const field of fields) {
    const value = data[field];
    if (
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      value < 0 ||
      value > 99999999.99
    ) {
      return `Поле ${field} должно быть числом от 0 до 99999999.99`;
    }
  }

  return null;
}

export function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export async function addDay(pool, data) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    await connection.execute(
      `INSERT INTO water_supply
        (record_date, supplied_m3, accounted_m3, electricity_kwh)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         supplied_m3 = VALUES(supplied_m3),
         accounted_m3 = VALUES(accounted_m3),
         electricity_kwh = VALUES(electricity_kwh)`,
      [
        data.record_date,
        data.supplied_m3,
        data.accounted_m3,
        data.electricity_kwh
      ]
    );
    await connection.execute(
      `INSERT INTO wastewater
        (record_date, incoming_m3, treated_m3)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE
         incoming_m3 = VALUES(incoming_m3),
         treated_m3 = VALUES(treated_m3)`,
      [data.record_date, data.incoming_m3, data.treated_m3]
    );
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
