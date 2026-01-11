🏟️ ARENIA

Software Requirements Specification (SRS)

Product Name: Arenia
Platform: Mobile Application (Android & iOS)
Technology: React Native
Domain: Sports Slot Booking (Pickleball & Box Cricket)
Version: 1.0
Date: January 2026

⸻

1. Introduction

1.1 Purpose of This Document

This Software Requirements Specification (SRS) defines the complete requirements for Arenia, a mobile application that enables users to book time slots for Pickleball courts and Box Cricket grounds.

This document is designed so that:
	•	A non-technical person can clearly understand what the app does
	•	A developer or AI agent can build the app directly from this document
	•	Stakeholders can validate features before development

⸻

1.2 Product Overview

Arenia is a sports infrastructure booking platform that connects:
	•	Players looking to book slots
	•	Venue owners managing courts/grounds
	•	Admins overseeing the platform

The app supports:
	•	Real-time availability
	•	Online payments
	•	Email confirmations & reminders
	•	Venue and slot management

⸻

1.3 Target Users
	•	Pickleball players
	•	Box Cricket teams
	•	Sports venue owners
	•	Sports academy managers

⸻

1.4 Definitions & Acronyms

Term	Description
Slot	A fixed time window for play
Venue	A physical sports location
Court	Pickleball playing unit
Ground	Box Cricket playing unit
User	Player booking a slot
Owner	Venue owner
Admin	Platform administrator


⸻

2. Overall Description

2.1 User Personas

2.1.1 Player (End User)
	•	Discovers nearby venues
	•	Checks availability
	•	Books & pays for slots
	•	Receives email confirmations

2.1.2 Venue Owner
	•	Lists venues
	•	Creates time slots
	•	Sets pricing
	•	Tracks bookings & revenue

2.1.3 Admin
	•	Approves venues
	•	Manages disputes
	•	Controls platform rules

⸻

2.2 Operating Environment

Layer	Technology
Mobile App	React Native
Backend	Node.js / NestJS
Database	PostgreSQL
Authentication	Firebase Auth / JWT
Payments	Razorpay / Stripe
Email	AWS SES / SendGrid
Push Notifications	Firebase Cloud Messaging


⸻

2.3 Assumptions & Dependencies
	•	Users have internet access
	•	Payments require third-party gateways
	•	Email delivery depends on provider uptime

⸻

3. System Architecture

3.1 High-Level Architecture

React Native Mobile App
        ↓ REST / GraphQL API
Backend Services (Auth, Booking, Payment)
        ↓
Database + Email + Payment Gateway


⸻

4. Functional Requirements

4.1 User Authentication & Profile

4.1.1 User Registration
	•	Users can sign up using:
	•	Email + Password
	•	Google login
	•	Email verification is mandatory

4.1.2 Login
	•	Secure login using JWT/Firebase tokens
	•	Forgot password via email

4.1.3 User Profile
	•	Name
	•	Email
	•	Phone number
	•	Preferred sport

⸻

4.2 Venue Discovery

4.2.1 Location-Based Search
	•	Detect user location
	•	Show nearby venues on map & list view

4.2.2 Filters
	•	Sport type (Pickleball / Box Cricket)
	•	Price range
	•	Time availability
	•	Rating

⸻

4.3 Venue Details Screen

Each venue must show:
	•	Venue name
	•	Photos
	•	Address (Google Maps integration)
	•	Available courts/grounds
	•	Amenities (washroom, parking, lights)
	•	Pricing per slot

⸻

4.4 Slot Management

4.4.1 Slot Viewing
	•	Real-time slot availability
	•	Color-coded slots:
	•	Available
	•	Booked
	•	Blocked

4.4.2 Slot Duration
	•	Pickleball: 30 / 60 minutes
	•	Box Cricket: 60 / 90 minutes

⸻

4.5 Booking Flow
	1.	User selects venue
	2.	Selects sport
	3.	Selects court/ground
	4.	Selects date & time slot
	5.	Proceeds to payment

⸻

4.6 Payments

4.6.1 Payment Methods
	•	UPI
	•	Credit/Debit Card
	•	Net Banking

4.6.2 Payment Flow
	•	Secure payment gateway integration
	•	Booking confirmed only after payment success

⸻

4.7 Email Notifications (Critical Requirement)

Emails must be sent for:

4.7.1 Booking Confirmation
	•	Venue name
	•	Date & time
	•	Slot duration
	•	Payment receipt

4.7.2 Booking Reminder
	•	Sent 2–4 hours before slot

4.7.3 Cancellation Email
	•	Cancellation confirmation
	•	Refund details (if applicable)

⸻

4.8 Cancellation & Refunds
	•	User can cancel before a defined cutoff time
	•	Refund rules configurable by admin
	•	Refund status emailed

⸻

4.9 Venue Owner Panel (In-App or Web)

4.9.1 Venue Management
	•	Add/edit venue details
	•	Upload photos

4.9.2 Slot Configuration
	•	Define working hours
	•	Set prices
	•	Block slots

4.9.3 Booking Overview
	•	Daily bookings
	•	Revenue summary

⸻

4.10 Admin Panel

4.10.1 Venue Approval
	•	Approve/reject venues

4.10.2 User Management
	•	Block/unblock users

4.10.3 Reports
	•	Total bookings
	•	Revenue
	•	Popular venues

⸻

5. Non-Functional Requirements

5.1 Performance
	•	App load time < 3 seconds
	•	Booking confirmation < 2 seconds

5.2 Security
	•	Encrypted payments
	•	Secure token-based authentication

5.3 Scalability
	•	Supports 100k+ users
	•	Horizontally scalable backend

5.4 Availability
	•	99.9% uptime

⸻

6. UI/UX Requirements
	•	Simple booking flow (max 4 steps)
	•	Minimalist sports-focused design
	•	Dark & light mode support

⸻

7. Future Enhancements
	•	Team booking
	•	Subscription plans
	•	AI-based slot recommendations
	•	Agent-driven booking assistant

⸻

8. Acceptance Criteria
	•	User can book a slot end-to-end
	•	Email confirmation is received
	•	Owner can manage availability
	•	Admin can view reports

⸻

9. Conclusion

Arenia aims to become a single trusted platform for organized sports slot booking in urban areas, starting with Pickleball and Box Cricket, built using React Native for speed, scale, and cross-platform efficiency.

⸻

End of Document