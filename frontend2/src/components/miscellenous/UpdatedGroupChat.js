
import React, { useState } from 'react';
import { Box, FormControl, IconButton, Input, useDisclosure, Select, HStack } from '@chakra-ui/react';
import { ViewIcon } from '@chakra-ui/icons';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  useToast,
  Spinner,
  
} from '@chakra-ui/react';
import UserListItem from '../UserAvatar/UserList';
import { getSocket } from '../UserAvatar/SingleChat';
import { ChatState } from '../../Context/ChatProvider';
import UserBadgeItem from '../UserAvatar/UserBadgeItem';
import axios from 'axios';

const UpdatedGroupChatModal = ({ fetchAgain, setFetchAgain ,fetchMessages}) => {

  console.log("fetchmessages value:", fetchMessages);
console.log("typeof fetchmessages:", typeof fetchMessages);
  

  const { SelectedChat, setSelectedChat, user } = ChatState();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [groupChatName, setGroupChatName] = useState('');
  const [search, setSearch] = useState('');
  const [searchResult, setSearchResult] = useState([]);
  const [loading, setLoading] = useState(false);
  const [renameloading, setRenameloading] = useState(false);
  const [newAdminId, setNewAdminId] = useState('');
  const toast = useToast();
  const isOwner = SelectedChat?.groupAdmin?._id === user?._id;
  const isCurrentUserAdmin =
    isOwner || SelectedChat?.groupAdmins?.some((a) => a._id === user?._id);

  const getMemberRole = (memberId) => {
    if (SelectedChat?.groupAdmin?._id === memberId) return "Owner";
    if (SelectedChat?.groupAdmins?.some((a) => a._id === memberId)) return "Admin";
    return "";
  };

  const handleMakeAdmin = async () => {
    if (!newAdminId) return;
    try {
      setLoading(true);
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };
      const { data } = await axios.put(
        `${process.env.REACT_APP_BASE_URL}/api/chat/groupadmin`,
        {
          chatId: SelectedChat._id,
          userId: newAdminId,
        },
        config
      );
      setSelectedChat(data);
      getSocket()?.emit("group updated", data);
      setFetchAgain(!fetchAgain);
      setNewAdminId('');
      toast({
        title: "Group admin updated!",
        status: "success",
        duration: 4000,
        isClosable: true,
        position: "bottom",
      });
    } catch (error) {
      toast({
        title: "Error Occurred!",
        description: error.response?.data?.message || "Failed to update admin",
        status: "error",
        duration: 5000,
        isClosable: true,
        position: "bottom",
      });
    } finally {
      setLoading(false);
    }
  };


  const handleAddUser=async(user1)=>{
    if(SelectedChat.users.find((u)=>u._id === user1._id)){
        toast({
          title: "User already added",
          status:"error",
          duration:5000,
          isClosable: true,
          position: "bottom",
        });
        return;
      }
      if(!isCurrentUserAdmin){
        toast({
          title: "Only owner or admins can add users",
          status:"error",
          duration:5000,
          isClosable: true,
          position: "bottom",
        
        })
        return;
      }
      try {
        setLoading(true);
        const config ={
          headers:{
            Authorization: `Bearer ${user.token}`,
          },
  
        };
        const { data } = await axios.put(
  `${process.env.REACT_APP_BASE_URL}/api/chat/groupadd`,
  {
          chatId: SelectedChat._id,
          userId: user1._id,
        }, config);
        setSelectedChat(data);
        getSocket()?.emit("group updated", data);
        setFetchAgain(!fetchAgain);
        setLoading(false);
      } catch (error) {
        toast({
          title: "Error Occured!",
          description: error.response.data.message,
          status: "error",
          duration: 5000,
          isClosable: true,
          position: "bottom",
        });
        setLoading(false)    
      }
  }





  const handleRename = async () => {
    if (!groupChatName) return;

    try {
      setRenameloading(true);

      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.put(
  `${process.env.REACT_APP_BASE_URL}/api/chat/rename`,
  {
        chatId: SelectedChat._id,
        chatName: groupChatName,
      }, config);

      // Update the selected chat with the new name
      setSelectedChat({ ...SelectedChat, chatName: data.chatName });

      setFetchAgain(!fetchAgain); // Trigger re-fetch if necessary
      setRenameloading(false);
      toast({
        title: 'Chat name updated!',
        status: 'success',
        duration: 5000,
        isClosable: true,
        position: 'bottom',
      });
    } catch (error) {
      toast({
        title: 'Error Occurred!',
        description: error.response.data.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'bottom',
      });
      setRenameloading(false);
    }
    setGroupChatName(''); // Clear the input field
};


  const handleSearch = async (query) => {
    setSearch(query);
    if (!query) {
      return;
    }

    try {
      setLoading(true);
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

     const { data } = await axios.get(
  `${process.env.REACT_APP_BASE_URL}/api/user?search=${search}`,
  config
);
      setSearchResult(data);
      setLoading(false);
    } catch (error) {
      toast({
        title: 'Error Occurred!',
        description: 'Failed to load the search results',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'bottom-left',
      });
      setLoading(false);
    }
  };
     
  //user is logged in user and user1 user is the user who is trying to remove
  const handleRemove = async (user1) => {
  // Admin cannot remove themselves
  if (user._id === user1._id && user._id === SelectedChat.groupAdmin._id) {
    toast({
      title: "Admin cannot remove themselves",
      status: "error",
      duration: 5000,
      isClosable: true,
      position: "bottom",
    });
    return;
  }

  // Only owner or admin can remove others
  if (user._id !== user1._id && !isCurrentUserAdmin) {
    toast({
      title: "Only owner or admins can remove other users",
      status: "error",
      duration: 5000,
      isClosable: true,
      position: "bottom",
    });
    return;
  }

  try {
    setLoading(true);

    const config = {
      headers: {
        Authorization: `Bearer ${user.token}`,
      },
    };

    const { data } = await axios.put(
      `${process.env.REACT_APP_BASE_URL}/api/chat/groupremove`,
      {
        chatId: SelectedChat._id,
        userId: user1._id,
      },
      config
    );

    // Update selected chat
    // if (user1._id === user._id) {
    //   setSelectedChat(); // user left the group
    // } else {
    //   setSelectedChat(data); // admin removed another user
    // }

    // // Optional: refetch messages if still in the chat
    // if (user1._id !== user._id) {
    //   fetchmessages();
    // }

    // setFetchAgain(!fetchAgain); // refresh parent component
      user1._id === user._id ? setSelectedChat() : setSelectedChat(data);
      if (user1._id !== user._id) {
        getSocket()?.emit("group updated", data);
      }
      setFetchAgain(!fetchAgain);
      fetchMessages();
      setLoading(false);
    toast({
      title:
        user1._id === user._id
          ? "You left the group"
          : "User removed successfully!",
      status: "success",
      duration: 5000,
      isClosable: true,
      position: "bottom",
    });
  } catch (error) {
    console.error("Remove Error:", error);
    toast({
      title: "Error Occurred!",
      description:
        error.response?.data?.message || "Failed to remove the user",
      status: "error",
      duration: 5000,
      isClosable: true,
      position: "bottom",
    });
  } finally {
    setLoading(false); // Always stop loading
  }
};



  return (
    <>
    <IconButton d={{ base: 'flex' }} icon={<ViewIcon />} onClick={onOpen} />

    <Modal isOpen={isOpen} onClose={onClose} isCentered>
    <ModalOverlay />
    <ModalContent>
      <ModalHeader
        fontSize="35px"
        fontFamily="Work sans"
        display="flex"
        justifyContent="center"
      >
        {SelectedChat.chatName}
      </ModalHeader>
      <ModalCloseButton />
      {/* here in box we are loadinga all users in group */}
      <ModalBody>
        <Box display="flex" flexWrap="wrap" w="100%" p={3}>
          {SelectedChat.users.map((u) => (
            <UserBadgeItem 
            key={u._id} 
            user={u}
            role={getMemberRole(u._id)}
            canRemove={isCurrentUserAdmin && u._id !== user._id && u._id !== SelectedChat.groupAdmin?._id}
            handleFunction={() => handleRemove(u)} />
          ))}
        </Box>

        <FormControl>
          <Input
            placeholder="Chat Name"
            mb={3}
            value={groupChatName}
            onChange={(e) => setGroupChatName(e.target.value)}
          />
          <Button
            variant="solid"
            colorScheme="teal"
            ml={1}
            isLoading={renameloading}
            onClick={handleRename}
          >
            Update
          </Button>
        </FormControl>
        {isCurrentUserAdmin && (
          <>
            <FormControl>
              <Input
                placeholder="Add User to the group"
                mb={1}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </FormControl>
            {isOwner &&
              SelectedChat.users.filter((u) => getMemberRole(u._id) === "").length > 0 && (
              <HStack mt={2} mb={2}>
                <Select
                  placeholder="Make a member Admin..."
                  size="sm"
                  value={newAdminId}
                  onChange={(e) => setNewAdminId(e.target.value)}
                >
                  {SelectedChat.users
                    .filter((u) => getMemberRole(u._id) === "")
                    .map((u) => (
                      <option key={u._id} value={u._id}>
                        {u.name}
                      </option>
                    ))}
                </Select>
                <Button
                  size="sm"
                  colorScheme="teal"
                  isDisabled={!newAdminId}
                  isLoading={loading}
                  onClick={handleMakeAdmin}
                  flexShrink={0}
                >
                  Make Admin
                </Button>
              </HStack>
            )}
          </>
        )}
        { loading ?(
          <Spinner size="lg" />
        ) :(
          searchResult?.map((user) => (
            <UserListItem
            key = {user._id}
            user={user}
            handleFunction={()=> handleAddUser(user)}
            />
          ))
        )}
      </ModalBody>

      <ModalFooter>
        <Button onClick={() => handleRemove(user)} colorScheme="red">
          Leave Group
        </Button>
      </ModalFooter>
    </ModalContent>
  </Modal>



  </>
  )
}

export default UpdatedGroupChatModal;