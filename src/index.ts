import { connectToMongoDB } from "./mongo";
import express from "express";
import authRouter from "./routes/auth";
import productsRouter from "./routes/products";
import cartsRouter from "./routes/cart"
import dotenv from "dotenv";

dotenv.config();

connectToMongoDB();
const app = express();
app.use(express.json());
app.use("/api/auth", authRouter);
app.use("/api/products", productsRouter);
app.use("/api/cart", cartsRouter);


app.listen(3000, ()=>console.log("La API se ha iniciado en el puerto 3000."));