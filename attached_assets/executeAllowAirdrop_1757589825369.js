import dotenv from "dotenv";
dotenv.config();
import { ethers } from "ethers";
import mysql from "mysql2/promise";

// --- ABI snippet ---
const ABI = [
  "function allowAirdrop(address[] users, address[] referrers) external"
];

// --- Setup provider & wallet ---
const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
  const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
  const contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, ABI, wallet);

async function fetchFromDB() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
  });

  const [rows] = await connection.execute("SELECT user, referrer FROM airdrop_list where exported= false limit 100");
  await connection.end();

  const users = rows.map(r => r.user.trim());
  const referrers = rows.map(r => r.referrer.trim());

  return { users, referrers };
}
async function main() {
  const { users, referrers } = await fetchFromDB();

  console.log(`Loaded ${users.length} entries from DB`);

  const tx = await contract.allowAirdrop(users, referrers);
  console.log("Tx sent:", tx.hash);

  const receipt = await tx.wait();
  console.log("✅ Confirmed in block:", receipt.blockNumber);
}

main().catch(console.error);

