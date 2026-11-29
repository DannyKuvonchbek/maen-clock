import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";

//mongoosening maqsadi nima 
// tsp qilib beradi yani 
// database server bilan  backendserverni  doimiy ulab beradi 

mongoose
    .connect(process.env.MONGO_URL as string, {})
    .then(async () => {
    // Start the session store only after the database credentials are verified.
    const { default: app } = await import("./app");
    console.log("MongoDB connection succeed");
    const PORT = Number(process.env.PORT ?? 3003);
    const HOST = process.env.HOST ?? "127.0.0.1";
    app.listen(PORT, HOST, () => {
      console.info(`The server is running successfully on port ${PORT}`);
      console.info(`Admin project on http://localhost:${PORT}/admin \n`);

  });
})

.catch((err) => {
  if (err.code === 8000 || err.code === 18) {
    console.error(
      "MongoDB authentication failed. Check MONGO_URL in .env against your Atlas Database Access user and password. Percent-encode special characters in the credentials and verify authSource (admin for Atlas database users).",
    );
  } else {
    console.error("MongoDB startup failed (%s).", err.codeName ?? err.name ?? "unknown error");
  }
  process.exitCode = 1;
});
