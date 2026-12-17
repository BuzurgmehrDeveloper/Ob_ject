export const databaseConfig = {
  host: process.env.DB_HOST ?? "localhost",
  database: process.env.DB_NAME ?? "water_monitoring",
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASS ?? "",
  charset: "utf8mb4",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  decimalNumbers: true,
  dateStrings: true
};
