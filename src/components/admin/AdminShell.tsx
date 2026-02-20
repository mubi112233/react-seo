import React from "react";

interface AdminShellProps {
  children: React.ReactNode;
}

export default function AdminShell({ children }: AdminShellProps) {
  return (
    <div className="app-shell p-6 max-w-5xl mx-auto font-inter">
      <div className="h-2 rounded-md bg-brand shadow-elegant mb-6" />
      {children}
    </div>
  );
}
