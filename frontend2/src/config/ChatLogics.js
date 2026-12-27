export const getSender=(loggedUser,users)=>{
 //   console.log("Users array1:", users[0].name);
    if (!loggedUser || !users || users.length < 2) return '';
    return users[0]._id===loggedUser._id?users[1].name:users[0].name;
}



export const getSenderFull=(loggedUser,users)=>{
    // console.log("Users array:", users);
    if (!users || users.length < 2) {
        // Handle error case (e.g., return an empty object or null)
        return '';
      }
    
    return users[0]._id===loggedUser._id?users[1]:users[0];
};

const getSenderKey = (m) => m?.sender?._id || "deleted";

export const isSameSender=(messages,m,i,userId)=>{
  return(
    i<messages.length-1 &&
    getSenderKey(messages[i+1])!==getSenderKey(m) &&
    getSenderKey(m)!==userId
  );
};

export const isLastMessage=(messages,m,i,userId)=>{
  return(
    i===messages.length-1 &&
    getSenderKey(messages[messages.length-1])!==userId
  );
};

export const isSameSenderMargin=(messages,m,i,userId)=>{
  const currKey = getSenderKey(m);
  if(
    i<messages.length-1 &&
    getSenderKey(messages[i+1])===currKey &&
    currKey!==userId
  )
    return 36;
  else if(
    (i<messages.length-1 && getSenderKey(messages[i+1])!==currKey && currKey!==userId) ||
    (i===messages.length-1 && currKey!==userId)
  )
    return 0;
  else return "auto";
};

export const isSameUser=(messages,m,i)=>{
  return i>0 && getSenderKey(messages[i-1])===getSenderKey(m);
}
