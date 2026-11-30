const express = require('express')
const userController = require('../controllers/userController')
const authMiddleware = require('../middleWare/authMiddleware')
const adminMiddleware = require('../middleWare/adminMiddleware')
const multer = require('multer')
const multerMiddleware = require('../middleWare/multerMiddleware')
const booksController = require('../controllers/booksController')

const router = new express. Router()
//register route
router .post('/register' , userController.registerController)
//login route
router .post('/login' , userController.loginController)
//google login route
router .post('/google-login' , userController.googleLoginController)
//authorization route
//edit user profile route
router .put(['/edit-user/:id', '/edit-profile/:id'], authMiddleware, multerMiddleware.single('profilePic'), userController.editProfileController)

//add book route
router.post(['/book', '/books'], authMiddleware, multerMiddleware.array('uploadImages', 3), booksController.addBookController)
router.post('/books-ai', authMiddleware, booksController.generateBooksAIController)
//home books route
router.get('/home-books', booksController.getHomeBooksController)
//all books route
router.get('/all-books',authMiddleware,booksController.getBooksPageController)

//user-books route
router.get('/user-books',authMiddleware,booksController.userUploadController)
//purchased books route
router.get(['/bought-books', '/user-purchased-books'],authMiddleware,booksController.userBoughtController)
//remove book route
router.delete('/remove-book/:id',authMiddleware,booksController.removeBookController)

//view book route
router.get('/books/:id',authMiddleware,booksController.viewBookController)

//admin routes
    //edit user route
    router.put('/profile/:id',adminMiddleware, multerMiddleware.single('profilePic'), userController.editProfileController)

    //all books
router.get('/books-list',adminMiddleware,booksController.getAllBooksController)

//all users

router.get('/users-list',adminMiddleware,userController.getAllUsersController)

//update status
router.put('/status/:id',adminMiddleware,booksController.updateBookStatusController)
//book payment route
router.post('/books/:id/buy',authMiddleware,booksController.bookPaymentController)



module.exports= router