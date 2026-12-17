import { demoDays } from "./seed_data.js";

export async function resetDemo(pool) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    await connection.execute("DELETE FROM water_supply");
    await connection.execute("DELETE FROM wastewater");

    const supplyPlaceholders = demoDays.map(() => "(?, ?, ?, ?)").join(", ");
    const wastewaterPlaceholders = demoDays.map(() => "(?, ?, ?)").join(", ");
    const supplyValues = demoDays.flatMap(([date, supplied, accounted, electricity]) => [
      date,
      supplied,
      accounted,
      electricity
    ]);
    const wastewaterValues = demoDays.flatMap(([date, , , , incoming, treated]) => [
      date,
      incoming,
      treated
    ]);

    await connection.execute(
      `INSERT INTO water_supply
        (record_date, supplied_m3, accounted_m3, electricity_kwh)
       VALUES ${supplyPlaceholders}`,
      supplyValues
    );
    await connection.execute(
      `INSERT INTO wastewater
        (record_date, incoming_m3, treated_m3)
       VALUES ${wastewaterPlaceholders}`,
      wastewaterValues
    );
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
