import React from 'react';
import { NavLink } from 'react-router-dom';

const CustomNavLink = ({ path, title, exact = true, onClick }) => {
  return (
    <NavLink
      to={path}
      end={exact}
      onClick={onClick}
      className={({ isActive }) =>
        `relative px-3 py-2 text-sm font-medium transition-all duration-300 group ${
          isActive ? 'text-white' : 'text-slate-300 hover:text-white'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <span className="relative z-10">{title}</span>

          {/* Active Indicator - Bottom Line */}
          <span
            className={`absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-indigo-400 to-purple-400 transition-all duration-300 group-hover:w-full ${
              isActive ? 'w-full' : 'w-0'
            }`}
          />

          {/* Hover Background Effect */}
          <span
            className={`absolute inset-0 rounded-lg bg-white/5 transition-opacity duration-300 ${
              isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
          />

          {/* Glow Effect on Active */}
          {isActive && (
            <span className="absolute inset-0 rounded-lg bg-gradient-to-r from-indigo-500/20 to-purple-500/20 blur-md -z-10" />
          )}
        </>
      )}
    </NavLink>
  );
};

// Variant with icon support
export const CustomNavLinkWithIcon = ({
  path,
  title,
  icon: Icon,
  exact = true,
  onClick,
}) => {
  return (
    <NavLink
      to={path}
      end={exact}
      onClick={onClick}
      className={({ isActive }) =>
        `relative flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl transition-all duration-300 ${
          isActive
            ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
            : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {Icon && (
            <Icon size={18} className={isActive ? 'animate-pulse' : ''} />
          )}
          <span>{title}</span>

          {/* Active Indicator Dot */}
          {isActive && (
            <span className="absolute -right-1 -top-1 w-2 h-2 bg-green-400 rounded-full animate-ping" />
          )}
        </>
      )}
    </NavLink>
  );
};

// Mobile variant for dropdown
export const MobileNavLink = ({ path, title, onClick }) => {
  return (
    <NavLink
      to={path}
      onClick={onClick}
      className={({ isActive }) =>
        `block px-4 py-3 text-sm rounded-xl transition-all duration-200 ${
          isActive
            ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold'
            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
        }`
      }
    >
      {title}
    </NavLink>
  );
};

// Mega menu style nav link (for future use)
export const MegaNavLink = ({ path, title, description, icon: Icon }) => {
  return (
    <NavLink
      to={path}
      className={({ isActive }) =>
        `block p-4 rounded-xl transition-all duration-300 ${
          isActive
            ? 'bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/30'
            : 'hover:bg-slate-800/50 border border-transparent'
        }`
      }
    >
      <div className="flex items-start gap-3">
        {Icon && (
          <div
            className={`p-2 rounded-lg ${
              location.pathname === path
                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            <Icon size={20} />
          </div>
        )}
        <div>
          <h3
            className={`font-semibold mb-1 ${
              location.pathname === path ? 'text-white' : 'text-slate-200'
            }`}
          >
            {title}
          </h3>
          <p className="text-xs text-slate-400">{description}</p>
        </div>
      </div>
    </NavLink>
  );
};

export default CustomNavLink;
