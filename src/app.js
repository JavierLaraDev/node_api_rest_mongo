const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const {config} = require('dotenv');
config();

const bookRoutes = require('./routes/book.routes');

//usamos express para los midlewars
const app = express();
//debo instalar body-parser para poder leer el body de las peticiones
//usamos un midleware
app.use(bodyParser.json()); //para parsear el body en formato json

//aqui conectamos a la base de datos
mongoose.connect(process.env.MONGO_URL,{dbName: process.env.MONGO_DB_NAME})

const db = mongoose.connection;

app.use('/books',bookRoutes); //rutas para libros, si es /books va a buscar todos los libros


const port= process.env.PORT || 3000;

app.listen(port,()=>{
    console.log('servidor iniciado en el puerto '+port);
})