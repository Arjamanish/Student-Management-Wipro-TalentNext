import React from 'react';
import { NavLink } from 'react-router-dom';

export function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="brand">
          <img src="/studenthub-badge.svg" alt="StudentHub" width="38" height="38" />
          <div>
            <h1>StudentHub</h1>
            <p>Wipro TalentNext ReactJS Lab</p>
          </div>
        </div>
        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/components">M2: JSX</NavLink>
          <NavLink to="/props-state">M3: State</NavLink>
          <NavLink to="/events-lifecycle">M4: Refs &amp; Effects</NavLink>
          <NavLink to="/forms">M5: Forms</NavLink>
          <NavLink to="/hoc-render-props">M6: HOC</NavLink>
          <NavLink to="/students">M7: Context</NavLink>
          <NavLink to="/nested-students">M8: Nested</NavLink>
          <NavLink to="/api-students">M9: REST API</NavLink>
          <NavLink to="/courses">Courses</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </div>
    </header>
  );
}
