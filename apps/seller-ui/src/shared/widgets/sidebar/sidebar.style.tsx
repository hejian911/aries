'use client';
import { motion } from 'motion/react';
import styled from 'styled-components';

export const SidebarContainer = styled(motion.aside)`
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  width: 260px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-right: 1px solid rgba(255, 255, 255, 0.2);
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  padding: 40px 0 0;
  z-index: 1000;
  user-select: none;
  transition: all 0.3s ease;

  @media (max-width: 768px) {
    display: none;
  }

  &.hidden {
    transform: translateX(-100%);
  }

  &.visible {
    transform: translateX(0);
  }
`;

export const LogoContainer = styled.div`
  margin-bottom: 32px;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.8;
  }
`;

export const LogoImage = styled.img`
  width: 40px;
  height: 40px;
  border-radius: 8px;
  object-fit: cover;
`;

export const LogoText = styled.span`
  font-size: 24px;
  font-weight: 800;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

export const Navigation = styled.nav`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 0 24px;
`;

export const NavLink = styled(motion.a)<{
  $isActive?: boolean;
  $hasSubmenu?: boolean;
}>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-radius: 12px;
  text-decoration: none;
  color: white;
  font-size: 15px;
  font-weight: 600;
  margin-bottom: ${props => (props.$hasSubmenu ? '4px' : '0')};
  transition: all 0.2s ease;
  cursor: pointer;
  position: relative;

  background: ${props =>
    props.$isActive
      ? 'rgba(255, 255, 255, 0.25)'
      : 'rgba(255, 255, 255, 0.1)'};
  border: ${props =>
    props.$isActive
      ? '1px solid rgba(255, 255, 255, 0.4)'
      : '1px solid rgba(255, 255, 255, 0.1)'};
  color: ${props => (props.$isActive ? 'white' : '#cbd5e1')};

  &:hover {
    background: rgba(255, 255, 255, 0.35);
    color: white;
    transform: translateX(4px);
  }

  ${props =>
    props.$isActive &&
    `
    box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.15);
  `}
`;

export const IconWrapper = styled.span`
  display: flex;
  align-items: center;
  margin-right: 12px;
  font-size: 20px;
`;

export const ChevronIcon = styled.span<{ $isOpen?: boolean }>`
  font-size: 16px;
  transition: transform 0.2s ease;
  transform: ${props => (props.$isOpen ? 'rotate(90deg)' : 'rotate(0deg)')};
`;

export const SubMenu = styled(motion.div)`
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
  margin-top: 4px;
  padding-left: 12px;
  border-left: 2px solid rgba(255, 255, 255, 0.3);
  overflow: hidden;
`;

export const SubMenuLink = styled(motion.a)<{
  $isActive?: boolean;
}>`
  display: flex;
  align-items: center;
  padding: 12px 20px;
  border-radius: 10px;
  text-decoration: none;
  color: ${props => (props.$isActive ? 'white' : '#cbd5e1')};
  font-size: 14px;
  font-weight: 500;
  margin-left: 8px;
  transition: all 0.2s ease;
  cursor: pointer;
  position: relative;

  background: ${props =>
    props.$isActive
      ? 'rgba(255, 255, 255, 0.15)'
      : 'transparent'};
  border: 1px solid transparent;

  &:hover {
    background: rgba(255, 255, 255, 0.25);
    color: white;
  }

  ${props =>
    props.$isActive &&
    `
    border-left: 2px solid white;
  `}
`;

export const MobileMenuOverlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
  display: none;

  @media (max-width: 768px) {
    display: block;
  }
`;

export const MobileMenuContent = styled(motion.div)<{
  $isOpen?: boolean;
}>`
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  width: 85%;
  max-width: 300px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-right: 1px solid rgba(255, 255, 255, 0.2);
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  padding: 40px 0 0;
  z-index: 1000;
  user-select: none;
  transition: transform 0.3s ease;

  @media (max-width: 768px) {
    display: flex;
  }

  ${props =>
    props.$isOpen ? 'transform: translateX(0);' : 'transform: translateX(-100%);'}
`;

export const UserInfo = styled.div`
  width: 100%;
  padding: 0 24px;
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: auto;
  margin-bottom: 16px;
`;

export const UserAvatar = styled.img`
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255, 255, 255, 0.2);
`;

export const UserAvatarFallback = styled.div`
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 16px;
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
  flex-shrink: 0;
`;

export const UserDetails = styled.div`
  display: flex;
  flex-direction: column;
  overflow: hidden;
  flex: 1;
`;

export const UserName = styled.span`
  color: white;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const UserEmail = styled.span`
  color: #94a3b8;
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const MenuTitle = styled.span`
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 16px 24px 8px;
  display: block;
`;

export const Badge = styled.span`
  background: #3489ff;
  color: white;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 9999px;
  margin-left: auto;
`;

export const Divider = styled.hr`
  border: none;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  margin: 16px 24px;
  width: calc(100% - 48px);
`;

export const Footer = styled.div`
  width: 100%;
  padding: 16px 24px;
  margin-top: auto;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const LogoutButton = styled(motion.button)`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 12px 20px;
  border-radius: 12px;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  color: #f87171;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(239, 68, 68, 0.2);
    color: #ef4444;
  }
`;

export const ToggleMobileButton = styled.button`
  display: none;
  background: transparent;
  border: none;
  color: white;
  cursor: pointer;
  padding: 8px;

  @media (max-width: 768px) {
    display: flex;
    align-items: center;
    justify-content: center;
  }
`;

// Aliases and compound component pattern support
export const SidebarWrapper = SidebarContainer;
export const Header = LogoContainer;
export const Body = Navigation;
export const Overlay = MobileMenuOverlay;
export const Item = NavLink;
export const SubItem = SubMenuLink;

export const Sidebar = Object.assign(SidebarContainer, {
  Wrapper: SidebarContainer,
  Header: LogoContainer,
  Body: Navigation,
  Overlay: MobileMenuOverlay,
  Footer,
  Item: NavLink,
  SubMenu,
  SubItem: SubMenuLink,
  UserInfo,
  UserAvatar,
  UserAvatarFallback,
  UserDetails,
  UserName,
  UserEmail,
  MenuTitle,
  Badge,
  Divider,
  LogoutButton,
  ToggleMobileButton,
});

