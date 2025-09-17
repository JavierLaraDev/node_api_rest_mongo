const express = require('express');
const router = express.Router();
const Book=require('../models/book.model');


//MIDLEWARE 
//PARA TOMAR UN SOLO LIBRO
const getBook = async (req, res, next) => {
    let book;
    const { id } = req.params;
    //chequeara si es un id valido
    if (!id.match(/^[0-9a-fA-F]{24}$/)) { //si no machea con el formato de id de mongodb
        // /^[0-9a-fA-F]{24}$/ exprecion regular para validar id de mongo
        return res.status(400).json({ 
            message: 'ID de libro no válido' 
        });
    }

    try {
        book = await Book.findById(id);//busca por id en la base de datos y guarda en book
        if(!book){
            return res.status(404).json({ 
                message: 'No se encuentra el libro' 
            });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }

    res.book = book; //guardamos el libro en res.book para usarlo en las siguientes rutas
    next(); //pasar al siguiente middleware o ruta
}
//obtener todos los libros [GET ALL]
router.get('/', async (req,res)=>{
    try {
        const books = await Book.find(); //BUSCA LOS LIBROS CON FIND Y SE GUARDA EN LA VARIABLE BOOKS
        console.log('GET ALL', books)
        if (books.length === 0) {
            return res.status(204).json([]); // No Content
        } else {
            // res.json(books);//RESPONDE EN FORMATO JSON
             res.json(books);
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

//obtener un libro por id [GET ONE] get individual
router.get('/:id', getBook, (req,res)=>{
    res.json(res.book); //res.book viene del middleware getBook
});

//actualizar un libro [PUT]
router.put('/:id', getBook, async (req,res)=>{
  try {
    const book = res.book; //res.book viene del middleware getBook osea el libro que se encontro
    book.title = req.body.title || book.title; //si no viene title en el body, se queda con el title que ya tiene
    book.author = req.body.author || book.author;
    book.genre = req.body.genre || book.genre;
    book.publication_date = req.body.publication_date || book.publication_date;

    const updatedBook = await book.save(); //guardamos los cambios en la base de datos
    res.json(updatedBook); //respondemos con el libro actualizado
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

//PATCH - actualizar parcialmente un libro
router.patch('/:id', getBook, async (req,res)=>{
    if (!req.body.title && !req.body.author && !req.body.genre && !req.body.publication_date) {
       return res.status(400).json({ message: 'Al menos uno de estos campos debe ser enviado: title, author, genre, publication_date' });
    } 
  try {
    const book = res.book; //res.book viene del middleware getBook osea el libro que se encontro
    book.title = req.body.title || book.title; //si no viene title en el body, se queda con el title que ya tiene
    book.author = req.body.author || book.author;
    book.genre = req.body.genre || book.genre;
    book.publication_date = req.body.publication_date || book.publication_date;

    const updatedBook = await book.save(); //guardamos los cambios en la base de datos
    res.json(updatedBook); //respondemos con el libro actualizado
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

//crear un nuevo libro (nuevo recurso) [POST]
router.post('/', async (req,res)=>{
    const {title,author,genre,publication_date}=req?.body; //desestructuramos el body
    if(!title || !author || !genre || !publication_date){
        return res.status(400).json({
            message:'Todos los campos son obligatorios'
        });
    }
    const book = new Book({ //creamos una nueva instancia del modelo Book
        title, // ES COMO DECIR title:title
        author,
        genre,
        publication_date
    });
    try {
        const newBook = await book.save(); //guardamos el libro en la base de datos
        console.log(newBook);
        res.status(201).json(newBook); //201 recurso creado
    } catch (error) {
        res.status(400).json({
            message:error.message
        });
    }
});

router.delete('/:id', getBook, async (req,res)=>{
    try {
        const book = res.book; //res.book viene del middleware getBook osea el libro que se encontro
        await book.deleteOne({
            _id: book._id
        }); //eliminamos el libro
        res.json({ message: `El libro ${book.title} ha sido eliminado` });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;