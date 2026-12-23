const dotenv = require("dotenv")
dotenv.config()
const app = require("./src/app")
const connectToDb = require("./src/config/db")

connectToDb()


app.listen(3000,()=>{
    console.log("server is listening on port 3000")
})   