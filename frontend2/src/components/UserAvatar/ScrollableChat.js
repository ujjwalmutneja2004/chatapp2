import React from 'react'
// import ScrollableFeed from 'react-Scrollable-Feed'
import ScrollToBottom from 'react-scroll-to-bottom';
import { isLastMessage, isSameSender, isSameSenderMargin, isSameUser } from '../../config/ChatLogics'
import { ChatState } from '../../Context/ChatProvider'
import { Avatar, Tooltip, Image, Link, Box, Text } from '@chakra-ui/react'






const AVATAR_COLORS = [
  "#2B6CB0",
  "#C53030",
  "#2F855A",
  "#B7791F",
  "#6B46C1",
  "#B83280",
  "#2C7A7B",
  "#C05621",
];

const getAvatarColor = (id = "") => {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

const safeAvatarSrc = (pic) =>
  pic && !pic.includes("icon-library.com") ? pic : undefined;

const ScrollableChat = ({ messages }) => {
    const { user } = ChatState();
   // console.log("Rendering ScrollableChat with messages: ", messages); // Add a log

    return (
      // <div style={{ overflow: 'auto', maxHeight: '400px'}}>
       <ScrollToBottom className="messages" scrollViewClassName="scroll-view">
        {messages && messages.map((m, i) => (
          <div style={{ display: "flex" }} key={i}>
            {(isSameSender(messages, m, i, user._id) || isLastMessage(messages, m, i, user._id)) && (
              <Tooltip label={m.sender?.name || "Deleted User"} placement="bottom-start" hasArrow>
                <Avatar
                  className="avatar-border" 
                  mt="7px"
                  mr={1}
                  size="sm"
                  cursor="pointer"
                  name={m.sender?.name || "Deleted User"}
                  src={safeAvatarSrc(m.sender?.pic)}
                  bg={getAvatarColor(m.sender?._id || "deleted")}
                  color="white"
                />
              </Tooltip>
            )}

            <span style={{
              backgroundColor: `${m.sender?._id === user._id ? "#BEE3F8" : "#B9F5D0"}`,
              borderRadius: "20px",
              padding: "8px 18px", // More padding
               maxWidth: "85%",   
              marginLeft:isSameSenderMargin(messages,m,i,user._id),
              marginTop:isSameUser(messages,m,i,user._id)?3:10,
              marginRight: m.sender?._id === user._id ? 10 : 0, // Space from right edge for sent

            }}>
              {m.fileUrl && m.fileType === "image" && (
                <Image
                  src={m.fileUrl}
                  alt={m.fileName || "Shared image"}
                  maxH="220px"
                  borderRadius="12px"
                  mb={m.content ? 2 : 0}
                  objectFit="cover"
                  cursor="pointer"
                  onClick={() => window.open(m.fileUrl, "_blank", "noopener,noreferrer")}
                />
              )}
              {m.fileUrl && m.fileType !== "image" && (
                <Box mb={m.content ? 1 : 0}>
                  <Link
                    href={m.fileUrl}
                    isExternal
                    color="blue.700"
                    fontWeight="medium"
                    textDecoration="underline"
                    display="inline-flex"
                    alignItems="center"
                    gap={1}
                  >
                    <Text as="span">📄 {m.fileName || "Download File"}</Text>
                  </Link>
                </Box>
              )}
              {m.content}
            </span>
          </div>
        ))}
      </ScrollToBottom>
    );
    
  };


  export default ScrollableChat











































// const ScrollableChat = ({ messages }) => {
//   const { user } = ChatState();

//   console.log(messages); // Debugging line

//   return (
//       <ScrollToBottom style={{ overflow: 'auto', maxHeight: '400px' }}>
//           {messages && messages.map((m, i) => {
//               console.log("Message:", m); // Debugging line
//               return (
//                   <Box display="flex" key={m._id}>
//                       {(isSameSender(messages, m, i, user._id) || isLastMessage(messages, m, i, user._id)) && (
//                           <Tooltip label={m.sender.name} placement="bottom-start" hasArrow>
//                             <Avatar
//                               mt="7px"
//                               mr={1}
//                               size="sm"
//                               cursor="pointer"
//                               name={m.sender.name}
//                               src={m.sender.pic}
//                             />
//                           </Tooltip>
//                       )}
//                   </Box>
//               );
//           })}
//       </ScrollToBottom>
//   );
// };




// export default ScrollableChat