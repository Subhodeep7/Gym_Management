import React from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const Layout = ({ children }) => (
  <div className="flex bg-gray-950 min-h-screen">
    <Sidebar />
    <div className="flex-1 ml-64 flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 p-6 overflow-auto">{children}</main>
    </div>
  </div>
);

export default Layout;
