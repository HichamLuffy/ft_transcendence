import { compile } from 'tailwindcss';
import { useState } from 'react';
import './styles.css';
const user = {
  name: 'pablo aimar',
  imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSs7DC9khL-kMLrYVYWVwacpvUPTNzPonGPAYO7Tpz1XEFRE9NVcDb5l0c&s=10',
  imageSize: 900,
};

export function ProfileAvatar()
{

  return (
    <img 
      // style={{

          
      //     borderRadius: "100%",
      //   width: "20px"
           
      //     }}
        className='rounded-full size-12'
      src={user.imageUrl}
      alt="Pablo Aimar"
    />
  );
}

function NotificationHeader({ length }: { length: number }) {
  return (
    <>
      <div>
        <b>Notifications</b>{' '}
        <span 
          className="number-circle" 
          style={{
            width: "20px", 
            height: "20px",
            borderRadius: "100%",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center", 
            background: "#EAF4FF", 
            color: "black",
            fontFamily: "sans-serif",
            fontWeight: "bold",
            fontSize: "10px",
            marginLeft: "8px"
          }}
        >
          {length}
        </span>
      </div>
    </>
  );
}

export default NotificationHeader

