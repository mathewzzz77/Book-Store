const users = require('../model/userModel')
const bCrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

//register 


exports.registerController = async (req, res) => {
    console.log("inside register controller");
    const { username, email, password } = req.body

    try {
        const existingUser = await users.findOne({ email })
        if (existingUser) {
            res.status(409).json("User already exists")
        } else {
            let encryptedPassword = await bCrypt.hash(password, 10)
            const newUser = await users.create({
                username, email, password: encryptedPassword
            })
            res.status(201).json(newUser)
        }


    } catch (err) {
        res.status(405).json("error")
    }
}


// loginController
exports.loginController = async (req, res) => {
    console.log("inside login controller");
    const { email, password } = req.body
    try {
        const existingUser = await users.findOne({ email })
        if (existingUser) {
            const isPasswordMatch = await bCrypt.compare(password, existingUser.password)
            if (isPasswordMatch) {
                const token = jwt.sign({ userMail: email, role: existingUser.role }, process.env.jwtSecret)
                res.status(200).json({ user: existingUser, token })
            } else {
                res.status(409).json("invalid password")
            }

        } else {
            res.status(409).json("invalid email")
        }
    } catch (err) {
        res.status(405).json("error")
    }
}


//google login controller
exports.googleLoginController = async (req, res) => {
    console.log("inside google login controller");
    const { email, username, picture, password } = req.body
    try {
        const existingUser = await users.findOne({ email })
        if (existingUser) {
            const token = jwt.sign({ userMail: email, role: existingUser.role }, process.env.jwtSecret)
            res.status(200).json({ user: existingUser, token })
        } else {
            let encryptedPassword = await bCrypt.hash(password, 10)
            const newUser = await users.create({
                username, email, password: encryptedPassword, profilePic: picture
            })
            const token = jwt.sign({ userMail: email, role: newUser.role }, process.env.jwtSecret)
            res.status(201).json({ user: newUser, token })
        }
    } catch (err) {
        res.status(405).json("error")
    }

}

exports.editProfileController = async (req, res) => {
    console.log("inside edit user controller");
    console.log(req.body);
    console.log(req.payload);
    console.log(req.file);
    console.log(req.params);
    const { username, password, profilePic, bio, role } = req.body
    let encryptedPassword = await bCrypt.hash(password, 10)
    const updatePicture = req.file ? req.file.filename : profilePic

    try {

        const updateUser = await users.findOneAndUpdate({ _id: req.params.id, email: req.payload }, { username, password: encryptedPassword, profilePic: updatePicture, bio, role }, { new: true })

        res.status(200).json("updated user profile successfully")

    } catch (err) {
        res.status(405).json("error")
    }
}

//getAllUserController

    exports.getAllUsersController=async(req,res)=>{
        console.log("Inside get all users Controller");

        const allUsers=await users.find()
        res.status(200).json(allUsers)
    }