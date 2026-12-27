import React, { useState, useEffect, useRef } from 'react';
import { ChatState } from '../../Context/ChatProvider';
import { Text, Box, IconButton, Spinner, FormControl, Input, HStack, Image, CloseButton, Popover, PopoverTrigger, PopoverContent, PopoverBody } from '@chakra-ui/react';
import { ArrowBackIcon, AttachmentIcon, ArrowForwardIcon } from '@chakra-ui/icons';
import EmojiPicker from 'emoji-picker-react';
import { getSender, getSenderFull } from '../../config/ChatLogics';
import ProfileModal from '../miscellenous/ProfileModal';
import UpdatedGroupChatModal from '../miscellenous/UpdatedGroupChat';
import axios from 'axios';
import { useToast } from '@chakra-ui/react';
import './styles.css';
import ScrollableChat from './ScrollableChat';
import io from 'socket.io-client';
import Lottie from 'react-lottie'
import animationData from './../../animation/typing.json'
const defaultOptions ={
  loop: true,
  autoplay: true,
  animationData: animationData,
  rendererSSettings: {
    preserveAspectRatio: "xMidYMid slice",
  }
}



const ENDPOINT = process.env.REACT_APP_BASE_URL;
var selectedChatCompare;
let socket;
export const getSocket = () => socket;

