import { Pool } from "pg";

const pool = new Pool({
  user: "postgres",        // change if needed
  host: "localhost",
  database: "My_DB",  // make sure this DB exists
  password: "Ramu1234", // change this
  port: 5432
});

export default pool;