import amqplib from "amqplib";

const url = "amqp://test:password@be.uat.opencapital.com:5672/"; // keep as-is

try {
  const conn = await amqplib.connect(url, {
    heartbeat: 30,
    timeout: 10000,
  });
  console.log("CONNECTED");
  await conn.close();
  process.exit(0);
} catch (e) {
  console.error("FAILED", e);
  process.exit(1);
}
