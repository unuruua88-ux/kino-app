"use client";

import { useEffect, useState } from "react";
import {
  collection, deleteDoc, doc, onSnapshot, query, runTransaction, serverTimestamp,
  setDoc, updateDoc, where, type Query, type Timestamp,
} from "firebase/firestore";
import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import { db, storage } from "./firebase";
import type { MembershipRequest, Movie, RequestStatus } from "./types";

interface ListState<T> {
  items: T[];
  loading: boolean;
  error: boolean;
}

// Шинэ нь эхэндээ. Код дээр эрэмбэлдэг тул Firestore-д composite index үүсгэх шаардлагагүй.
const time = (t: Timestamp | null) => t?.toMillis() ?? Number.MAX_SAFE_INTEGER;

function useLiveList<T extends { createdAt: Timestamp | null }>(
  makeQuery: () => Query | null,
  key: string,
): ListState<T> {
  const [state, setState] = useState<ListState<T>>({ items: [], loading: true, error: false });
  useEffect(() => {
    const q = makeQuery();
    if (!q) return;
    return onSnapshot(
      q,
      (snap) => {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as unknown as T);
        items.sort((a, b) => time(b.createdAt) - time(a.createdAt));
        setState({ items, loading: false, error: false });
      },
      (err) => {
        console.error(err);
        setState({ items: [], loading: false, error: true });
      },
    );
    // makeQuery нь зөвхөн key өөрчлөгдөхөд шинэчлэгдэнэ
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return state;
}

export const usePublishedMovies = () =>
  useLiveList<Movie>(() => query(collection(db, "movies"), where("isPublished", "==", true)), "published");

export const useAllMovies = () => useLiveList<Movie>(() => collection(db, "movies"), "all");

export const useAllRequests = () =>
  useLiveList<MembershipRequest>(() => collection(db, "membership_requests"), "all");

export const useMyRequests = (uid: string | undefined) =>
  useLiveList<MembershipRequest>(
    () => (uid ? query(collection(db, "membership_requests"), where("uid", "==", uid)) : null),
    uid ?? "",
  );

export interface MovieInput {
  title: string;
  description: string;
  year: number;
  duration: number;
  genres: string[];
  isPublished: boolean;
}

function upload(path: string, file: File, onProgress: (percent: number) => void) {
  return new Promise<void>((resolve, reject) => {
    uploadBytesResumable(ref(storage, path), file, { contentType: file.type }).on(
      "state_changed",
      (s) => onProgress(s.totalBytes ? Math.round((s.bytesTransferred / s.totalBytes) * 100) : 0),
      reject,
      () => resolve(),
    );
  });
}

/** Файлуудыг эхлээд хуулж, амжилттай болсны дараа л Firestore-д бичнэ. */
export async function saveMovie(
  input: MovieInput,
  files: { thumbnail?: File; video?: File },
  existing: Movie | null,
  onProgress: (label: string, percent: number) => void,
) {
  const movieRef = existing ? doc(db, "movies", existing.id) : doc(collection(db, "movies"));
  const data: Record<string, unknown> = { ...input, updatedAt: serverTimestamp() };

  if (files.thumbnail) {
    const path = `thumbnails/${movieRef.id}/cover`;
    await upload(path, files.thumbnail, (p) => onProgress("Зураг хуулж байна", p));
    data.thumbnailPath = path;
    data.thumbnailUrl = await getDownloadURL(ref(storage, path));
  }
  if (files.video) {
    const path = `videos/${movieRef.id}/master.mp4`;
    await upload(path, files.video, (p) => onProgress("Видео хуулж байна", p));
    data.videoPath = path;
  }

  if (existing) await updateDoc(movieRef, data);
  else await setDoc(movieRef, { ...data, createdAt: serverTimestamp() });
}

export const setPublished = (movie: Movie, isPublished: boolean) =>
  updateDoc(doc(db, "movies", movie.id), { isPublished, updatedAt: serverTimestamp() });

export async function deleteMovie(movie: Movie) {
  for (const path of [movie.thumbnailPath, movie.videoPath]) {
    if (!path) continue;
    await deleteObject(ref(storage, path)).catch((e) => {
      if (e.code !== "storage/object-not-found") throw e;
    });
  }
  await deleteDoc(doc(db, "movies", movie.id));
}

export const videoUrl = (movie: Movie) => getDownloadURL(ref(storage, movie.videoPath));

export const createRequest = (uid: string, email: string) =>
  setDoc(doc(collection(db, "membership_requests")), {
    uid,
    email,
    status: "pending",
    createdAt: serverTimestamp(),
  });

export const reviewRequest = (
  request: MembershipRequest,
  status: Exclude<RequestStatus, "pending">,
  adminUid: string,
) =>
  runTransaction(db, async (tx) => {
    const userRef = doc(db, "users", request.uid);
    const user = await tx.get(userRef);
    // Админ хэрэглэгчийг санамсаргүй "member" болгож бууруулахгүй.
    if (status === "approved" && user.data()?.role === "guest") tx.update(userRef, { role: "member" });
    tx.update(doc(db, "membership_requests", request.id), {
      status,
      reviewedAt: serverTimestamp(),
      reviewedBy: adminUid,
    });
  });
