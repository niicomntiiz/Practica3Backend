import { Db, MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

let client: MongoClient;
let db: Db;

export const connectToMongoDB = async (): Promise<void> => {
    try{
        const urlMongo = `mongodb+srv://${process.env.MONGO_USER}:${process.env.MONGO_PASSWORD}@${process.env.CLUSTER}.mwb9ctv.mongodb.net/?appName=${process.env.CLUSTER_NAME}`
        client = new MongoClient(urlMongo);
        console.log("🔍 URL de conexión generada:");
        console.log(urlMongo);

        await client.connect();
        db = client.db("BaseEncriptacion");
        console.log("¡Conectado a MongoDB babi!")
    }catch(err){
        console.error("Error al conectar a MongoDB :(", err);
        process.exit(1);
    }
}

export const getDB = () :Db => db;