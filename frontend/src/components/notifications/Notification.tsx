import { compile } from 'tailwindcss';
import { useState } from 'react';
import './styles.css';
const user = {
  name: 'pablo aimar',
  imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSs7DC9khL-kMLrYVYWVwacpvUPTNzPonGPAYO7Tpz1XEFRE9NVcDb5l0c&s=10',
  imageSize: 900,
};

function ProfileAavatar()
{

  return (
    <img
      src={user.imageUrl}
      alt="Katherine Johnson"
    />
  );
}

function NotificationHeader({ length }: { length: number }) {
  return (
    <>
      <h1>
        <b>Notifications</b> <span>{length}</span>
      </h1>
      <ProfileAavatar />
    </>
  );
}
export default NotificationHeader

