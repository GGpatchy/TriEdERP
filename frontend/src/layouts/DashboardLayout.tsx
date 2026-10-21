import React, { useState, useMemo, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Avatar, Dropdown, Typography, Space, Button, Drawer } from 'antd';
import {
  DashboardOutlined,
  CalendarOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SettingOutlined,
  TeamOutlined,
  UserOutlined,
  ReadOutlined,
  SolutionOutlined,
} from '@ant-design/icons';
import NotificationBell from '../components/NotificationBell';
import { useAuthStore } from '../store/authStore';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

interface DashboardLayoutProps {
  children?: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerVisible, setMobileDrawerVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(() => {
    // Initialize with correct value on first render
    if (typeof window !== 'undefined') {
      return window.innerWidth < 768;
    }
    return false;
  });
  const navigate = useNavigate();
  const location = useLocation();
  const { user, company, logout } = useAuthStore();
  const selectedMenuKey = location.pathname.startsWith('/departments') ? '/departments' : location.pathname;

  // Detect mobile screen
  useEffect(() => {
    const checkMobile = () => {
      const isMobileScreen = window.innerWidth < 768;
      setIsMobile(isMobileScreen);
      if (isMobileScreen) {
        setCollapsed(true);
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const userMenuItems = [
    {
      key: 'logout',
      label: 'Logout',
      icon: <LogoutOutlined />,
      onClick: handleLogout,
    },
  ];

  // Filter menu items based on user role
  const menuItems = useMemo(() => {
    const userRole = user?.role?.toUpperCase();
    
    const allItems = [
      {
        key: '/',
        icon: <DashboardOutlined />,
        label: 'Dashboard',
        onClick: () => navigate('/dashboard'),
        roles: ['ADMIN', 'LEAD_MANAGER', 'DM_EXECUTIVE', 'EMPLOYEE', 'DEVELOPER'],
      },
      {
        key: '/departments',
        icon: <SettingOutlined />,
        label: 'Departments',
        onClick: () => navigate('/departments'),
        roles: ['ADMIN', 'LEAD_MANAGER'],
      },
      {
        key: '/employees',
        icon: <TeamOutlined />,
        label: 'Staff',
        onClick: () => navigate('/employees'),
        roles: ['ADMIN', 'LEAD_MANAGER'],
      },
      {
        key: '/attendance',
        icon: <CalendarOutlined />,
        label: 'Attendance',
        onClick: () => navigate('/attendance'),
        roles: ['ADMIN', 'LEAD_MANAGER'],
      },
      {
        key: 'academic-system',
        icon: <ReadOutlined />,
        label: 'Academic System',
        roles: ['ADMIN', 'TEACHER', 'STUDENT'],
        children: [
          {
            key: '/attendance-system/lectures',
            label: 'Lectures',
            onClick: () => navigate('/attendance-system/lectures'),
            roles: ['ADMIN', 'TEACHER'],
          },
          {
            key: '/attendance-system/student-stats',
            label: 'My Attendance',
            onClick: () => navigate('/attendance-system/student-stats'),
            roles: ['STUDENT'],
          },
          {
            key: '/attendance-system/teacher-attendance',
            label: 'Teacher Logs',
            onClick: () => navigate('/attendance-system/teacher-attendance'),
            roles: ['ADMIN', 'TEACHER'],
          },
        ],
      }
    ];

    // Filter items based on user role
    return allItems
      .filter(item => !item.roles || item.roles.includes(userRole || ''))
      .map(item => {
        if (item.children) {
          return {
            ...item,
            children: item.children.filter(child => !child.roles || child.roles.includes(userRole || '')),
          };
        }
        return item;
      });
  }, [navigate, user?.role]);

  const handleMenuClick = () => {
    if (isMobile) {
      setMobileDrawerVisible(false);
    }
  };

  const siderContent = (
    <>
      <div
        style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed && !isMobile ? 'center' : 'flex-start',
          padding: collapsed && !isMobile ? 0 : '0 24px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'rgba(0, 0, 0, 0.2)',
        }}
      >
        {!collapsed || isMobile ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img 
              src="/triverse-logo.png" 
              alt="TriVerse Solutions" 
              style={{ 
                height: 40, 
                width: 'auto' 
              }} 
            />
            <div>
              <Text strong style={{ fontSize: 16, display: 'block', lineHeight: '20px', color: '#ffffff' }}>
                Triverse
              </Text>
              <Text style={{ fontSize: 11, lineHeight: '14px', color: '#9ca3af' }}>
                Systems Platform
              </Text>
            </div>
          </div>
        ) : (
          <img 
            src="/triverse-logo.png" 
            alt="TriVerse" 
            style={{ 
              height: 40, 
              width: 'auto' 
            }} 
          />
        )}
      </div>
      <Menu
        mode="inline"
        selectedKeys={[selectedMenuKey]}
        items={menuItems}
        theme="dark"
        style={{ 
          borderRight: 0,
          background: 'transparent'
        }}
        onClick={handleMenuClick}
      />
    </>
  );

  return (
    <Layout style={{ minHeight: '100vh', background: '#000000', display: 'flex' }}>
      {/* Desktop Sider */}
      {!isMobile && (
        <Sider 
          trigger={null} 
          collapsible 
          collapsed={collapsed} 
          width={220} 
          collapsedWidth={80}
          theme="dark" 
          style={{ 
            background: '#000000',
            borderRight: '1px solid rgba(255, 255, 255, 0.08)',
            flexShrink: 0
          }}
        >
          {siderContent}
        </Sider>
      )}

      {/* Mobile Drawer */}
      {isMobile && (
        <Drawer
          placement="left"
          onClose={() => setMobileDrawerVisible(false)}
          open={mobileDrawerVisible}
          closable={false}
          width={280}
          styles={{ body: { padding: 0, background: '#000000' } }}
        >
          {siderContent}
        </Drawer>
      )}

      <Layout style={{ background: '#000000' }}>
        <Header style={{ 
          padding: isMobile ? '0 12px' : '0 24px', 
          background: '#000000', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '8px' : '16px' }}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => isMobile ? setMobileDrawerVisible(true) : setCollapsed(!collapsed)}
              style={{ fontSize: 16 }}
            />
            {!isMobile && (
              <div>
                <Text style={{ fontSize: 12, color: '#9ca3af' }}>English</Text>
                <Text style={{ margin: '0 8px', color: '#9ca3af' }}>|</Text>
                <Text strong style={{ fontSize: 13, color: '#ffffff' }}>{company?.name || 'USA Company'}</Text>
              </div>
            )}
          </div>

          <Space size={isMobile ? "small" : "large"}>

            <NotificationBell />
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Avatar size={isMobile ? "default" : "large"} icon={<UserOutlined />} style={{ cursor: 'pointer' }} />
            </Dropdown>
          </Space>
        </Header>

        <Content style={{ 
          margin: 0, 
          padding: 0, 
          background: '#000000', 
          minHeight: 280 
        }}>
          {children || <Outlet />}
        </Content>
      </Layout>
    </Layout>
  );
};

export default DashboardLayout;
