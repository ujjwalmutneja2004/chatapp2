const mongoose = require("mongoose");
const bcrypt=require('bcryptjs')
const userSchema = mongoose.Schema(
    {
    name: { type: String, required: true },
    email: { type: String, required: true ,unique: true },
    password: { type: String, required: true },
        pic: {
            type: String, default: "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg", 
    },
    isGuest: { type: Boolean, default: false },
    // MongoDB TTL index: auto-deletes guest accounts once expiresAt passes (normal users omit this field)
    expiresAt: { type: Date, index: { expires: 0 } },
 },{ timestamp:true});


userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
}

//.pre measn before saving and next is middleware
userSchema.pre("save", async function (next) {
    if (!this.isModified) {
        next();
    }
   
    //encryption
    //generate salt of 10
    const salt = await bcrypt.genSalt(10);
    this.password= await bcrypt.hash(this.password,salt) 
});

const User = mongoose.model("User", userSchema);
module.exports = User;