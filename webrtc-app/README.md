# WebRTC Video Chat Application

A production-ready, multi-peer video chat application built with WebRTC, Next.js, TypeScript, and Socket.IO.

## Features

- **Mesh Topology Video Calls**: Support for multi-peer calls where each participant connects directly to every other participant.
- **Custom Signaling Server**: A dedicated Socket.IO server running alongside the Next.js app to handle real-time connection negotiation (Offer, Answer, ICE candidates).
- **In-Call Controls**: Toggle your camera, mute your microphone, or end the call.
- **Real-Time Chat**: Live text chat synchronized across all participants in a room.
- **Containerized**: Fully containerized setup for deployment consistency with Docker.
- **Glassmorphism Design**: Modern, responsive UI using Tailwind CSS v4.

## Architecture

This application utilizes a Next.js custom server to simultaneously run both the web rendering engine and a WebSocket connection handler (Socket.IO). 

- **Frontend**: Built with Next.js App Router and React Hooks to maintain complex WebRTC and Socket states.
- **Signaling Server (`server.ts`)**: Acts as a stateful coordinator tracking rooms and their participants, enabling them to discover each other and exchange WebRTC connection descriptors.
- **WebRTC (`useWebRTC.ts`)**: Creates `RTCPeerConnection` objects for each remote peer upon signaling. Connects media streams bidirectionally, trickling ICE candidates for faster connections. 

## Requirements

- Node.js >= 20 (for local development)
- Docker & Docker Compose (for containerized deployment)

## Setup & Running

### Option 1: Docker (Recommended)

1. Ensure Docker Desktop is running.
2. Build and start the container in detached mode:
   ```bash
   docker-compose up --build -d
   ```
3. Visit `http://localhost:3000` to access the application.

### Option 2: Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Set up the environment variables:
   ```bash
   cp .env.example .env.local
   ```
3. Start the custom development server:
   ```bash
   npm run dev
   ```
4. Visit `http://localhost:3000` to access the application.

## Usage Guide

1. Click **+ Create New Room** from the home page.
2. Grant camera and microphone permissions when prompted by your browser.
3. Share the URL (or Room ID) with up to 3 other peers to join the call.
4. Interact using the text chat panel or call control buttons.
