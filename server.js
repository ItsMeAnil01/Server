const express = require("express");
const axios = require("axios");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const KEY_FILE = path.join(__dirname, "key.json");

function getKey() {
  if (!fs.existsSync(KEY_FILE)) return null;
  return JSON.parse(fs.readFileSync(KEY_FILE)).key;
}

function setKey(k) {
  fs.writeFileSync(KEY_FILE, JSON.stringify({ key: k }));
}

/*************** ADMIN PANEL ***************/
app.get("/admin", (req,res)=>{
  res.send(`
    <h2>Gemini API Key</h2>
    <form method="POST">
      <input name="key" style="width:400px" placeholder="Paste Gemini API Key" />
      <button>Save</button>
    </form>
  `);
});

app.post("/admin", (req,res)=>{
  setKey(req.body.key);
  res.send("Key Updated. <a href='/admin'>Go back</a>");
});

/*************** AI ENDPOINT ***************/
app.post("/ask", async (req,res)=>{
  try {
    const key = getKey();
    if(!key) return res.status(500).send("No API key");

    const r = await axios.post(
      "https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=" + key,
      { contents:[{ parts:[{ text:req.body.q }] }] }
    );

    res.send(r.data.candidates[0].content.parts[0].text);
  } catch {
    res.status(500).send("Gemini error");
  }
});

app.listen(3000);
