import React from 'react'
import { IconButton, useDisclosure, Button, Avatar, Text } from '@chakra-ui/react'
import {ViewIcon } from "@chakra-ui/icons"

import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
} from '@chakra-ui/react'



const ProfileModal = ({user ,children}) => {
  const { isOpen, onOpen, onClose } = useDisclosure()

  React.useEffect(() => {
   // console.log("User updated:", user);
  }, [user]);


  //if children then on open else view icon
  return (
  <>
   {children ?(
    <span onClick={onOpen}>{children}</span>
   ):(
    <IconButton d={{base:"flex"}} icon={<ViewIcon/>} onClick={onOpen}/>
     )}

<Modal size="lg" isOpen={isOpen} onClose={onClose} isCentered >
        <ModalOverlay />
        <ModalContent bg="white" minH="380px">

          <ModalHeader
            fontSize="40px"

            fontfamily="Work sans"
            display="flex"
            justifyContent="center"
          >{user.name}</ModalHeader>
          <ModalCloseButton />
          <ModalBody
           display="flex"
           flexDir="column"
           alignItems="center"
           justifyContent="space-between"
           gap={4}
          >
          <Avatar
            size="2xl"
            name={user.name}
            src={user.pic}
          />
          <Text
           fontSize={{ base: "18px", md: "22px" }}
           fontFamily="Work sans"
           textAlign="center"
           wordBreak="break-word"
           px={2}
          >
            Email: {user.email}
          </Text>
           </ModalBody>

          <ModalFooter>
            <Button backgroundColor='green' color="white" mr={3} onClick={onClose}>
              Close
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>  
   </>
  );
};

export default ProfileModal;