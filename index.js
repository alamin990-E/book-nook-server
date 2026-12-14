import express from "express";
import { MongoClient, ObjectId } from "mongodb";
import cors from "cors";
import "dotenv/config";
import { createRemoteJWKSet, jwtVerify } from "jose";

const app = express();
const PORT = 8000;

// middlewares
app.use(cors());
app.use(express.json());

const client = new MongoClient(process.env.MONGODB_URI);

// connect mongodb
export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
    throw err;
  }
}

// database & collection
const mongoClient = await connectToMongoDB();
const db = mongoClient.db("booknook");
const bookCollection = db.collection("books");
const borrowsCollection = db.collection("borrows");

const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).send({ message: "Unauthorized" });
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).send({ message: "Unauthorized" });
  }

  const JWKS = createRemoteJWKSet(
    new URL(`${process.env.CLIENT_URL}/api/auth/jwks`),
  );

  try {
    const { payload } = await jwtVerify(token, JWKS);
    req.user = payload;
    next();
  } catch (error) {
    return res.status(401).send({ message: "Unauthorized" });
  }
};

// test
app.get("/", (req, res) => {
  res.send({ message: `Server is running fine!` });
});

// Add a new book api
app.post("/books", verifyToken, async (req, res) => {
  try {
    const data = req.body;
    data.addedbyEmail = req.user.email;

    const result = await bookCollection.insertOne(data);
    res.send(result);
  } catch (error) {
    res.send({ message: "Failed to add book" });
  }
});

//Get All books , New arraivel 6 books and My book api
app.get("/books", async (req, res) => {
  try {
    const limit = Number(req.query.limit);

    const shortedBooks = bookCollection.find().sort({ _id: -1 });

    const result = limit
      ? await shortedBooks.limit(limit).toArray()
      : await shortedBooks.toArray();

    res.send(result);
  } catch (error) {
    res.send({ message: "Failed to fetch books" });
  }
});

// Get single book api
app.get("/books/:id", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await bookCollection.findOne({ _id: new ObjectId(id) });

    if (!result) {
      return res.send({ message: "Book not found" });
    }

    res.send(result);
  } catch (error) {
    res.send({ message: "Failed to fetch book" });
  }
});

// Add a new borrow api
app.post("/borrows", verifyToken, async (req, res) => {
  try {
    const borrowData = req.body;
    borrowData.addedbyEmail = req.user.email;

    // Find the book by ID
    const book = await bookCollection.findOne({
      _id: new ObjectId(borrowData.bookId),
    });

    if (!book) {
      return res.send({ message: "Book not found" });
    }

    // user already borrowed book
    const alreadyBorrowed = await borrowsCollection.findOne({
      bookId: borrowData.bookId,
      userEmail: borrowData.userEmail,
    });

    if (alreadyBorrowed) {
      return res.send({ message: "You Already Borrowed This Book" });
    }

    // Check available
    if ((book.totalCopies ?? 0) < 1) {
      return res.send({ message: "This Book is not Available" });
    }

    const result = await borrowsCollection.insertOne(borrowData);

    // Decrease book
    await bookCollection.updateOne(
      { _id: book._id },
      { $inc: { totalCopies: -1 } },
    );

    res.send(result);
  } catch (error) {
    res.send({ message: "Failed to borrow book" });
  }
});

// Get all borrows api
app.get("/borrows", verifyToken, async (req, res) => {
  try {
    const email = req.user.email;

    const result = await borrowsCollection
      .find({ userEmail: email })
      .sort({ _id: -1 })
      .toArray();
    res.send(result);
  } catch (error) {
    res.send({ message: "Failed to fetch borrows" });
  }
});

// Return a book api
app.delete("/borrows/:id", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;

    const borrowRecord = await borrowsCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!borrowRecord) {
      return res.send({ message: "Borrow record not found" });
    }

    const result = await borrowsCollection.deleteOne({
      _id: new ObjectId(id),
    });

    if (borrowRecord.bookId) {
      await bookCollection.updateOne(
        { _id: new ObjectId(borrowRecord.bookId) },
        { $inc: { totalCopies: 1 } },
      );
    }

    res.send(result);
  } catch (error) {
    res.send({ message: "Failed to return book" });
  }
});

// update book api
app.patch("/books/:id", verifyToken, async (req, res) => {
  try {
    const book = req.body;
    const { id } = req.params;

    const result = await bookCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: book },
    );

    res.send(result);
  } catch (error) {
    res.send({ message: "Failed to update book" });
  }
});

// Delete book api
app.delete("/books/:id", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await bookCollection.deleteOne({
      _id: new ObjectId(id),
    });

    res.send(result);
  } catch (error) {
    res.send({ message: "Failed to delete book" });
  }
});

// start server
app.listen(PORT, () => {
  console.log(`server is runnig at ${PORT}`);
});

export default app;