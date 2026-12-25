import type { Timestamp } from "firebase/firestore";

export type Role = "guest" | "member" | "admin";

export interface UserProfile {
  displayName: string | null;
  email: string;
  photoURL: string | null;
  role: Role;
  createdAt: Timestamp | null;
}

export interface Movie {
  id: string;
  title: string;
  description: string;
  year: number;
  genres: string[];
  duration: number;
  thumbnailPath: string;
  thumbnailUrl: string;
  /** Зөвхөн Storage доторх зам. Татах линкийг гишүүн үзэх үед л авна. */
  videoPath: string;
  isPublished: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export type RequestStatus = "pending" | "approved" | "rejected";

export interface MembershipRequest {
  id: string;
  uid: string;
  email: string;
  status: RequestStatus;
  createdAt: Timestamp | null;
  reviewedAt?: Timestamp;
  reviewedBy?: string;
}
