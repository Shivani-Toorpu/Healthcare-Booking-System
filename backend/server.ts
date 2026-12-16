import { start } from "./config/db";
import { createApp } from "./app";
const app = createApp(process.env.JWT_SECRET || "");
start()
  .then(() =>
    app.listen(Number(process.env.PORT || 5000), () =>
      console.log("Booking API ready"),
    ),
  )
  .catch((err) => {
    console.error("Database startup failed", err.code || err.name);
    process.exit(1);
  });
