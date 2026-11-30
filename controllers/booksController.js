
const books = require('../model/bookModel')
const stripe = require('stripe')(process.env.SRIPE_SK)
const { GoogleGenerativeAI } = require('@google/generative-ai')
// addBookController
exports.addBookController = async (req, res) => {
    console.log("inside add books controller");
    //get book details from req body
    const { title, author, pages, imageURL, price, discountPrice, abstract, publisher, isbn, language, category } = req.body
    const uploadImages = req.files.map(item => item.filename)
    const sellerMail = req.payload
    console.log(title, author, pages, imageURL, price, discountPrice, abstract, publisher, isbn, language, category,
        uploadImages, sellerMail);


    try {
        //find existing book
        const existingBook = await books.findOne({ title, sellerMail })
        if (existingBook) {
            //iif found-operation failed
            res.status(409).json("book already exists...operation failed")
        } else {
            //add book to database
            const newBook = await books.create({
                title, author, pages, imageURL, price, discountPrice, abstract, publisher, isbn, language, category, uploadImages, sellerMail
            })
            res.status(200).json(newBook)
        }
    } catch (error) {
        res.status(405).json("error")
    }
}

//getHomeBooksController
exports.getHomeBooksController = async (req, res) => {
    console.log("inside get home books controller");
    const homeBooks = await books.find().sort({ _id: -1 }).limit(3)
    res.status(200).json(homeBooks)

}


//getBooksPageController
exports.getBooksPageController = async (req, res) => {
    console.log("inside get books page controller");
    const loginUserMail = req.payload
    const allBooks = await books.find({ sellerMail: { $ne: loginUserMail } })
    res.status(200).json(allBooks)
}

//viewBookController
exports.viewBookController = async (req, res) => {
    console.log("inside view book controller");
    try {
        const book = await books.findById(req.params.id)
        if (!book) {
            return res.status(404).json("Book not found")
        }
        res.status(200).json(book)
    } catch (error) {
        res.status(404).json("Invalid book id")
    }
}

//get userUpload controller
exports.userUploadController = async (req, res) => {
    console.log("inside get user upload controller");
    const loginUserMail = req.payload
    const userUploadBooks = await books.find({ sellerMail: loginUserMail })
    res.status(200).json(userUploadBooks)
}

//userBought books controller
exports.userBoughtController = async (req, res) => {
    console.log("inside get user bought controller");
    const buyerMail = req.payload
    const userPurchasedBooks = await books.find({ buyerMail })
    res.status(200).json(userPurchasedBooks)
}

//remove book controller
exports.removeBookController = async (req, res) => {
    console.log("inside remove book controller");
    const loginUserMail = req.payload
    const { id } = req.params
    const removedBook = await books.findOneAndDelete({ _id: id })
    res.status(200).json(removedBook)
}

//get single book to view
exports.viewBookController = async (req, res) => {
    console.log("Inside viewBookController");
    const { id } = req.params
    const bookDetails = await books.findById({ _id: id })
    res.status(200).json(bookDetails)

}

// getAllBooksController

exports.getAllBooksController = async (req, res) => {
    console.log("Inside get All Books Controller");
    const allBooks = await books.find()
    res.status(200).json(allBooks)
}

//updateBookStatusController

exports.updateBookStatusController = async (req, res) => {
    console.log("Inside update Books status Controller");
    const { id } = req.params
    const updateBooks = await books.findById({_id:id})
    if (!updateBooks) {
        return res.status(404).json("Book not found")
    }
    updateBooks.status='approved'
    await updateBooks.save()
    res.status(200).json(updateBooks)
}


//bookPaymentController
exports.bookPaymentController=async(req,res)=>{
    console.log("Inside book PaymentController");
    const buyerMail=req.payload
    const {id}=req.params
    const bookDetails=await books.findById(id)
    if (!bookDetails) {
        return res.status(404).json("Book not found")
    }
    bookDetails.status='sold'
    bookDetails.buyerMail=buyerMail
    

//checkout session controller

const line_items = [{
    price_data: {
        currency: 'usd',
        product_data: {
            name: bookDetails.title,
            // description: `${bookDetails.author},${bookDetails.publisher}`,
            // images: bookDetails.uploadImages,
            // metadata: {
            //     title: bookDetails.title,author: bookDetails.author, price: bookDetails.discountPrice
            // }
        },
        unit_amount: Math.round(bookDetails.discountPrice * 100)
    },
    quantity: 1
}]

const session = await stripe. checkout.sessions.create({
success_url: 'http://localhost:5173/payment-success',
cancel_url: 'http://localhost:5173/payment-failed',
line_items,
mode: 'payment',
payment_method_types:['card']
});
session.url && await bookDetails.save()
res.status(200).json({checkOut:session.url})
}

//get book details using gemini ai api
exports.generateBooksAIController=async(req,res)=>{
    console.log("Inside generateBooksAIController");
    const genAI=new GoogleGenerativeAI(process.env.GEMINI_AI)


    const {title}=req.body

    const model=genAI.getGenerativeModel({
        model:"gemini-2.5-flash"
    })

    const result=await model.generateContent(`Give me a short abstract of the book ${title} `)
    console.log(result.response);
    const reply=result.response
    res.status(200).json({
        success:true,
        user:title,
        //reply
        content:reply.candidates[0].content.parts[0].text
    })
}

