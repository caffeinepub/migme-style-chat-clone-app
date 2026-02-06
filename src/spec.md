# MigMe Style Chat Clone App

## Overview
A multi-room chat application similar to MigMe with user management and real-time messaging capabilities. The application interface and content will be in Indonesian language.

## User System
- Users can register with a unique username (one-time registration)
- Each user has an editable bio field
- Profile photo upload functionality with external API integration
- No authentication required for this foundational version

## Chat Room System
- Support for multiple chat rooms (public and private)
- Users can create new chat rooms
- Users can join existing chat rooms
- Room creators are automatically flagged as administrators
- Navigation system to switch between different chat rooms

## Messaging Interface
- Real-time-like chat interface displaying messages in "username : message" format
- No avatar display in this foundational version
- Message history stored and displayed for each room
- Simple text-based messaging
- System messages displayed under a system sender
- Notification messages styled distinctly (bold or highlighted)

## Command System
- Active command parser with implemented functionality
- Implemented commands:
  - `/notif` - Allows room administrators to send system notification messages in format "🔔 Announcement: {content}"
- Reserved commands for future implementation:
  - `/me` for action messages
  - `/kick` for admin actions

## Profile Photo Upload
- Image selection interface in profile dialog
- Upload to configurable external API endpoint (Vercel URL)
- Store returned photo URL in user profile
- Integration with existing addPhoto backend function

## Room Management
- Basic room creation interface
- Room joining functionality
- Admin privileges for room creators
- Room listing and navigation

## Deployment Configuration
- Configured for Vercel deployment
- React Vite build configuration targeting dist directory
- Appropriate vercel.json configuration

## Backend Data Storage
- User profiles (username, bio, photo URL, admin status per room)
- Chat rooms (name, type, creator, member list)
- Message history (sender, content, timestamp, room, message type)
- Room membership associations

## Backend Operations
- User registration and profile management
- Profile photo URL storage via addPhoto function
- Room creation and management
- Message sending and retrieval
- User-room association management
- Command processing with `/notif` implementation that:
  - Extracts text following `/notif ` command
  - Validates that only room administrators can use this command
  - Creates system messages with messageType SystemMessage
  - Formats notification messages as "🔔 Announcement: {content}"
  - Returns appropriate error messages for non-admin users ("Only room admin can send notifications.")
