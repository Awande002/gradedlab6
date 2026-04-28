const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();

app.use(express.urlencoded({ extended: true }));
app.get("/", (req, res) => {
  const filePath = path.join(__dirname, "protectaccess.html");

fs.readFile(filePath, "utf-8", (err, data) => {
  if (err){
      return res.status(500).send("Error loading form");
  }
  res.send(data);
  });
});
//post method
app.post("/protectaccess", (req, res) => {
  const { name, pw, IDnumber } = req.body;

  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{10,}$/;
  const idRegex = /^(\d{12}|\d{3}(-\d{3}){3})$/;

  const validName = name && name.trim().length > 0 && !/^\d+$/.test(name);
  const validPassword = pw && passwordRegex.test(pw);
  const validID = IDnumber && !/\./.test(IDnumber) && idRegex.test(IDnumber);

  let heading = "";
  let color = "";

  if (!validName || !validPassword || !validID) {
    heading = "Access Denied! Invalid data";
    color = "red";
  } else {
    heading = "Successful";
    color = "green";
  }
  const maskedPassword = pw.replace(/./g, "*")
  const cleanID = IDnumber.replace(/[-.]/g, "")
  let txtContent = "";
  try {
    txtContent = fs.readFileSync("accessresults.txt", "utf-8");
  } catch {
    txtContent = "";
  }
  fs.writeFile("accessresults.txt",`${heading}\n${name}, ${maskedPassword}, ${cleanID}`,(err) => {
      if (err){
        console.log("Error", err)};
    }
  )
  res.send(`
    <html>
    <body 
      <h1 style="color:${color}">${heading}</h1>
      <p>
        ${name}, ${maskedPassword}, ${cleanID}
      </p>
    </body>
    </html>
  `);
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});