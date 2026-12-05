import express from 'express'
import { MongoClient, ObjectId } from 'mongodb';
import cors from 'cors'
import 'dotenv/config'

const app = express()
const PORT = 8000

// middlewares
app.use(cors())
app.use(express.json())


const client = new MongoClient(process.env.MONGODB_URI);

// connect mongodb
export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}

// database & collection
const mongoClient = await connectToMongoDB()
const db = mongoClient.db("booknook")
const bookCollection = db.collection("books")

// test
app.get('/', (req, res) => {
  res.send({ message: `Server is running fine!` })
})

// add a new book
app.post("/books", async (req, res) => {
  const data = req.body;
  const result = await bookCollection.insertOne(data);
  res.send(result);
});

// get all books
app.get("/books", async (req, res) => {
  const result = await bookCollection.find().toArray();
  res.send(result);
});

// start server
app.listen(PORT, () => {
  console.log(`server is runnig at ${PORT}`);
})