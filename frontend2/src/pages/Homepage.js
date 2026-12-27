import React, { useState, useEffect } from 'react'
import { Container, Box, Text, Button, VStack, Avatar, Badge, Divider } from '@chakra-ui/react'
import { ArrowForwardIcon } from '@chakra-ui/icons'
import { Tabs, TabList, TabPanels, Tab, TabPanel } from '@chakra-ui/react'
import Login from '../components/authentication/Login'
import Signup from '../components/authentication/Signup'
import { useHistory } from 'react-router-dom'
import ChatBot from "../components/UserAvatar/Bot";
import { ChatState } from '../Context/ChatProvider';
import { clearStoredUser, getStoredUser } from '../config/authStorage';

const Homepage = () => {
  const history = useHistory();
  const { setUser } = ChatState();
  const [existingUser, setExistingUser] = useState(null);

  useEffect(() => {
    setExistingUser(getStoredUser());
  }, []);

  const handleContinue = () => {
    if (!existingUser) return;
    setUser(existingUser);
    history.push("/chats");
  };

  const handleSwitchAccount = () => {
    clearStoredUser();
    setUser(null);
    setExistingUser(null);
  };


  return (
    <Container maxW='xl' centerContent> 
      {/* <Box d="flex" justifyContent="Center" p={7} bg={"white"} w="100%" m="90px 20 15px 30p" borderRadius="lg" borderWidth="1px"> */}
        <Box
        d="flex"
        justifyContent="center"
        alignItems="center"
        p={6}
        bg={"white"}
        w="100%"
        m="40px 0px 15px 0px"
        borderRadius="lg"
        borderWidth="1px"
        textAlign={"center"}
      >
        <Text fontSize='25px'
          fontFamily="work sans"
          color="black"
        >BUZZ-TALK</Text>
      </Box>
      <Box bg="white" w="100%" p={6} borderRadius="lg" borderWidth="1px" boxShadow="md">
        {existingUser ? (
          <VStack spacing={4} py={2} textAlign="center">
            <Avatar
              size="xl"
              name={existingUser.name}
              src={
                existingUser.pic && !existingUser.pic.includes("icon-library.com")
                  ? existingUser.pic
                  : undefined
              }
              bg="teal.500"
              color="white"
            />
            <Box>
              <Badge colorScheme={existingUser.isGuest ? "orange" : "green"} mb={2} px={2} py={0.5} borderRadius="full">
                {existingUser.isGuest ? "Active Guest Session" : "Signed In"}
              </Badge>
              <Text fontSize="xl" fontWeight="bold" fontFamily="Work sans" color="gray.800">
                Welcome back, {existingUser.name}!
              </Text>
              <Text fontSize="sm" color="gray.500">
                {existingUser.email}
              </Text>
            </Box>

            <Button
              w="100%"
              size="lg"
              colorScheme="teal"
              rightIcon={<ArrowForwardIcon />}
              onClick={handleContinue}
            >
              Continue to Chats
            </Button>

            <Divider />

            <Button
              w="100%"
              size="sm"
              variant="ghost"
              colorScheme="gray"
              onClick={handleSwitchAccount}
            >
              Not {existingUser.name}? Switch Account
            </Button>
          </VStack>
        ) : (
        <Tabs variant='soft-rounded' >
  <TabList mb="1em">
    <Tab width="50%">Login</Tab>
    <Tab width="50%">Sign Up</Tab>
  </TabList>
  <TabPanels>
    <TabPanel>
        <Login/>
          
    </TabPanel>
    <TabPanel>
        <Signup/>      
  
    </TabPanel>
  </TabPanels>
</Tabs>
        )}
      </Box>

      <Box>
        <ChatBot />
      </Box>
    </Container>
  )
}

export default Homepage
