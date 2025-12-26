## 1. Architecture Design

```mermaid
graph TD
    A[User Desktop] --> B[Rust Desktop Application]
    B --> C[WebSocket Connection]
    C --> D[Signal Server]
    B --> E[WebRTC P2P]
    E --> F[Direct Peer Connection]
    D --> G[Message Queue]
    G --> H[PostgreSQL Database]
    D --> I[File Storage Service]

    subgraph "Client Layer"
        B
    end

    subgraph "Communication Layer"
        C
        D
        E
    end

    subgraph "Backend Services"
        G
        H
        I
    end
```

## 2. Technology Description
- **Frontend**: Rust + Tauri (for desktop UI) + React (for UI components)
- **Backend**: Rust + Actix-web + WebSocket + WebRTC
- **Database**: PostgreSQL + Redis (for caching)
- **File Storage**: Local storage + optional cloud storage integration
- **Real-time Communication**: WebSocket for signaling, WebRTC for peer-to-peer calls
- **Authentication**: JWT tokens with refresh mechanism

## 3. Route Definitions
| Route | Purpose |
|-------|---------|
| /api/auth/register | User registration with email/phone verification |
| /api/auth/login | User authentication and JWT token generation |
| /api/auth/refresh | Token refresh for session management |
| /api/users/contacts | Manage user contacts and presence |
| /api/messages/send | Send messages to users/groups |
| /api/messages/history | Retrieve message history |
| /api/files/upload | Upload files for sharing |
| /api/files/download | Download shared files |
| /ws/signaling | WebSocket endpoint for call signaling |

## 4. API Definitions

### 4.1 Authentication APIs

**User Registration**
```
POST /api/auth/register
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| email | string | false | User email address |
| phone | string | false | User phone number |
| password | string | true | User password (min 8 chars) |
| verification_code | string | true | OTP sent to email/phone |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| user_id | string | Unique user identifier |
| access_token | string | JWT access token |
| refresh_token | string | JWT refresh token |

**User Login**
```
POST /api/auth/login
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| email | string | false | User email address |
| phone | string | false | User phone number |
| password | string | true | User password |

### 4.2 Messaging APIs

**Send Message**
```
POST /api/messages/send
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| recipient_id | string | true | Target user ID |
| content | string | true | Message content |
| message_type | string | true | "text", "image", "file", "voice" |
| file_url | string | false | URL if message contains file |

**Get Message History**
```
GET /api/messages/history/:user_id
```

Query Parameters:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| limit | integer | Number of messages to return (default: 50) |
| offset | integer | Pagination offset |

### 4.3 File Sharing APIs

**Upload File**
```
POST /api/files/upload
```

Multipart form data with file attachment. Supports files up to 100MB.

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| file_id | string | Unique file identifier |
| file_url | string | Public URL for file access |
| file_size | integer | File size in bytes |

## 5. Server Architecture Diagram

```mermaid
graph TD
    A[Client Request] --> B[API Gateway]
    B --> C[Auth Middleware]
    C --> D[Controller Layer]
    D --> E[Service Layer]
    E --> F[Repository Layer]
    F --> G[(PostgreSQL)]
    E --> H[Redis Cache]
    E --> I[File Storage]

    subgraph "Request Processing"
        B
        C
    end

    subgraph "Business Logic"
        D
        E
    end

    subgraph "Data Layer"
        F
        G
        H
        I
    end
```

## 6. Data Model

### 6.1 Data Model Definition

```mermaid
erDiagram
    USER ||--o{ MESSAGE : sends
    USER ||--o{ CONTACT : has
    USER ||--o{ CALL_HISTORY : makes
    MESSAGE ||--o{ FILE_ATTACHMENT : contains
    USER ||--o{ GROUP_MEMBER : belongs
    GROUP ||--o{ GROUP_MEMBER : contains
    GROUP ||--o{ MESSAGE : receives

    USER {
        uuid id PK
        string email UK
        string phone UK
        string password_hash
        string display_name
        string avatar_url
        string status_message
        boolean is_online
        timestamp last_seen
        timestamp created_at
    }

    MESSAGE {
        uuid id PK
        uuid sender_id FK
        uuid recipient_id FK
        uuid group_id FK
        string content
        string message_type
        timestamp sent_at
        boolean is_read
        boolean is_delivered
    }

    CONTACT {
        uuid id PK
        uuid user_id FK
        uuid contact_id FK
        string contact_name
        boolean is_blocked
        timestamp added_at
    }

    CALL_HISTORY {
        uuid id PK
        uuid caller_id FK
        uuid callee_id FK
        string call_type
        timestamp started_at
        timestamp ended_at
        integer duration_seconds
        boolean was_answered
    }

    FILE_ATTACHMENT {
        uuid id PK
        uuid message_id FK
        string file_name
        string file_url
        integer file_size
        string mime_type
    }

    GROUP {
        uuid id PK
        string group_name
        string group_avatar
        uuid created_by FK
        timestamp created_at
    }

    GROUP_MEMBER {
        uuid id PK
        uuid group_id FK
        uuid user_id FK
        string role
        timestamp joined_at
    }
```

### 6.2 Data Definition Language

**Users Table**
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(20) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    avatar_url TEXT,
    status_message VARCHAR(255),
    is_online BOOLEAN DEFAULT FALSE,
    last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT email_or_phone_required CHECK (email IS NOT NULL OR phone IS NOT NULL)
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_online ON users(is_online);
```

**Messages Table**
```sql
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    recipient_id UUID REFERENCES users(id) ON DELETE CASCADE,
    group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
    content TEXT,
    message_type VARCHAR(20) NOT NULL CHECK (message_type IN ('text', 'image', 'file', 'voice', 'video')),
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_read BOOLEAN DEFAULT FALSE,
    is_delivered BOOLEAN DEFAULT FALSE,
    CONSTRAINT recipient_or_group_required CHECK (recipient_id IS NOT NULL OR group_id IS NOT NULL)
);

CREATE INDEX idx_messages_sender ON messages(sender_id);
CREATE INDEX idx_messages_recipient ON messages(recipient_id);
CREATE INDEX idx_messages_group ON messages(group_id);
CREATE INDEX idx_messages_sent_at ON messages(sent_at DESC);
```

**File Attachments Table**
```sql
CREATE TABLE file_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_url TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_attachments_message ON file_attachments(message_id);
```

**WebSocket Signaling Implementation**
The application uses WebSocket connections for real-time messaging and call signaling. The Rust backend maintains persistent connections with clients, handling message routing and presence updates efficiently.