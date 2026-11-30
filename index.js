require('dotenv').config();
const dns = require('node:dns');
const dnsServers = process.env.MONGODB_DNS_SERVERS;
if (dnsServers) {
    dns.setServers(dnsServers.split(',').map(server => server.trim()));
}
const express = require('express');
const cors = require('cors');
const router = require('./Routes/route');
require('./config/db');


const bookServer= express();


bookServer.use(cors());

// middleware that only parses json and only looks at requests where the Content-Type header matches the type option.
bookServer.use(express.json())

//use router
bookServer.use(router);

bookServer.use('/uploads', express.static('./uploads'))


const PORT=process.env.PORT

bookServer.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`);

})

bookServer.get('/',(req,res)=>{
    res.status(200).send('<h1 style="color: blue;">Book Server is running</h1>');
})

bookServer.post('/',(req,res)=>{
    res.status(200).send('post request')
})