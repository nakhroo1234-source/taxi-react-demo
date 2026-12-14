
import "dotenv/config";
import bcrypt from "bcrypt";
import pool from "./db.js";

const email = "admin@gmail.com";
const password = "Admin@1234";

async function createAdmin() {
  try {
    const passwordHash = await bcrypt.hash(password, 12);

    await pool.query(
      `INSERT INTO public.admin_users (email, password_hash)
       VALUES ($1, $2)
       ON CONFLICT (email)
       DO UPDATE SET password_hash = EXCLUDED.password_hash`,
      [email, passwordHash]
    );

    console.log("Admin account created successfully.");
    console.log("Email:", email);
  } catch (error) {
    console.error("Could not create admin account:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

createAdmin();
