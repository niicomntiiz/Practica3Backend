import { Router } from "express";
import { ObjectId } from "mongodb";
import { getDB } from "../mongo";

const router = Router();

export type Product = {
    _id?: ObjectId,
    name: string,
    description?: string,
    price: number,
    stock: number,
    createdAt?: Date
};

const coleccion = () => getDB().collection<Product>("Products");

router.get("", async (req, res) => {
    try {
        const productos = await coleccion().find().toArray();
        res.status(200).json(productos);
    } catch (err) {
        res.status(500).json({ message:err});
    }
});

router.post("", async (req, res) => {
    try {
        const { name, description, price, stock } = req.body;

        if (!name || price == null || stock == null) {
            return res.status(400).json({ message: "Faltan campos obligatorios." });
        }

        if (price <= 0) return res.status(400).json({ message: "Precio debe ser mayor a 0." });
        if (stock < 0) return res.status(400).json({ message: "Stock no puede ser negativo." });

        const products = await coleccion();
        const existe = await products.findOne({ name });
        if (existe) return res.status(409).json({ message: "Ya existe un producto con dicho nombre." });

        const createdAt = new Date();
        const result = await products.insertOne({ name, description, price, stock, createdAt });

        res.status(201).json({ _id: result.insertedId, name, description, price, stock, createdAt });
    } catch (err) {
        res.status(500).json({ message:err});
    }
});

export default router;
