# WeLink
COMP 307 Project 

# WeLink – Project Development Plan

## 1. Project Overview

**WeLink** is a student-focused networking platform designed to help McGill students connect with one another, build meaningful relationships, discover shared academic and extracurricular interests, and exchange goods and services through a centralized marketplace.

The platform will consist of four main pages: Landing/Login, Profile, Marketplace, and Connect/Group Chats.

## 2. Functional Requirements and Development Plan

### 2.1 Landing Page – Login and Registration

The landing page will serve as the entry point to WeLink. Students will be able to log in using their McGill credentials or register for a new account.

**Functional requirements:**
- Login using McGill email, student ID, and password.
- Account registration for new users.
- Authentication and credential verification through a database.
- Error messages for invalid login credentials.
- Successful authentication redirects the student to the main Connect page.

**Proposed implementation:**
- React components for the login and registration interfaces.
- Backend authentication system.
- Database integration to store and retrieve student account information.

### 2.2 Student Profile – Personalization and Networking

Each student will have a customizable profile containing academic, personal, and extracurricular information. Profile information will also support the platform's matching functionality.

**Functional requirements:**
- Create and edit a student profile.
- Upload a profile picture.
- Display name, location, major, and social media links.
- Include academic information, such as enrolled courses and clubs.
- Display shared interests, hobbies, and extracurricular activities.
- Display the student's connections and relevant matches.
- Allow students to add or edit profile sections.

**Proposed implementation:**
- Database integration to store student profiles, courses, clubs, hobbies, and connections.
- Matching functionality based on shared courses, clubs, and interests.
- Potential LinkedIn API integration.
- Investigate Instagram API integration, subject to available permissions and API limitations.

### 2.3 Marketplace – Listings and Location Integration

The Marketplace will allow students to buy, sell, and advertise items or services within the McGill community. It will also incorporate location-based functionality to help students discover nearby listings.

**Functional requirements:**
- Display featured listings under a "Today's Picks" section.
- Search for specific products or listings.
- Filter listings by category:
  - Class materials
  - Electronics
  - Housing
  - Furniture
- Create and publish new listings.
- Advertise apartment leases and other student-related opportunities.
- Save listings for future reference.
- Display listings geographically through an interactive map.

**Proposed implementation:**
- Google Maps API integration for location-based listing visualization.
- Database to store listings, seller information, saved items, and listing details.
- React components for browsing, searching, filtering, and creating listings.
- Backend functionality to manage listing creation, updates, and retrieval.

### 2.4 Connect and Group Chats – Student Networking

The Connect section will facilitate student discovery, matching, and communication.

**Functional requirements:**
- Display recommended student matches through individual match cards.
- Include the student's name, major, distance, match score, mutual connections, shared courses, and shared interests.
- Allow students to dismiss a match or select "Link, Say Hi" to initiate a connection.
- Support friend requests and connection management.
- Enable students to join class-specific group chats using a class code.
- Provide private conversations between connected students.

**Proposed implementation:**
- Database-driven matching system.
- Backend functionality for managing connection requests and mutual connections.
- Messaging functionality for private and group conversations.
- Database storage for messages, chat groups, and connection requests.

## 3. Front-End Design and Page Structure

The front end will consist of four primary pages, connected through a consistent navigation system.

| Page.                      | Main components |

| Landing Page.              | Login, registration, and account authentication |
| Profile Page               | Student information, social links, interests, courses, clubs, and connections |
| Marketplace Page           | Google Maps integration at the top, search and category filters, and product listings below |
| Connect / Group Chats Page | Student matching cards, friend requests on the left, and private/group conversations on the right |

### Navigation Bar

Once authenticated, students will have access to a persistent navigation bar containing:

- Connect
- Marketplace
- Your Profile
- Log Out

## 4. Proposed Technical Architecture

The development process will involve four main components:

1. **Frontend:** React.js for building the user interface and reusable components.
2. **Backend:** Server-side functionality for authentication, matching, listings, and messaging.
3. **Database:** Persistent storage for student accounts, profiles, courses, clubs, connections, messages, and marketplace listings.
4. **External APIs:** Google Maps API for location-based functionality, with potential LinkedIn and Instagram integrations.

## 5. Development Priorities

The project will be developed in stages to ensure that the core functionality is established before additional integrations are introduced.

1. **Foundation:** Establish the React application, database structure, and login/registration system.
2. **Profile Development:** Implement profile creation, editing, and database integration.
3. **Networking:** Develop student matching, connection requests, and messaging functionality.
4. **Marketplace:** Implement listing creation, browsing, filtering, saved items, and Google Maps integration.
5. **Integration and Testing:** Connect all four pages, test database operations, validate authentication, and ensure a consistent user experience.

The objective is to deliver a functional, integrated version of WeLink in which students can create profiles, discover other students, communicate, and access a student-oriented marketplace.
