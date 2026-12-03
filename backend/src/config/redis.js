// const { createClient }  = require('redis');

// const redisClient = createClient({
//     username: 'default',
//     password: process.env.REDIS_PASS,
//     socket: {
//         host: 'redis-19934.c212.ap-south-1-1.ec2.redns.redis-cloud.com',
//         port: 19934,
        
//     }
// });
// console.log(process.env.REDIS_PASS);

// module.exports = redisClient;


const { createClient } =require ('redis');

const redisClient = createClient({
    username: 'default',
    password: process.env.REDIS_PASS,
    socket: {
        host: 'redis-11912.crce263.ap-south-1-1.ec2.cloud.redislabs.com',
        port: 11912
    }
});

module.exports=redisClient;