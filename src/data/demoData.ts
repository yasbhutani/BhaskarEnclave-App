export const initialNotices = [
  {
    id: "n1",
    message: "Water supply maintenance will happen tomorrow from 10 AM to 12 PM.",
    createdAt: new Date().toISOString(),
  },
  {
    id: "n2",
    message: "Monthly maintenance payment deadline is the 10th of every month.",
    createdAt: "2026-05-10T09:00:00.000Z",
  },
];

export const initialEvents = [
  {
    id: "e1",
    title: "Society Meeting",
    date: "2026-05-30",
    description: "Monthly residents meeting near community hall.",
  },
  {
    id: "e2",
    title: "Holi Celebration",
    date: "2026-03-14",
    description: "Community Holi celebration in society garden.",
  },
];

export const initialMedia = [
  {
    id: "m1",
    title: "Society Garden",
    type: "public" as const,
    imageUrl: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900",
    uploadedBy: "Admin",
  },
  {
    id: "m2",
    title: "Community Area",
    type: "public" as const,
    imageUrl: "https://images.unsplash.com/photo-1494526585095-c41746248156?w=900",
    uploadedBy: "Admin",
  },
  {
    id: "m3",
    title: "Private Event Photo",
    type: "private" as const,
    imageUrl: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=900",
    uploadedBy: "Member",
  },
];

export const initialMembers = [
  {
    id: "u1",
    name: "Admin User",
    email: "admin@bhaskarenclave.com",
    contactNumber: "9876543210",
    flatNumber: "Office",
    occupation: "Society Admin",
    role: "admin" as const,
  },
  {
    id: "u2",
    name: "Yash Resident",
    email: "member@bhaskarenclave.com",
    contactNumber: "9876543211",
    flatNumber: "A-101",
    occupation: "Resident",
    role: "member" as const,
  },
];
