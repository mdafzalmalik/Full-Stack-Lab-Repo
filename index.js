const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOveride = require("method-override");
const { v4: uuidv4 } = require("uuid");


app.use(methodOveride("_method"));
app.use(express.urlencoded({ extended: true }))
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));


mongoose.connect("mongodb://127.0.0.1:27017/prac_app")
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => console.log("MongoDB connection error:", err));


const userSchema = new mongoose.Schema({
    _id: String,
    username: { type: String, unique: true },
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true }
});

const User = mongoose.model("User", userSchema);

app.get('/', async (req, res) => {
    try {
        const count = await User.countDocuments();
        res.render("home.ejs", { count });
    } catch (err) {
        console.log(err);
        res.send("Some error in DB");
    }
});

app.get("/users", async (req, res) => {
    try {
        const allUser = await User.find();
        res.render("users.ejs", { allUser });
    } catch (err) {
        console.log(err);
        res.send("Some error in DB");
    }
});

app.get("/users/:id/edit", async (req, res) => {
    let { id } = req.params;
    try {
        const user = await User.findById(id);
        res.render("edit.ejs", { user });
    } catch (err) {
        console.log(err);
        res.send("Some error in DB");
    }
});

app.patch("/users/:id", async (req, res) => {
    let { id } = req.params;
    let { username: newUsername, password: formPass } = req.body;
    try {
        const user = await User.findById(id);
        if (formPass != user.password) {
            return res.send("Incorrect Password");
        } else {
            await User.findByIdAndUpdate(id, { username: newUsername });
            res.redirect("/users");
        }
    } catch (err) {
        console.log(err);
        res.send("Some error in DB");
    }
});

app.get("/newuser", (req, res) => {
    res.render("new.ejs");
});


app.put("/newuser", async (req, res) => {
    let id = uuidv4();
    let { username, email, password } = req.body;
    try {
        const newUser = new User({ _id: id, username, email, password });
        await newUser.save();
        res.redirect("/users");
    } catch (err) {
        console.log(err);
        res.send("Some error in DB");
    }
});

app.get("/users/:id/delete", async (req, res) => {
    let { id } = req.params;
    try {
        const user = await User.findById(id);
        res.render("delete.ejs", { user });
    } catch (err) {
        console.log(err);
        res.send("Some error in DB");
    }
});

// delete user
app.delete("/users/:id", async (req, res) => {
    let { id } = req.params;
    let { password: formPass } = req.body;
    try {
        const user = await User.findById(id);
        if (formPass != user.password) {
            return res.send("Incorrect Password");
        } else {
            await User.findByIdAndDelete(id);
            res.redirect("/users");
        }
    } catch (err) {
        console.log(err);
        res.send("Some error in DB");
    }
});

app.listen(8080, () => {
    console.log("server is running at port 8080");
});

