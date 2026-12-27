/////maincode
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Box } from '@chakra-ui/react';
import { ChatState } from '../Context/ChatProvider';
import SideDrawer from "../components/miscellenous/SideDrawer"
import MyChats from "../components/UserAvatar/MyChats"
import ChatBox from "../components/UserAvatar/ChatBox"
import ChatBot from "../components/UserAvatar/Bot";

const Chatpage = () => {
  const { user } = ChatState();
  //const {fetchAgain,setFetchAgain}=useState(false);
  const [fetchAgain, setFetchAgain] = useState(false);


  return (
    <Box position="fixed" inset={0} width="100vw" height="100vh" display="flex" flexDirection="column" overflow="hidden">
      {user && <SideDrawer />}
      <Box
        position="relative"
        display="flex"
        flexDirection={{ base: "column", md: "row" }}
        width="100%"
        flex="1"
        minH={0}
        ml={0}
        p="10px"
        gap="10px"
        overflow="hidden"
      >
        {user && (
          <MyChats fetchAgain={fetchAgain} setFetchAgain={setFetchAgain} />)}
        {user && (
          <ChatBox fetchAgain={fetchAgain} setFetchAgain={setFetchAgain} />)}
      </Box>

      <ChatBot />
    </Box>
  );
};

export default Chatpage;



