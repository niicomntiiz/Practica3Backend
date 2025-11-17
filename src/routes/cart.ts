import { Router } from "express";
import { ObjectId } from "mongodb";
import { getDB } from "../mongo";
import jwt from "jsonwebtoken";
import { Product } from "./products";

const router = Router();
const SECRET = process.env.SECRET;

type Cart = {
    _id?: ObjectId,
    userId: ObjectId,
    items: { productId: ObjectId, quantity: number }[]
};

const coleccionCarts = () => getDB().collection<Cart>("Carts");
const coleccionProducts = () => getDB().collection<Product>("Products");

const authMiddleware = (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "Token inválido" });

    const token = authHeader.split(" ")[1];
    try {
        const payload = jwt.verify(token, SECRET as string);
        req.user = payload;
        next();
    } catch(err) {
        return res.status(401).json({ message:err});
    }
};

router.put("/add", authMiddleware, async (req: any, res) => {
    try {
        const { productId, quantity } = req.body;
        if (!productId || !quantity || quantity <= 0 || !Number.isInteger(quantity)) {
            return res.status(400).json({ message: "Datos inválidos" });
        }

        const products = await coleccionProducts();
        const product = await products.findOne({ _id: new ObjectId(productId) });
        if (!product) return res.status(404).json({ message: "Product not found" });
        if (product.stock < quantity) return res.status(400).json({ message: "Insufficient stock" });

        const carts = await coleccionCarts();
        let cart = await carts.findOne({ userId: new ObjectId(req.user.id) });

        if (!cart) {
            const newCart: Cart = {
                userId: new ObjectId(req.user.id),
                items: [{ productId: new ObjectId(productId), quantity }]
            };
            const result = await carts.insertOne(newCart);
            cart = { ...newCart, _id: result.insertedId };
        } else {
            const itemIndex = cart.items.findIndex(i => i.productId.toString() === productId);
            if (itemIndex > -1) {
                cart.items[itemIndex].quantity += quantity;
            } else {
                cart.items.push({ productId: new ObjectId(productId), quantity });
            }
            await carts.updateOne({ _id: cart._id }, { $set: { items: cart.items } });
        }

        res.status(200).json(cart);
    } catch(err) {
        res.status(500).json({ message:err});
    }
});

router.get("", authMiddleware, async (req: any, res) => {
    try {
        const carts = await coleccionCarts();
        const cart = await carts.findOne({ userId: new ObjectId(req.user.id) });
        if (!cart) return res.status(200).json({ items: [] });
        res.status(200).json(cart);
    } catch(err){
        res.status(500).json({ message:err});
    }
});

export default router;
