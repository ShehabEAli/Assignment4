const { randomUUID } = require('node:crypto');
const express = require('express');
const app = express();
const fs = require('node:fs/promises');
const path = require('node:path');
const filePath = path.resolve("./users.json");
let port = 3000;

async function readUsersFile() {
    try {
        const content = await fs.readFile(filePath, 'utf-8');
        const parsed = JSON.parse(content);
        return Array.isArray(parsed) ? parsed : []; //To insure that the returned value is array
        // return parsed;
    }
    catch (err) {
        return [];
    }
}
let users = 0;
app.use(express.json());

app.get('/user', async (req, res, next) => {
    users = await readUsersFile();
    res.send(users);
})


app.get('/user/filter', async (req, res, next) => {
    users = await readUsersFile();
    const account = users.filter(user => user.age >= req.query.minAge)
    return res.status(200).json({ account })
})

app.get("/user/getByName", async (req, res, next) => {
    users = await readUsersFile();
    const account = users.filter(user => user.name == req.query.getByName)
    return res.status(200).json({ message: "Done", account })
})

app.get("/user/:id", async (req, res, next) => {
    users = await readUsersFile();
    const account = users.find(user => {
        return user.id == req.params.id
    })
    if(account)
    {
        return res.status(200).json({message:"Done", account })
    }
    else{
        return res.status(404).json({message:"User Id Not exist"})
    }
})

app.delete("/user{/:id}", async (req, res, next) => {
    users = await readUsersFile();
    const newUsers = users.filter(user => user.id != req.params.id)
    if (newUsers.length === users.length) {
        res.send({message:"User ID not found"});
    }
    else {
        fs.writeFile(filePath, JSON.stringify(newUsers, null, 2));
        res.send({message:"User Deleted Successfully"});
    }
})

app.patch("/user/:id", async (req, res, next) => {
    users = await readUsersFile();
    const { name, age, password } = req.body;
    const checkIdExist = users.find(user => {
        if (req.params.id == user.id) {
            user.name = name;
            user.age = age;
            user.password = password;
            fs.writeFile(filePath, JSON.stringify(users, null, 2));
            return user;
        }
    })
    if (checkIdExist) {
        res.send({message: "User Data Updated Successfully"});
    }
    else {
        res.send({message:"User ID not found"});

    }
})

app.post('/user', async (req, res, next) => {
    const { name, age, email, password } = req.body;
    let users = await readUsersFile();
    const checkUserExist = users.find(user => {
        return user.email === email;
    })
    if (checkUserExist) {
        res.send({message:"User already Exist"});
    }
    else {
        users.push({ id: randomUUID(), name, age, email, password });
        await fs.writeFile(filePath, JSON.stringify(users, null, 2));
        res.send("User Added Successfully");
    }
})


app.listen(port, () => {
    console.log(`Server is running on port ${port} ...🚀🚀`);
})