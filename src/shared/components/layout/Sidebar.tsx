/**
 * Sidebar component - Modern design with 100% Tailwind CSS
 */

import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, useNavigate } from 'react-router-dom'

// React Icons
import { GoHome, GoProjectSymlink, GoSidebarCollapse } from 'react-icons/go'
import { IoIosArrowDown } from 'react-icons/io'
import { CiCalendar, CiLogout } from 'react-icons/ci'
import { FiBarChart, FiPieChart } from 'react-icons/fi'
import { IoNotificationsOutline, IoSettingsOutline } from 'react-icons/io5'
import { BsThreeDots } from 'react-icons/bs'
import { RiAccountCircleLine } from 'react-icons/ri'
import DropdownButton from '@/shared/components/ui/DropdownButton'

import ROUTES from '../../../config/routes.config'
import { Tooltip } from '../../../shared/components/ui/Tooltip'
import useAuth from '@/core/hooks/useAuth'

interface NavItem {
  id: string
  labelKey: string
  icon: React.ReactNode
  to?: string
  children?: NavItem[]
}

const navItems: NavItem[] = [
  { id: 'home', labelKey: 'navigation.dashboard', icon: <GoHome />, to: ROUTES.DASHBOARD },
  { id: 'calendar', labelKey: 'navigation.calendar', icon: <CiCalendar />, to: ROUTES.CALENDAR },
  {
    id: 'projects',
    labelKey: 'navigation.projects',
    icon: <GoProjectSymlink />,
    children: [
      { id: 'google', labelKey: 'projects.google', icon: null },
      { id: 'facebook', labelKey: 'projects.facebook', icon: null },
      { id: 'twitter', labelKey: 'projects.twitter', icon: null },
      { id: 'linkedin', labelKey: 'projects.linkedin', icon: null },
    ],
  },
  { id: 'progress', labelKey: 'navigation.tasks', icon: <FiBarChart />, to: ROUTES.TASKS },
  { id: 'goals', labelKey: 'navigation.meetings', icon: <FiPieChart />, to: ROUTES.MEETINGS },
]

const settingItems: NavItem[] = [
  {
    id: 'notifications',
    labelKey: 'navigation.notifications',
    icon: <IoNotificationsOutline />,
    to: ROUTES.NOTIFICATIONS,
  },
  {
    id: 'settings',
    labelKey: 'navigation.settings',
    icon: <IoSettingsOutline />,
    to: ROUTES.SETTINGS,
  },
]

