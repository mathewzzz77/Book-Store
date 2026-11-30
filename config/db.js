const mongoose= require('mongoose')

const connectionString= process.env.dbConnection

mongoose.connect(connectionString) . then(res=>{
console.log("MongoDB Database connected to bookstore server");

}) . catch(error=>{
console.log("connection failed",error);

})