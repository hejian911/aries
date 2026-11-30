import React from 'react';

interface Props {
  title?: string;
  isCollapsed?: boolean;
  children: React.ReactNode;
}

const SidebarMenu: React.FC<Props> = ({
  title,
  isCollapsed = false,
  children,
}) => {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {title && !isCollapsed && (
        <h3 className="text-[11px] font-bold tracking-widest uppercase text-indigo-300/60 px-3 pt-4 pb-1">
          {title}
        </h3>
      )}
      {title && isCollapsed && (
        <div className="h-px bg-linear-to-r from-transparent via-indigo-500/30 to-transparent my-2 mx-2" />
      )}
      <div className="flex flex-col gap-1">{children}</div>
    </div>
  );
};

export default SidebarMenu;
