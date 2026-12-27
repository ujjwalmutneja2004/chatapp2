import { CloseIcon } from '@chakra-ui/icons'
import { Box } from '@chakra-ui/react'
import React from 'react'

//upar chota sa added name, cross symbol
const UserBadgeItem = ({ user, handleFunction, role = "", canRemove = true }) => {
  const bg = role === "Owner" ? "purple.600" : role === "Admin" ? "teal.600" : "blue";
  return (
    <Box
      px={2}
      py={1}
      borderRadius="lg"
      m={1}
      mb={2}
      variant="solid"
      fontSize={12}
      backgroundColor={bg}
      color="white"
      cursor={canRemove ? "pointer" : "default"}
      onClick={canRemove ? handleFunction : undefined}
    >
      {user.name}
      {role ? ` (${role})` : ""}
      {canRemove && <CloseIcon pl={1} />}
    </Box>
  );
};

export default UserBadgeItem