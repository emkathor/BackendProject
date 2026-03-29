import dotenv from "dotenv";
import app from "./app.js";
import dbConnect from "./db/index.js";
dotenv.config({ path: "./.env" });


const port = process.env.PORT || 3000


dbConnect()
.then(() => {
    app.listen(port, () => {
        console.log(`Server is running on port http://localhost:${port}`);
    });
})
.catch((err) => {
    console.log("MongoDB connection Error", err)
    process.exit(1)
})