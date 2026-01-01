'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  Info,
  FolderKanban,
  Phone,
  Settings,
  HelpCircle,
  Users,
  LayoutDashboard,
  LogIn,
  LucideIcon,
} from 'lucide-react';
import { useSession } from '@/lib/auth-client';
import Image from 'next/image';

type BrandFontSize = 'text-lg' | 'text-xl' | 'text-2xl' | 'text-3xl' | string;
type BrandFontFamily = 'font-sans' | 'font-serif' | 'font-mono' | string;

interface MenuItem {
  id: number;
  name: string;
  path: string;
  iconName?: string;
  imagePath?: string;
  isImagePublish?: boolean;
  isIconPublish?: boolean;
  _id?: string;
  children?: MenuItem[];
}

interface BrandConfiguration {
  brandName: string;
  logoUrl: string | null;
  textColor: string;
  fontSize: BrandFontSize;
  fontFamily: BrandFontFamily;
}

interface MenuClientProps {
  initialBrandConfig: BrandConfiguration;
  initialMenuItems: MenuItem[];
}

const IconMapper = ({ name, className }: { name?: string; className?: string }) => {
  const iconMap: { [key: string]: LucideIcon } = {
    Info,
    FolderKanban,
    Menu,
    Phone,
    Settings,
    HelpCircle,
    Users,
    LayoutDashboard,
  };

  const IconComponent = name ? iconMap[name] || HelpCircle : HelpCircle;
  return <IconComponent className={className} />;
};