const SingleChat = ({ fetchAgain, setFetchAgain }) => {
  const { user, SelectedChat, setSelectedChat, setNotification, setChats } = ChatState();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [socketConnected, setsocketConnected] = useState(false);
  const [typing, setTyping] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [attachment, setAttachment] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const toast = useToast();

  // Fetch messages when SelectedChat changes
  const fetchMessages = async () => {
    if (!SelectedChat) return;

    try {
     // console.log('Fetching messages for chat:', SelectedChat._id);
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      setLoading(true);
      const { data } = await axios.get(
        `${process.env.REACT_APP_BASE_URL}/api/message/${SelectedChat._id}`,
        config
      );

      console.log('Messages fetched:', data);
      // Ensure the chat hasn't changed during the fetch
      if (SelectedChat._id) {
        setMessages(data);  // Update messages for the selected chat
      }
      setLoading(false);
      socket.emit("join chat", SelectedChat._id);
    } catch (error) {
      setLoading(false);
      if (error.response?.data?.accountDeleted) {
        toast({
          title: "Your account is deleted",
          description: "Your guest session expired or account was removed.",
          status: "warning",
          duration: 5000,
          isClosable: true,
          position: "bottom",
        });
        return;
      }
      toast({
        title: 'Error Occurred!',
        description: 'Failed to fetch messages',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'bottom',
      });
    }
  };


  //setup emit karta hai backend ko, sending logged-in user data.
// Backend us user ke _id room me join karwata hai.
// Then backend emits "connected", which is caught by frontend to confirm socket is live.


///It only runs once, right after the component is first rendered on the screen.
  useEffect(() => {
    if (!user?._id) return;
    socket = io(ENDPOINT);
    socket.emit("setup", user);
    socket.on('connected', () => setsocketConnected(true));
    socket.on('typing', () => setIsTyping(true));
    socket.on('stop typing', () => setIsTyping(false));

    return () => {
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id]);

  useEffect(() => {
    fetchMessages();
    selectedChatCompare = SelectedChat;
    // eslint-disable-next-line
  }, [SelectedChat]);

  const updateChatLatestMessage = (newMsg) => {
    setChats((prevChats) => {
      if (!prevChats) return prevChats;
      const exists = prevChats.some((c) => c._id === newMsg.chat._id);
      if (!exists) {
        setFetchAgain((prev) => !prev);
        return prevChats;
      }
      const updated = prevChats.map((c) =>
        c._id === newMsg.chat._id ? { ...c, latestMessage: newMsg } : c
      );
      const target = updated.find((c) => c._id === newMsg.chat._id);
      return [target, ...updated.filter((c) => c._id !== newMsg.chat._id)];
    });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const isImage = file.type.startsWith('image/');
      const resourceType = isImage ? 'image' : 'raw';
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', 'chat app');
      formData.append('cloud_name', 'did5qxthv');

      const res = await fetch(`https://api.cloudinary.com/v1_1/did5qxthv/${resourceType}/upload`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.secure_url) {
        throw new Error(data.error?.message || 'Upload failed');
      }
      setAttachment({
        fileUrl: data.secure_url,
        fileName: file.name,
        fileType: isImage ? 'image' : 'document',
      });
    } catch (error) {
      toast({
        title: 'File upload failed',
        description: error.message || 'Could not upload file',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'bottom',
      });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const sendMessage = async (event) => {
    const isEnter = event?.type === 'keydown' && event.key === 'Enter';
    const isClick = event?.type === 'click';
    if ((isEnter || isClick) && (newMessage.trim() || attachment)) {
      socket.emit('stop typing', SelectedChat._id);
      const messageContent = newMessage;
      const currentAttachment = attachment;
      try {
        const config = {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.token}`,
          },
        };
        setNewMessage('');
        setAttachment(null);
        const { data } = await axios.post(
          `${process.env.REACT_APP_BASE_URL}/api/message`,
          {
            content: messageContent,
            chatId: SelectedChat._id,
            fileUrl: currentAttachment?.fileUrl || '',
            fileName: currentAttachment?.fileName || '',
            fileType: currentAttachment?.fileType || '',
          },
          config
        );

        setMessages((prevMessages) => [...prevMessages, data]);
        updateChatLatestMessage(data);

        if (socketConnected) {
          socket.emit('new message', data);
        }
      } catch (error) {
        toast({
          title: error.response?.data?.accountDeleted ? 'Your account is deleted' : 'Error Occurred!',
          description: error.response?.data?.accountDeleted
            ? 'Your guest session expired or account was removed.'
            : 'Failed to send message',
          status: error.response?.data?.accountDeleted ? 'warning' : 'error',
          duration: 5000,
          isClosable: true,
          position: 'bottom',
        });
      }
    }
  };

  //console.log(notification,"...........")
  useEffect(() => {
    if (!socket) return;

    const handleMessageReceived = (newMessageReceived) => {
      updateChatLatestMessage(newMessageReceived);
      if (!selectedChatCompare || selectedChatCompare._id !== newMessageReceived.chat._id) {
        setNotification((prev) => {
          if (prev.some((n) => n._id === newMessageReceived._id)) return prev;
          return [newMessageReceived, ...prev];
        });
      } else {
        setMessages((prev) => [...prev, newMessageReceived]);
      }
    };

    const handleGroupUpdated = (updatedChat) => {
      setChats((prevChats) => {
        if (!prevChats) return [updatedChat];
        const exists = prevChats.some((c) => c._id === updatedChat._id);
        if (exists) {
          return prevChats.map((c) => (c._id === updatedChat._id ? updatedChat : c));
        }
        return [updatedChat, ...prevChats];
      });
    };

    socket.on("message received", handleMessageReceived);
    socket.on("group updated", handleGroupUpdated);
    return () => {
      socket.off("message received", handleMessageReceived);
      socket.off("group updated", handleGroupUpdated);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id]);
 

  // Handle typing input
  const typingHandler = (e) => {
    setNewMessage(e.target.value);

    if (!socketConnected) return;

    if (!typing) {
      setTyping(true);
      socket.emit("typing", SelectedChat._id);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("stop typing", SelectedChat._id);
      setTyping(false);
    }, 3000);
  };

  return (
    <>
      {SelectedChat ? (
        <>
          <Text
            fontSize={{ base: '24px', md: '26px' }}
            pb={0}
            mt={2}
            px={2}
            w="100%"
            fontFamily="Work sans"
            display="flex"
            justifyContent="space-between"
            alignItems="center"
          >
            <IconButton
              display="flex"
              icon={<ArrowBackIcon />}
              onClick={() => setSelectedChat('')}  // Clear the selected chat
            />
            {!SelectedChat.isGroupChat ? (
              <>
                {getSender(user, SelectedChat.users)}
                <ProfileModal user={getSenderFull(user, SelectedChat.users)} />
              </>
            ) : (
              <>
                { SelectedChat.chatName.toUpperCase()}
                <UpdatedGroupChatModal fetchMessages={fetchMessages} fetchAgain={fetchAgain} setFetchAgain={setFetchAgain} />
              </>
            )}
          </Text>

          <Box
            display="flex"
            flexDirection="column"
            justifyContent="flex-end"
            p={3}
            bg="#E8E8E8"
            w="100%"
            mt={2}
            flex="1"
            minH={0}
            borderRadius="lg"
            overflow="hidden"
          >
              <Box
    flex="1"
    overflowY="auto"
    mb={2}
    minH={0} 
  >
            {loading ? (
              <Spinner size="xl" w={20} h={20} alignSelf="center" margin="auto" />
            ) : (
              <ScrollableChat messages={messages} />
            )}
            </Box>

            <FormControl onKeyDown={sendMessage} mt={3}>
              {isTyping ? <div><Lottie
                options={defaultOptions}
                width={70}
                style={{ marginLeft: "0", marginBottom: "15" }}
              /></div> : <></>}
              {attachment && (
                <HStack mb={2} p={2} bg="white" borderRadius="md" justify="space-between">
                  {attachment.fileType === 'image' ? (
                    <Image src={attachment.fileUrl} alt={attachment.fileName} boxSize="48px" objectFit="cover" borderRadius="md" />
                  ) : (
                    <Text fontSize="sm" noOfLines={1}>📄 {attachment.fileName}</Text>
                  )}
                  <CloseButton size="sm" onClick={() => setAttachment(null)} />
                </HStack>
              )}
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                accept="image/*,.pdf,.doc,.docx,.txt,.zip"
                onChange={handleFileChange}
              />
              <HStack spacing={2}>
                <Popover placement="top-start" isLazy>
                  <PopoverTrigger>
                    <IconButton
                      aria-label="Pick emoji"
                      icon={<span style={{ fontSize: '18px' }}>😊</span>}
                      variant="ghost"
                      size="md"
                    />
                  </PopoverTrigger>
                  <PopoverContent w="auto" border="none" boxShadow="xl">
                    <PopoverBody p={0}>
                      <EmojiPicker
                        onEmojiClick={(emojiData) => setNewMessage((prev) => prev + emojiData.emoji)}
                        width={300}
                        height={350}
                      />
                    </PopoverBody>
                  </PopoverContent>
                </Popover>

                <IconButton
                  aria-label="Attach image or file"
                  icon={uploading ? <Spinner size="sm" /> : <AttachmentIcon />}
                  variant="ghost"
                  size="md"
                  isDisabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                />

                <Input
                  variant="filled"
                  bg="#E0E0E0"
                  placeholder="Enter a message..."
                  onChange={typingHandler}
                  value={newMessage}
                />

                <IconButton
                  aria-label="Send message"
                  icon={<ArrowForwardIcon />}
                  colorScheme="teal"
                  size="md"
                  isDisabled={uploading || (!newMessage.trim() && !attachment)}
                  onClick={sendMessage}
                />
              </HStack>
            </FormControl>
          </Box>
        </>
      ) : (
        <Box display="flex" alignItems="center" justifyContent="center" h="90%">
          <Text fontSize="3xl" pb={3} fontFamily="Work sans">
            Click on the user to start chatting
          </Text>
        </Box>
      )}
    </>
  );
};

export default SingleChat;







