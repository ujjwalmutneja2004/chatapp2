const asyncHandler = require("express-async-handler")
const Chat = require("../models/chatModel");
const User = require("../models/userModel");
const Message = require("../models/messageModel");
const axios = require('axios');


//one to one chat
const accessChat = asyncHandler(async (req, res) => {
    const { userId } = req.body;

    if (!userId) {
        console.log("UserId param not sent with request");
        return res.status(400).send({ message: "UserId parameter is required" });
    }

    // Check if chat already exists
    var isChat = await Chat.find({
        isGroupChat: false,
        $and: [
            //current user logged in and the user id that we are provided with
            //see req contain logged in user so req.user id means logged in user
            { users: { $elemMatch: { $eq: req.user._id } } },
            { users: { $elemMatch: { $eq: userId } } },
        ],
        //populate with all info except password
        //populate user array just remove password
    }).populate("users", "-password").populate("latestMessage");

    //popultae sender field
    isChat = await User.populate(isChat, {
        path: "latestMessage.sender",
        select: "name pic email",
    });

    //one chat can exists once only in mychat section soischat[0]
    if (isChat.length > 0) {
        res.send(isChat[0]);
    } else {
        // Create new chat
        var chatData = {
            chatName: "sender",
            isGroupChat: false,
            //user logged in and user with which we are trying to create chat
            users: [req.user._id, userId],
        };

        try {
            const createdChat = await Chat.create(chatData);
            const FullChat = await Chat.findOne({ _id: createdChat._id }).populate(
                "users", "-password"
            );
            //populate user array above

            res.status(200).send(FullChat);
        } catch (error) {
            res.status(400);
            throw new Error(error.message);
        }
    }
});



// Fetch all chats where this user is involved
const fetchChats = asyncHandler(async (req, res) => {
    try {

        //as req contain login user
        let chats = await Chat.find({ users: { $elemMatch: { $eq: req.user._id } } })
            .populate("users", "-password")         // Populate users field excluding passwords
            .populate("groupAdmin", "-password")    // Populate groupAdmin (Owner)
            .populate("groupAdmins", "-password")   // Populate additional Admins
            .populate("latestMessage")              // Populate latestMessage field
            .sort({ updatedAt: -1 });               // Sort by most recent

        // Populate the sender in the latestMessage
        chats = await User.populate(chats, {
            path: "latestMessage.sender",
            select: "name pic email",
        });
        res.status(200).send(chats);
        // Send the chats document as the response
    } catch (error) {
        console.error("Error fetching chats:", error); // Log the error for debugging
        res.status(400).send({ message: error.message });

    }
});



const createGroupChat = asyncHandler(async (req, res) => {
    if (!req.body.users || !req.body.name) {
        return res.status(400).send({ message: "please fill all fields" });
    }
    //from frontend details will go in stringify format in backend it will parse to amke object
    var users = JSON.parse(req.body.users);

    if (users.length < 2) {
        return res
            .status(400)
            .send("More than 2 users are required ")
    }

    //pushing currentlu login user as well
    users.push(req.user);
    try {
        const groupChat = await Chat.create({
            chatName: req.body.name,
            // this is array
            users: users,
            isGroupChat: true,
            groupAdmin: req.user
        });

        const fullGroupChat = await Chat.findOne({ _id: groupChat._id })
            .populate("users", "-password")
            .populate("groupAdmin", "-password")
            .populate("groupAdmins", "-password")
        res.status(200).json(fullGroupChat);
    } catch (error) {
        res.status(400);
        throw new Error(error.message);
    }

})

const renameGroup = asyncHandler(async (req, res) => {
    const { chatId, chatName } = req.body;

    const updatedChat = await Chat.findByIdAndUpdate(
        chatId,
        {
            //if key value same like below we can write chatName
            chatName: chatName,
        },
        {
            new: true,
        }
    )
        .populate("users", "-password")
        .populate("groupAdmin", "-password")
        .populate("groupAdmins", "-password");

    if (!updatedChat) {
        res.status(404);
        throw new Error("chat not found")
    }
    else {
        res.json(updatedChat);
    }
});