const DesktopMenuItem = ({ item, isActive, depth = 0 }: { item: MenuItem; isActive: (path: string) => boolean; depth?: number }) => {
  const [isHovered, setIsHovered] = useState(false);
  const hasChildren = item.children && item.children.length > 0;
  const active = isActive(item.path);
  const isRoot = depth === 0;

  const showImage = item.imagePath && item.isImagePublish !== false;
  const showIcon = !isRoot && item.iconName && item.isIconPublish !== false;

  return (
    <div className="relative z-50 h-full flex items-center" onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
      <Link
        href={item.path}
        className={`
          group flex items-center gap-2 px-4 py-2 text-sm font-bold tracking-wide transition-all duration-300 rounded-full
          ${
            active
              ? 'text-indigo-600 bg-indigo-50 border border-indigo-100 shadow-sm'
              : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-50 border border-transparent'
          }
          ${!isRoot ? 'justify-between w-full rounded-lg h-auto py-2.5 px-3' : ''}
        `}
      >
        <div className="flex items-center gap-2.5">
          {showImage ? (
            <div className={`relative overflow-hidden rounded border border-slate-200 flex-shrink-0 shadow-sm ${isRoot ? 'w-7 h-4' : 'w-9 h-5'}`}>
              <Image src={item.imagePath!} alt={item.name} fill className="object-cover" sizes="50px" />
            </div>
          ) : (
            showIcon && <IconMapper name={item.iconName} className="w-4 h-4 text-indigo-500" />
          )}

          <span className="relative z-10 whitespace-nowrap">{item.name}</span>
        </div>

        {hasChildren &&
          (isRoot ? (
            <ChevronDown size={14} className={`text-slate-400 transition-transform duration-300 ${isHovered ? 'rotate-180' : ''}`} />
          ) : (
            <ChevronRight size={14} className="text-slate-400" />
          ))}
      </Link>

      <AnimatePresence>
        {isHovered && hasChildren && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className={`
              absolute p-1.5 min-w-[220px]
              bg-white backdrop-blur-md
              border border-slate-200
              rounded-2xl shadow-2xl shadow-slate-200/50
              box-border
              ${isRoot ? 'top-full left-0 mt-1' : 'left-full top-0 ml-1'}
            `}
          >
            <div className="relative z-10 flex flex-col gap-0.5">
              {item.children?.map(child => (
                <DesktopMenuItem key={child._id || child.id} item={child} isActive={isActive} depth={depth + 1} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const MobileMenuItem = ({ item, pathname, onNavigate, level = 0 }: { item: MenuItem; pathname: string; onNavigate: () => void; level?: number }) => {
  const [isOpen, setIsOpen] = useState(false);
  const hasChildren = item.children && item.children.length > 0;
  const isActive = pathname === item.path;

  const renderVisual = () => {
    if (item.imagePath && item.isImagePublish !== false) {
      return (
        <div className="relative w-10 h-6 rounded overflow-hidden flex-shrink-0 border border-slate-200 shadow-sm">
          <Image src={item.imagePath} alt={item.name} fill className="object-cover" />
        </div>
      );
    }
    if (item.iconName && item.isIconPublish !== false) {
      return <IconMapper name={item.iconName} className="w-5 h-5 text-indigo-500" />;
    }
    return null;
  };

  if (!hasChildren) {
    return (
      <Link href={item.path} onClick={onNavigate}>
        <motion.div
          whileTap={{ scale: 0.98 }}
          className={`flex items-center gap-3 px-4 py-4 my-0.5 text-base font-semibold rounded-xl transition-all ${
            isActive ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' : 'text-slate-600 hover:bg-slate-50'
          }`}
          style={{ paddingLeft: `${1 + level}rem` }}
        >
          {renderVisual()}
          {item.name}
        </motion.div>
      </Link>
    );
  }

  return (
    <div className="my-0.5">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between px-4 py-4 text-base font-semibold rounded-xl transition-all ${
          isOpen ? 'text-indigo-600 bg-slate-50' : 'text-slate-600 hover:bg-slate-50'
        }`}
        style={{ paddingLeft: `${1 + level}rem` }}
      >
        <div className="flex items-center gap-3">
          {renderVisual()}
          {item.name}
        </div>
        <ChevronDown size={18} className={`text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-slate-50/50 rounded-xl"
          >
            <div className="py-1 flex flex-col">
              {item.children?.map(child => (
                <MobileMenuItem key={child._id || child.id} item={child} pathname={pathname} onNavigate={onNavigate} level={level + 0.5} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const MenuClient: React.FC<MenuClientProps> = ({ initialBrandConfig, initialMenuItems }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [brandConfig, setBrandConfig] = useState<BrandConfiguration>(initialBrandConfig);
  const [menuItems] = useState<MenuItem[]>(initialMenuItems);

  const pathname = usePathname();
  const session = useSession();
  const isLoggedIn = !!session?.data?.session;

  useEffect(() => {
    const fetchBrandSettings = async () => {
      try {
        const response = await fetch('/api/brand-settings', { cache: 'no-store' });
        if (response.ok) {
          const data = await response.json();
          if (data) {
            setBrandConfig(prev => ({
              ...prev,
              ...data,
            }));
          }
        }
      } catch (error) {
        console.error('Update fetch error', error);
      }
    };

    const handleUpdate = () => fetchBrandSettings();
    if (typeof window !== 'undefined') {
      window.addEventListener('brand-settings-updated', handleUpdate);
      fetchBrandSettings();
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('brand-settings-updated', handleUpdate);
      }
    };
  }, []);

  const isActive = (path: string) => pathname === path;
  const hasCustomColor = brandConfig.textColor && brandConfig.textColor !== '#000000';

  return (
    <nav className="fixed top-0 left-0 w-full z-[100] bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="container mx-auto px-4 lg:px-6">
        <div className="flex justify-between items-center h-16 lg:h-20">
          <Link href="/" className="group relative flex items-center gap-3 z-50">
            {brandConfig.logoUrl ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                key={brandConfig.logoUrl}
                className="relative h-9 w-auto lg:h-11"
              >
                <Image src={brandConfig.logoUrl} alt={brandConfig.brandName} width={120} height={60} className="h-full w-auto object-contain" priority />
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, rotate: -15, scale: 0.8 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                className="bg-indigo-600 p-2.5 rounded-xl shadow-lg shadow-indigo-200 group-hover:scale-105 transition-transform"
              >
                <GraduationCap className="text-white w-6 h-6 lg:w-7 lg:h-7" />
              </motion.div>
            )}

            <div className="flex flex-col">
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`
                  ${brandConfig.fontSize} ${brandConfig.fontFamily}
                  font-black tracking-tight transition-colors duration-500
                  ${!hasCustomColor ? 'text-slate-900' : ''}
                `}
                style={{
                  color: hasCustomColor ? brandConfig.textColor : undefined,
                }}
              >
                {brandConfig.brandName}
              </motion.span>
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-2 h-full">
            {menuItems.map(item => (
              <DesktopMenuItem key={item._id || item.id} item={item} isActive={isActive} />
            ))}
          </div>

          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <Link href="/dashboard" className="hidden lg:block">
                <motion.button
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-indigo-600 rounded-full shadow-md shadow-indigo-200 hover:bg-indigo-700 transition-all"
                >
                  <LayoutDashboard size={16} />
                  Dashboard
                </motion.button>
              </Link>
            ) : (
              <Link href="/login" className="hidden lg:block">
                <motion.button
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-indigo-600 bg-indigo-50 rounded-full border border-indigo-100 hover:bg-indigo-100 transition-all"
                >
                  <LogIn size={16} />
                  Login
                </motion.button>
              </Link>
            )}

            <div className="flex lg:hidden items-center">
              <motion.button
                whileTap={{ scale: 0.9 }}
                className="relative p-2 text-slate-600 hover:text-indigo-600 transition-colors focus:outline-none rounded-full hover:bg-slate-100"
                onClick={() => setIsOpen(!isOpen)}
              >
                <motion.div animate={{ rotate: isOpen ? 90 : 0 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
                  {isOpen ? <X size={24} /> : <Menu size={24} />}
                </motion.div>
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="lg:hidden bg-white border-t border-slate-100 shadow-2xl overflow-hidden absolute w-full left-0 top-16"
          >
            <div className="flex flex-col p-4 space-y-1 max-h-[85vh] overflow-y-auto">
              {menuItems.map(item => (
                <MobileMenuItem key={item._id || item.id} item={item} pathname={pathname} onNavigate={() => setIsOpen(false)} />
              ))}

              <div className="h-px bg-slate-100 my-4" />

              {isLoggedIn ? (
                <Link href="/dashboard" onClick={() => setIsOpen(false)}>
                  <div className="flex items-center justify-center gap-3 px-4 py-4 text-base font-bold text-white bg-indigo-600 rounded-xl shadow-lg shadow-indigo-100 active:scale-95 transition-all">
                    <LayoutDashboard className="w-5 h-5" />
                    Dashboard
                  </div>
                </Link>
              ) : (
                <Link href="/login" onClick={() => setIsOpen(false)}>
                  <div className="flex items-center justify-center gap-3 px-4 py-4 text-base font-bold text-indigo-600 border border-indigo-100 bg-indigo-50 rounded-xl active:scale-95 transition-all">
                    <LogIn className="w-5 h-5" />
                    Login
                  </div>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default MenuClient;
