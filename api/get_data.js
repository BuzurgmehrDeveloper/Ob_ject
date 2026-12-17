export async function getData(pool) {
  const [rows] = await pool.execute(`
    SELECT
      s.record_date,
      s.supplied_m3,
      s.accounted_m3,
      s.electricity_kwh,
      w.incoming_m3,
      w.treated_m3
    FROM water_supply AS s
    INNER JOIN wastewater AS w ON w.record_date = s.record_date
    ORDER BY s.record_date ASC
  `);

  return rows;
}
