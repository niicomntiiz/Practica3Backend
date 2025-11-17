import { Router } from "express";
import { ObjectId } from "mongodb";
import { getDB } from "../mongo";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const router = Router();
const SECRET = process.env.SECRET;

type User = {
    _id?: ObjectId,
    username: string,
    email: string,
    passwordHash: string,
    createdAt?: Date
};

const coleccion = () => getDB().collection<User>("Users");

router.post("/register", async (req, res) => {
    try {
        const { username, email, password } = req.body;
        if (!username || !email || !password) {
            return res.status(400).json({ message: "Faltan campos obligatorios." });
        }

        const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailValido.test(email)) {
            return res.status(400).json({ message: "El email no tiene un formato válido." });
        }

        const users = await coleccion();

        const existingEmail = await users.findOne({ email });
        const existingUsername = await users.findOne({ username });

        if (existingUsername) return res.status(409).json({ message: "Ya existe un usuario con dicho nombre de usuario." });
        if (existingEmail) return res.status(409).json({ message: "Ya existe un usuario con dicho email." });

        const passwordHash = await bcrypt.hash(password, 10);
        const createdAt = new Date();

        await users.insertOne({ username, email, passwordHash, createdAt });

        res.status(201).json({ message: "Usuario creado." });
    } catch (err) {
        res.status(500).json({ message:err});
    }
});

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Faltan campos obligatorios." });
        }

        const users = await coleccion();
        const user = await users.findOne({ email });

        if (!user) return res.status(404).json({ message: "No existe ningún usuario con dicho email." });

        const passwordCorrecta = await bcrypt.compare(password, user.passwordHash);
        if (!passwordCorrecta) return res.status(401).json({ message: "Contraseña incorrecta." });

        const token = jwt.sign({ id: user._id?.toString(), email: user.email }, SECRET as string, { expiresIn: "1h" });

        res.status(200).json({ token });
    } catch (err) {
        res.status(500).json({ message:err});
    }
});

export default router;