const Sidebar: React.FC = () => {
  const navigate = useNavigate()
  const { t } = useTranslation('common')
  const [isCollapsed, setIsCollapsed] = useState(true)
  const [isDropdownOpen, setIsDropdownOpen] = useState(true)
  const { user, logout } = useAuth()

  const renderNavItem = (item: NavItem) => {
    if (item.to) {
      const navLink = (
        <NavLink
          to={item.to}
          className={({ isActive }) =>
            `relative flex items-center w-full px-3.5 py-2.5 rounded-xl border border-transparent
            transition-all duration-200 cursor-pointer group
            ${isCollapsed ? 'justify-start gap-3' : 'justify-center'}
            ${
              isActive
                ? 'bg-sidebar-primary text-sidebar-primary-foreground font-semibold shadow-lg hover:shadow-xl'
                : 'hover:bg-sidebar-accent hover:border-sidebar-border hover:translate-x-1'
            }`
          }
        >
          <span
            className={`text-[1.375rem] transition-transform duration-200 ${!isCollapsed && 'group-hover:scale-110'}`}
          >
            {item.icon}
          </span>
          {isCollapsed && <span className="text-[0.9375rem] font-medium">{t(item.labelKey)}</span>}
        </NavLink>
      )

      // Wrap with Tooltip when sidebar is collapsed (only icon showing)
      return isCollapsed ? (
        <React.Fragment key={item.id}>{navLink}</React.Fragment>
      ) : (
        <Tooltip key={item.id} content={t(item.labelKey)} position="right">
          {navLink}
        </Tooltip>
      )
    } else if (item.children) {
      const dropdownContent = (
        <div
          className={`relative flex w-full flex-col px-3.5 py-2.5 rounded-xl border border-transparent
            cursor-pointer transition-all duration-200 group
            ${isDropdownOpen ? 'bg-sidebar-accent' : 'hover:bg-sidebar-accent'}
            ${isCollapsed ? 'justify-start' : 'justify-center'}`}
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        >
          <div
            className={`flex items-center gap-3 w-full ${
              isCollapsed ? 'justify-between' : 'justify-center'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-[1.375rem]">{item.icon}</span>
              {isCollapsed && (
                <span className="text-[0.9375rem] font-medium">{t(item.labelKey)}</span>
              )}
            </div>

            {isCollapsed && (
              <IoIosArrowDown
                className={`text-base transition-transform duration-300 ${
                  isDropdownOpen ? 'rotate-180' : 'rotate-0'
                }`}
              />
            )}
          </div>

          {/* Expanded Dropdown */}
          {isCollapsed && isDropdownOpen && (
            <div className="mt-2 space-y-1 pl-4 animate-slideInUp">
              {item.children?.map((child) => (
                <div
                  key={child.id}
                  className="text-sm py-2 px-3 rounded-lg
                    hover:bg-accent hover:text-accent-foreground
                    transition-colors duration-200 cursor-pointer"
                >
                  {t(child.labelKey)}
                </div>
              ))}
            </div>
          )}

          {/* Collapsed Dropdown Menu - shown on hover */}
          {!isCollapsed && (
            <div
              className="absolute left-full ml-4 min-w-48
              bg-popover border border-border
              rounded-xl shadow-xl shadow-foreground/10
              opacity-0 invisible group-hover:opacity-100 group-hover:visible
              transition-all duration-300 z-50 p-2 pointer-events-none"
            >
              {item.children?.map((child) => (
                <div
                  key={child.id}
                  className="px-3.5 py-2.5 rounded-lg text-popover-foreground
                    hover:bg-accent hover:text-accent-foreground
                    hover:translate-x-1 transition-all duration-200 cursor-pointer
                    text-sm pointer-events-auto"
                >
                  {t(child.labelKey)}
                </div>
              ))}
            </div>
          )}
        </div>
      )

      // Wrap với Tooltip khi sidebar collapsed để show tên parent
      return isCollapsed ? (
        <React.Fragment key={item.id}>{dropdownContent}</React.Fragment>
      ) : (
        <Tooltip key={item.id} content={t(item.labelKey)} position="right">
          {dropdownContent}
        </Tooltip>
      )
    }
  }

  return (
    <aside
      className="flex flex-col h-max-screen
      bg-sidebar border-r border-sidebar-border
      shadow-lg shadow-foreground/5 dark:shadow-foreground/20
      transition-all duration-300"
    >
      {/* Header */}
      <div className={`mt-5 transition-all duration-300 ${isCollapsed ? 'px-5' : 'px-2.5'}`}>
        {isCollapsed ? (
          <div className="flex items-center justify-between">
            <img
              src="https://i.ibb.co/ZHYQ04D/footer-logo.png"
              alt="logo"
              className="w-32 cursor-pointer transition-all duration-300
                hover:scale-105 hover:drop-shadow-[0_4px_6px_var(--primary)]
                animate-slideIn"
            />
            <Tooltip content={t('sidebar.collapse')} position="right">
              <div
                className="p-2 rounded-lg cursor-pointer transition-all duration-200
                hover:bg-sidebar-primary hover:text-sidebar-primary-foreground hover:rotate-180"
                onClick={() => setIsCollapsed(false)}
              >
                <GoSidebarCollapse className="text-2xl" />
              </div>
            </Tooltip>
          </div>
        ) : (
          <img
            src="https://i.ibb.co/0BZfPq6/darklogo.png"
            alt="logo"
            className="w-12 mx-auto cursor-pointer hover:scale-110 transition-transform duration-300"
            onClick={() => setIsCollapsed(!isCollapsed)}
          />
        )}
      </div>

      {/* Scrollable Content */}
      <nav
        className="flex-1 py-2 animate-slideInUp
        scrollbar-thin scrollbar-thumb-border dark:scrollbar-thumb-muted-foreground
        scrollbar-track-transparent scrollbar-thumb-rounded-full
        hover:scrollbar-thumb-primary"
      >
        {/* General Section */}
        <div className={`mt-6 transition-all duration-300 ${isCollapsed ? 'px-5' : 'px-2.5'}`}>
          <div className="flex flex-col gap-1.5">{navItems.map((item) => renderNavItem(item))}</div>
        </div>

        {/* Divider */}
        <div className={`transition-all duration-300 ${isCollapsed ? 'px-5' : 'px-2.5'}`}>
          <div className="h-px my-2 border-b"></div>
        </div>

        {/* Settings Section */}
        <div className={`transition-all duration-300 ${isCollapsed ? 'px-5' : 'px-2.5'}`}>
          <div className="flex flex-col gap-1.5">
            {settingItems.map((item) => renderNavItem(item))}
          </div>
        </div>
      </nav>

      {/* Profile Section */}
      <div
        className={`flex items-center p-4 mt-auto rounded-t-xl 
        border-t border-sidebar-border bg-sidebar-accent
        transition-all duration-300
        hover:bg-accent
        ${isCollapsed ? 'justify-between' : 'justify-center'}`}
      >
        <div className="flex items-center gap-3">
          <img
            src="https://img.freepik.com/free-photo/indoor-picture-cheerful-handsome-young-man-having-folded-hands-looking-directly-smiling-sincerely-wearing-casual-clothes_176532-10257.jpg?t=st=1724478146~exp=1724481746~hmac=7de91a5b9271ecb4309974122ae6f47d71c01f7fff840c69755f781a03d9e340&w=996"
            alt="avatar"
            className="w-10 h-10 rounded-full object-cover cursor-pointer
              border-2 border-ring shadow-[0_0_0_3px_var(--ring)]/20
              hover:scale-110 hover:shadow-[0_0_0_4px_var(--ring)]/30
              transition-all duration-300"
          />
          {isCollapsed && (
            <h3 className="text-sm font-semibold text-sidebar-foreground">
              {user?.firstName ? `${user.firstName} ${user.lastName}` : ''}
            </h3>
          )}
        </div>

        {isCollapsed && (
          <DropdownButton
            ariaLabel={t('a11y.toggleDropdown')}
            align="right"
            placement="top"
            trigger={
              <span
                className="p-2 rounded-lg cursor-pointer hover:bg-accent transition-all duration-200 inline-flex"
                role="img"
                aria-label={t('a11y.toggleDropdown')}
              >
                <BsThreeDots className="text-lg text-sidebar-foreground" />
              </span>
            }
            options={[
              {
                label: t('sidebar.profile'),
                value: 'profile',
                icon: <RiAccountCircleLine className="text-lg" />,
              },
              {
                label: t('sidebar.logout'),
                value: 'logout',
                icon: <CiLogout className="text-lg" />,
                className: 'text-destructive hover:bg-destructive/10',
              },
            ]}
            onSelect={(value) => {
              if (value === 'profile') {
                navigate(ROUTES.PROFILE)
                return
              }

              if (value === 'logout') {
                void logout()
              }
            }}
          />
        )}
      </div>
    </aside>
  )
}

export default Sidebar