const isOwnerOrAdmin = (chat, userId) => {
    const uid = userId.toString();
    if (chat.groupAdmin && chat.groupAdmin.toString() === uid) return true;
    return (chat.groupAdmins || []).some((a) => a.toString() === uid);
};

const addToGroup = asyncHandler(async (req, res) => {
    const { chatId, userId } = req.body;
    const chat = await Chat.findById(chatId);
    if (!chat) {
        res.status(404);
        throw new Error("Chat Not Found");
    }
    if (!isOwnerOrAdmin(chat, req.user._id)) {
        res.status(403);
        throw new Error("Only group owner or admins can add users");
    }

    const added = await Chat.findByIdAndUpdate(chatId, {
        $addToSet: { users: userId },
    },
        { new: true }
    )
        .populate("users", "-password")
        .populate("groupAdmin", "-password")
        .populate("groupAdmins", "-password")

    res.json(added);
});

const removeFromGroup = asyncHandler(async (req, res) => {
    const { chatId, userId } = req.body;
    const chat = await Chat.findById(chatId);
    if (!chat) {
        res.status(404);
        throw new Error("Chat Not Found");
    }
    const isOwner = chat.groupAdmin && chat.groupAdmin.toString() === req.user._id.toString();
    const isAdmin = isOwnerOrAdmin(chat, req.user._id);
    const isSelf = userId.toString() === req.user._id.toString();

    if (chat.groupAdmin && userId.toString() === chat.groupAdmin.toString() && !isSelf) {
        res.status(403);
        throw new Error("Group owner cannot be removed");
    }
    if (!isAdmin && !isSelf) {
        res.status(403);
        throw new Error("Only group owner or admins can remove other users");
    }
    if (isSelf && isOwner) {
        res.status(400);
        throw new Error("Group owner cannot leave without deleting the group");
    }

    const removed = await Chat.findByIdAndUpdate(
        chatId,
        {
            $pull: { users: userId, groupAdmins: userId }
        },
        { new: true }
    )
        .populate("users", "-password")
        .populate("groupAdmin", "-password")
        .populate("groupAdmins", "-password")

    res.json(removed);
})

const makeGroupAdmin = asyncHandler(async (req, res) => {
    const { chatId, userId } = req.body;
    const chat = await Chat.findById(chatId);
    if (!chat) {
        res.status(404);
        throw new Error("Chat Not Found");
    }
    if (chat.groupAdmin.toString() !== req.user._id.toString()) {
        res.status(403);
        throw new Error("Only group owner can promote members to admin");
    }
    const isMember = chat.users.some((u) => u.toString() === userId.toString());
    if (!isMember) {
        res.status(400);
        throw new Error("User must be a member of the group");
    }

    const updated = await Chat.findByIdAndUpdate(
        chatId,
        { $addToSet: { groupAdmins: userId } },
        { new: true }
    )
        .populate("users", "-password")
        .populate("groupAdmin", "-password")
        .populate("groupAdmins", "-password");

    res.json(updated);
});


const deleteChat = asyncHandler(async (req, res) => {
    const chat = await Chat.findById(req.params.chatId);
    if (!chat) {
        res.status(404);
        throw new Error("Chat Not Found");
    }

    const isMember = chat.users.some((u) => u.toString() === req.user._id.toString());
    if (!isMember) {
        res.status(403);
        throw new Error("Not authorized to delete this chat");
    }

    await Message.deleteMany({ chat: chat._id });
    await Chat.findByIdAndDelete(chat._id);
    res.json({ message: "Chat deleted", chatId: chat._id });
});

module.exports = { accessChat, fetchChats, createGroupChat, renameGroup, addToGroup, removeFromGroup, deleteChat, makeGroupAdmin };
//module.exports = { accessChat, fetchChats};

