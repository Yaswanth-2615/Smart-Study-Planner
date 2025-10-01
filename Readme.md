# Academic Planner

## Overview

Academic Planner is a client-side web application designed to help students organize their academic tasks and goals. The application provides a timeline view, task management, and goal tracking capabilities with browser notifications for reminders. Built as a single-page application (SPA), it uses vanilla JavaScript for functionality and stores all data locally in the browser using localStorage. The interface features a responsive design with a sidebar navigation system and modal-based task/goal creation.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack**: Vanilla JavaScript (ES6+), HTML5, CSS3
- **Rationale**: Chose vanilla JavaScript over frameworks to minimize dependencies and load times while maintaining simplicity for a client-side-only application
- **Pros**: No build process required, lightweight, fast loading
- **Cons**: Manual DOM manipulation, no component reusability built-in

**Application Structure**: Single-page application with view-based routing
- **Problem**: Need to display different views (timeline, tasks, goals) without page reloads
- **Solution**: View switching system controlled by `currentView` property with client-side rendering
- **Implementation**: Class-based architecture (`AcademicPlanner` class) encapsulates all application logic

**State Management**: In-memory state with localStorage persistence
- **Problem**: Need to maintain application state across browser sessions
- **Solution**: Tasks and goals arrays stored in class instance, synchronized with localStorage
- **Data Structure**: Arrays of task and goal objects with CRUD operations
- **Persistence**: Automatic save to localStorage on every data modification

**UI Components**: Modal-based forms for data entry
- **Problem**: Need clean UI for creating/editing tasks without navigation
- **Solution**: Modal overlays (`taskModal`) with form validation
- **Pattern**: Event delegation for dynamic content interaction

### User Interface Design

**Layout Pattern**: Fixed header with collapsible sidebar navigation
- **Problem**: Need accessible navigation on desktop and mobile
- **Solution**: Toggle-based sidebar with responsive behavior
- **Components**: 
  - Header with menu toggle and notification control
  - Sidebar with view navigation (timeline, tasks, goals)
  - Main content area for active view

**Styling Architecture**: CSS custom properties (CSS variables) for theming
- **Rationale**: Centralized theme management for consistency and easy customization
- **Color System**: Semantic color naming (primary, secondary, success, etc.)
- **Typography**: Inter for body text, Poppins for headings (Google Fonts)
- **Dark Theme**: Full dark mode support with theme toggle in header, persisted in localStorage
- **Enhanced Styling**: Gradient effects, glassmorphism, smooth animations, and modern UI patterns

### Data Management

**Storage Solution**: Browser localStorage
- **Problem**: Need persistent storage without backend infrastructure
- **Solution**: localStorage API for key-value storage
- **Keys**: `academicPlannerTasks`, `academicPlannerGoals`
- **Format**: JSON serialization of task/goal arrays
- **Limitations**: 5-10MB storage limit, no cross-device sync

**Data Models**:
- **Tasks**: Objects with properties for title, description, due date, priority, completion status
- **Goals**: Objects with properties for goal definition and tracking
- **Editing State**: `editingTaskId` and `editingGoalId` properties track active edits

### Feature Architecture

**Notification System**: Browser Notification API integration
- **Problem**: Need to remind users of upcoming deadlines
- **Solution**: Periodic reminder checks with browser notifications
- **Implementation**: 
  - Permission request on user interaction (`notificationBtn`)
  - Interval-based checking (`startReminderCheck`)
  - `notificationPermission` flag tracks authorization status
- **Alternatives**: Could use Service Workers for background notifications, but adds complexity

**View Rendering System**: Dynamic content generation
- **Pattern**: `renderCurrentView()` method switches between view types
- **Views**: Timeline, Tasks, Goals, Statistics, Calendar, Settings
- **Rendering**: DOM manipulation to display filtered/sorted data

**Filtering System**: Task filtering by status or criteria
- **Implementation**: `taskFilter` element for user control
- **Today View**: Quick access to today's tasks via `todayBtn`

**Statistics View**: Analytics dashboard showing task and goal metrics
- **Metrics**: Total tasks, completed tasks, pending tasks, overdue tasks, study goals, completion rate
- **Visual Design**: Card-based layout with gradient accents and icons
- **Real-time Updates**: Statistics update automatically when tasks/goals change

**Calendar View**: Month calendar showing tasks by date
- **Implementation**: Dynamic calendar grid generation based on current month
- **Task Indicators**: Visual markers on days with scheduled tasks
- **Current Day Highlight**: Today's date highlighted with primary color

**Settings View**: Application configuration and preferences
- **Theme Toggle**: Switch between light and dark themes
- **Notification Settings**: Enable/disable browser notifications
- **Data Management**: Clear all tasks and goals with confirmation

**Theme System**: Light and dark mode support
- **Implementation**: CSS custom properties with `[data-theme="dark"]` selector
- **Toggle**: Moon icon button in header to switch themes
- **Persistence**: Theme preference saved to localStorage
- **Smooth Transitions**: All color changes animated with CSS transitions

## Recent Changes (September 30, 2025)

**Dark Theme Implementation**:
- Added complete dark theme with enhanced color palette for dark backgrounds
- Theme toggle button added to header with animated icon rotation
- Theme preference persists across sessions using localStorage
- All UI components respond to theme changes with smooth transitions

**New Sections Added**:
- **Statistics**: Shows comprehensive metrics about tasks and goals with animated stat cards
- **Calendar**: Monthly calendar view with task indicators on relevant dates
- **Settings**: Centralized settings for theme, notifications, and data management

**Enhanced Styling**:
- Gradient backgrounds for primary buttons and title text
- Glassmorphism effects on cards with semi-transparent overlays
- Smooth hover animations and scale transitions
- Enhanced shadows with glow effects for interactive elements
- Modern card designs with gradient overlays

## External Dependencies

### Third-Party Services

**Google Fonts**: Typography service
- **Fonts Used**: Inter (body text), Poppins (headings)
- **Integration**: CDN links with preconnect optimization
- **Purpose**: Professional typography without hosting font files

### Browser APIs

**localStorage API**: Client-side data persistence
- **Usage**: Primary storage mechanism for tasks and goals
- **Scope**: Per-origin storage (domain-specific)

**Notification API**: Desktop notification system
- **Usage**: Task reminders and deadline alerts
- **Requirement**: User permission grant
- **Fallback**: Application functions without notifications if permission denied

**No Backend**: Fully client-side application
- **Note**: No server-side components, databases, or external APIs
- **Data**: All data stored locally in browser
- **Limitation**: No multi-device synchronization or cloud backup